<#
.SYNOPSIS
    Read-only suite validator verifying workFlow-Skills manifests, rule hygiene,
    line caps, PROJECT_MAP.md path integrity, SVG XML, and optional global mirror parity.

.PARAMETER CheckGlobalParity
    When set, verifies file-set and SHA-256 parity between repo plugins/* and
    $env:USERPROFILE\.gemini\config\plugins\*.

.PARAMETER MarketplaceBundlePath
    When set, validates an assembled unified WorkFlow Skills Marketplace plugin
    bundle directory (manifest, layout, merged AGENTS.md, intra-plugin links,
    privacy, portability, SVG, README, LICENSE) instead of repo-layout mode.

.PARAMETER Doctor
    When set, runs read-only diagnostics covering suite install, CLI prerequisites
    (git, node), and core workspace structure (Context Kit, .gitignore, save-guard
    hooks, docs/FLOW_STATUS.md). Exits 0 (clean), 1 (gaps found), or 2 (invalid path/fatal).

.PARAMETER WorkspacePath
    Optional target workspace directory for -Doctor (defaults to current repo root).

.PARAMETER GlobalPluginsPath
    Optional override for the global plugins directory (defaults to
    $env:USERPROFILE\.gemini\config\plugins).
#>
[CmdletBinding()]
param(
    [switch]$CheckGlobalParity,
    [string]$RootPath,
    [string]$MarketplaceBundlePath,
    [switch]$Doctor,
    [string]$WorkspacePath,
    [string]$GlobalPluginsPath
)

$ErrorActionPreference = 'Stop'
$RepoRoot = if ($RootPath) { (Resolve-Path $RootPath).Path } else { Split-Path -Parent $PSScriptRoot }
$failures = New-Object System.Collections.Generic.List[string]

function Add-Failure {
    param([string]$Message)
    $failures.Add($Message)
    Write-Host "[FAIL] $Message" -ForegroundColor Red
}

function Pass-Check {
    param([string]$Message)
    Write-Host "[OK]   $Message" -ForegroundColor Green
}

function Get-YamlFrontmatterField {
    param(
        [string]$RawContent,
        [string]$FieldName
    )
    $lines = $RawContent -split "\r?\n"
    if ($lines.Count -lt 3 -or $lines[0].Trim() -ne '---') {
        return $null
    }
    $endIdx = -1
    for ($i = 1; $i -lt $lines.Count; $i++) {
        if ($lines[$i].Trim() -eq '---') {
            $endIdx = $i
            break
        }
    }
    if ($endIdx -lt 0) {
        return $null
    }
    $fmLines = $lines[1..($endIdx - 1)]
    $keyPattern = "^$([regex]::Escape($FieldName)):\s*(.*)$"
    for ($i = 0; $i -lt $fmLines.Count; $i++) {
        if ($fmLines[$i] -match $keyPattern) {
            $inline = $matches[1].Trim()
            if ($inline -in @('>-', '>', '|-', '|')) {
                $parts = New-Object System.Collections.Generic.List[string]
                for ($j = $i + 1; $j -lt $fmLines.Count; $j++) {
                    if ($fmLines[$j] -match '^\s+(.*)$') {
                        $parts.Add($matches[1].Trim())
                    }
                    elseif ([string]::IsNullOrWhiteSpace($fmLines[$j])) {
                        $parts.Add('')
                    }
                    else {
                        break
                    }
                }
                if ($inline.StartsWith('>')) {
                    return (($parts | Where-Object { $_ -ne '' }) -join ' ').Trim()
                }
                return ($parts -join "`n").Trim()
            }
            if (($inline.StartsWith('"') -and $inline.EndsWith('"')) -or ($inline.StartsWith("'") -and $inline.EndsWith("'"))) {
                return $inline.Substring(1, $inline.Length - 2).Trim()
            }
            return $inline
        }
    }
    return $null
}

function Test-HasUtf8Bom {
    param([string]$FilePath)
    $bytes = [System.IO.File]::ReadAllBytes($FilePath)
    return ($bytes.Length -ge 3 -and $bytes[0] -eq 0xEF -and $bytes[1] -eq 0xBB -and $bytes[2] -eq 0xBF)
}

function Invoke-MarketplaceBundleValidation {
    param([string]$BundleDir)

    if (-not (Test-Path $BundleDir -PathType Container)) {
        Add-Failure "Marketplace bundle directory not found: $BundleDir"
        return
    }
    $bundleRoot = (Resolve-Path $BundleDir).Path
    $bundleRootPrefix = $bundleRoot.TrimEnd('\', '/') + [System.IO.Path]::DirectorySeparatorChar

    # 1. Required root files
    $requiredRoot = @('plugin.json', 'README.md', 'LICENSE', 'assets/logo.svg', 'assets/flow-suite-cycle.png', 'rules/AGENTS.md')
    foreach ($rel in $requiredRoot) {
        if (-not (Test-Path (Join-Path $bundleRoot $rel) -PathType Leaf)) {
            Add-Failure "Missing required bundle file: $rel"
        }
    }

    # 2. Manifest validation
    $manifestPath = Join-Path $bundleRoot 'plugin.json'
    if (Test-Path $manifestPath -PathType Leaf) {
        if (Test-HasUtf8Bom -FilePath $manifestPath) {
            Add-Failure "plugin.json must not contain a UTF-8 BOM"
        }
        $manifest = $null
        try {
            $manifest = [System.IO.File]::ReadAllText($manifestPath, [System.Text.Encoding]::UTF8) | ConvertFrom-Json
        }
        catch {
            Add-Failure "Invalid JSON in plugin.json: $($_.Exception.Message)"
        }
        if ($manifest) {
            $allowedMktKeys = @('$schema', 'name', 'displayName', 'version', 'description', 'author', 'homepage', 'repository', 'logo', 'suggestedPrompts')
            $presentKeys = @($manifest.PSObject.Properties.Name)
            $extraKeys = @($presentKeys | Where-Object { $allowedMktKeys -notcontains $_ })
            if ($extraKeys.Count -gt 0) {
                Add-Failure "Unsupported key(s) in Marketplace plugin.json: $($extraKeys -join ', ')"
            }
            $missingKeys = @($allowedMktKeys | Where-Object { $presentKeys -notcontains $_ })
            if ($missingKeys.Count -gt 0) {
                Add-Failure "Missing required key(s) in Marketplace plugin.json: $($missingKeys -join ', ')"
            }
            if ($manifest.'$schema' -ne 'https://antigravity.google/schemas/v1/plugin.json') {
                Add-Failure "plugin.json `$schema mismatch: '$($manifest.'$schema')'"
            }
            if ($manifest.name -ne 'workflow-skills') {
                Add-Failure "plugin.json name must be 'workflow-skills' (got '$($manifest.name)')"
            }
            if ($manifest.displayName -ne 'WorkFlow Skills') {
                Add-Failure "plugin.json displayName must be 'WorkFlow Skills' (got '$($manifest.displayName)')"
            }
            if (-not $manifest.version -or $manifest.version -notmatch '^\d+\.\d+\.\d+$') {
                Add-Failure "plugin.json version must be semver (got '$($manifest.version)')"
            }
            if (-not $manifest.description -or ([string]$manifest.description).Length -gt 200) {
                Add-Failure "plugin.json description must be 1..200 chars (got $(([string]$manifest.description).Length))"
            }
            if (-not $manifest.author -or $manifest.author.name -ne 'JigCrafted' -or $manifest.author.url -ne 'https://github.com/jigcrafted') {
                Add-Failure "plugin.json author must be { name: 'JigCrafted', url: 'https://github.com/jigcrafted' }"
            }
            if ($manifest.homepage -ne 'https://github.com/jigcrafted') {
                Add-Failure "plugin.json homepage must be 'https://github.com/jigcrafted'"
            }
            if ($manifest.repository -ne 'https://github.com/jigcrafted/workflow-skills') {
                Add-Failure "plugin.json repository must be 'https://github.com/jigcrafted/workflow-skills'"
            }
            if ($manifest.logo -ne 'assets/logo.svg') {
                Add-Failure "plugin.json logo must be 'assets/logo.svg'"
            }
            $prompts = @($manifest.suggestedPrompts)
            if ($prompts.Count -ne 3) {
                Add-Failure "plugin.json suggestedPrompts must contain exactly 3 items (got $($prompts.Count))"
            }
            else {
                foreach ($p in $prompts) {
                    $ps = [string]$p
                    if ([string]::IsNullOrWhiteSpace($ps) -or $ps.Length -gt 100) {
                        Add-Failure "plugin.json suggestedPrompt must be non-empty and <= 100 chars (got '$ps')"
                    }
                }
            }
            Pass-Check "Validated Marketplace plugin.json manifest fields and length bounds"
        }
    }

    # 3. Layout & scope isolation (exact 9 skills, 7 topic rules, 0 upstream, 0 scripts/docs)
    $expectedSkills = @(
        'flow-debug',
        'flow-discuss-design',
        'flow-plan',
        'flow-project-map',
        'flow-qa',
        'flow-refactor-audit',
        'flow-research-resolve',
        'flow-security-audit',
        'flow-spec-check'
    )
    $expectedTopics = @(
        'day-0-greenfield.md',
        'receiving-code-review.md',
        'reliability-loop.md',
        'shared-code-buckets.md',
        'storage-data-integrity.md',
        'test-quality.md',
        'ui-screens-and-debug-ids.md'
    )
    $forbiddenNames = @('deep-research', 'gemini-frontend-design', 'floorplan')

    foreach ($badDir in @('scripts', 'docs')) {
        if (Test-Path (Join-Path $bundleRoot $badDir)) {
            Add-Failure "Forbidden directory '$badDir/' present in Marketplace bundle"
        }
    }
    Get-ChildItem -Path $bundleRoot -Recurse -Force | Where-Object { $_.FullName -notmatch '[\\/]\.git([\\/]|$)' } | ForEach-Object {
        if ($forbiddenNames -contains $_.Name) {
            Add-Failure "Forbidden upstream plugin entry present in bundle: $($_.FullName.Substring($bundleRootPrefix.Length))"
        }
    }

    $skillsDir = Join-Path $bundleRoot 'skills'
    $actualSkills = @()
    if (Test-Path $skillsDir -PathType Container) {
        $actualSkills = @(Get-ChildItem -Path $skillsDir -Directory | Select-Object -ExpandProperty Name | Sort-Object)
    }
    $skillDiff = Compare-Object -ReferenceObject $expectedSkills -DifferenceObject $actualSkills
    if ($skillDiff) {
        Add-Failure "Bundle skills/ mismatch: found [$($actualSkills -join ', ')]"
    }
    else {
        Pass-Check "Bundle contains exact 9 flow-* skills and 0 upstream plugins"
    }

    $rulesDir = Join-Path $bundleRoot 'rules'
    $actualTopics = @()
    if (Test-Path $rulesDir -PathType Container) {
        $actualTopics = @(Get-ChildItem -Path $rulesDir -Filter '*.md' -File | Where-Object { $_.Name -ne 'AGENTS.md' } | Select-Object -ExpandProperty Name | Sort-Object)
    }
    $topicDiff = Compare-Object -ReferenceObject $expectedTopics -DifferenceObject $actualTopics
    if ($topicDiff) {
        Add-Failure "Bundle rules/ topic files mismatch: found [$($actualTopics -join ', ')]"
    }
    else {
        Pass-Check "Bundle contains exact 7 model_decision topic rules"
    }

    # 4. Merged AGENTS.md, topic rule frontmatter, SKILL.md metadata, and byte budgets
    $agentsPath = Join-Path $rulesDir 'AGENTS.md'
    $skillAndRuleFiles = New-Object System.Collections.Generic.List[System.IO.FileInfo]
    if (Test-Path $agentsPath -PathType Leaf) {
        $agentsItem = Get-Item -Path $agentsPath
        $skillAndRuleFiles.Add($agentsItem)
        if (Test-HasUtf8Bom -FilePath $agentsPath) {
            Add-Failure "rules/AGENTS.md must not contain a UTF-8 BOM"
        }
        $agentsLines = @(Get-Content -Path $agentsPath -Encoding UTF8)
        if ($agentsLines.Count -gt 0 -and $agentsLines[0].Trim() -eq '---') {
            Add-Failure "Merged rules/AGENTS.md must NOT contain YAML frontmatter"
        }
        if ($agentsItem.Length -gt 6000) {
            Add-Failure "Merged rules/AGENTS.md is $($agentsItem.Length) bytes (limit <= 6000)"
        }
        else {
            Pass-Check "Merged rules/AGENTS.md is $($agentsItem.Length) / 6000 bytes (no YAML frontmatter)"
        }
    }

    foreach ($topicName in $actualTopics) {
        $tPath = Join-Path $rulesDir $topicName
        $skillAndRuleFiles.Add((Get-Item -Path $tPath))
        $tRaw = [System.IO.File]::ReadAllText($tPath, [System.Text.Encoding]::UTF8)
        $tTrigger = Get-YamlFrontmatterField -RawContent $tRaw -FieldName 'trigger'
        $tDesc = Get-YamlFrontmatterField -RawContent $tRaw -FieldName 'description'
        if ($tTrigger -ne 'model_decision') {
            Add-Failure "rules/$topicName must declare trigger: model_decision"
        }
        if (-not $tDesc -or $tDesc.Length -gt 180) {
            Add-Failure "rules/$topicName description must be 1..180 chars"
        }
    }

    $refFilesCount = 0
    foreach ($skillName in $actualSkills) {
        $skillMdPath = Join-Path $skillsDir "$skillName\SKILL.md"
        if (-not (Test-Path $skillMdPath -PathType Leaf)) {
            Add-Failure "Missing SKILL.md for skills/$skillName"
            continue
        }
        $sItem = Get-Item -Path $skillMdPath
        $skillAndRuleFiles.Add($sItem)
        if (Test-HasUtf8Bom -FilePath $skillMdPath) {
            Add-Failure "skills/$skillName/SKILL.md must not contain a UTF-8 BOM"
        }
        if ($sItem.Length -gt 12500) {
            Add-Failure "skills/$skillName/SKILL.md is $($sItem.Length) bytes (limit <= 12500)"
        }
        $sRaw = [System.IO.File]::ReadAllText($skillMdPath, [System.Text.Encoding]::UTF8)
        if ($sRaw -notmatch "(?m)^name:\s*$([regex]::Escape($skillName))\s*$") {
            Add-Failure "SKILL.md frontmatter name mismatch in skills/$skillName/SKILL.md"
        }
        $sDesc = Get-YamlFrontmatterField -RawContent $sRaw -FieldName 'description'
        if (-not $sDesc -or $sDesc -cnotmatch '^Use when\b' -or $sDesc.Length -gt 280 -or -not $sDesc.EndsWith("(/$skillName)")) {
            Add-Failure "skills/$skillName/SKILL.md invalid trigger description (must start with 'Use when', end with '(/$skillName)', <= 280 chars)"
        }
        $sRefDir = Join-Path $skillsDir "$skillName\references"
        if (Test-Path $sRefDir -PathType Container) {
            Get-ChildItem -Path $sRefDir -Filter '*.md' -File | ForEach-Object {
                $refFilesCount++
                if ($_.Length -gt 12000) {
                    Add-Failure "Reference file skills/$skillName/references/$($_.Name) is $($_.Length) bytes (limit <= 12000)"
                }
            }
        }
    }

    $combinedBytes = ($skillAndRuleFiles | Measure-Object -Property Length -Sum).Sum
    if ($null -eq $combinedBytes) { $combinedBytes = 0 }
    if ($combinedBytes -gt 122500) {
        Add-Failure "Bundle byte budget exceeded: SKILL.md + rules/*.md = $combinedBytes bytes (limit <= 122500)"
    }
    else {
        Pass-Check "Bundle byte budget SKILL.md + rules/*.md: $combinedBytes / 122500 bytes ($refFilesCount reference files checked)"
    }

    # 5. Cross-plugin legacy path ban & intra-plugin Markdown link resolution across **/*.md
    $allFiles = @(Get-ChildItem -Path $bundleRoot -Recurse -File -Force | Where-Object { $_.FullName -notmatch '[\\/]\.git([\\/]|$)' })
    $mdFiles = @($allFiles | Where-Object { $_.Extension -eq '.md' })
    $legacyPathFails = 0
    $brokenLinkFails = 0
    $checkedLinks = 0

    foreach ($md in $mdFiles) {
        $relMd = $md.FullName.Substring($bundleRootPrefix.Length).Replace('\', '/')
        $rawMd = [System.IO.File]::ReadAllText($md.FullName, [System.Text.Encoding]::UTF8)

        if ($rawMd -match 'plugins/flow-') {
            $legacyPathFails++
            Add-Failure "Legacy 'plugins/flow-' path found in $relMd"
        }
        if ($rawMd -match '(?:\.\./)+flow-[a-z0-9-]+/(?:rules|skills)/') {
            $legacyPathFails++
            Add-Failure "Legacy '../flow-*/' cross-plugin path found in $relMd"
        }
        if ($rawMd -match '(?<![A-Za-z0-9_./-])flow-[a-z0-9-]+/(?:rules|skills)/') {
            $legacyPathFails++
            Add-Failure "Bare 'flow-*/{rules,skills}/' cross-plugin path found in $relMd"
        }

        $mdNoFences = [regex]::Replace($rawMd, '```[\s\S]*?```', '')
        $mdDir = Split-Path -Parent $md.FullName
        foreach ($lm in [regex]::Matches($mdNoFences, '\[[^\]]+\]\(([^)#\s]+)')) {
            $target = $lm.Groups[1].Value.Trim()
            if (-not $target) { continue }
            if ($target -match '^(https?://|mailto:|file://|antigravity://|customization://)') { continue }
            if ($target -match '[<>*]') { continue }
            $checkedLinks++
            try {
                $combined = [System.IO.Path]::GetFullPath((Join-Path $mdDir $target))
            }
            catch {
                $brokenLinkFails++
                Add-Failure "Unresolvable link '$target' in $relMd"
                continue
            }
            if (-not $combined.StartsWith($bundleRootPrefix, [System.StringComparison]::OrdinalIgnoreCase)) {
                $brokenLinkFails++
                Add-Failure "Link escapes bundle root: '$target' in $relMd"
                continue
            }
            if (-not (Test-Path $combined -PathType Leaf)) {
                $brokenLinkFails++
                Add-Failure "Broken relative link '$target' in $relMd"
            }
        }
    }
    if ($legacyPathFails -eq 0 -and $brokenLinkFails -eq 0) {
        Pass-Check "Zero legacy cross-plugin paths and $checkedLinks relative Markdown link(s) resolved inside bundle"
    }

    # 6. Privacy & cross-platform portability scan across **/* (text files; skip binary image extensions)
    $binaryExtensions = @('.png', '.jpg', '.jpeg', '.webp', '.ico')
    $allowedEmailDomains = @('users.noreply.github.com', 'github.com', 'example.com', 'example.org', 'example.test')
    $privacyFails = 0
    $portabilityFails = 0
    $scannedTextCount = 0
    foreach ($f in $allFiles) {
        if ($binaryExtensions -contains $f.Extension.ToLowerInvariant()) { continue }
        $scannedTextCount++
        $relF = $f.FullName.Substring($bundleRootPrefix.Length).Replace('\', '/')
        $rawF = [System.IO.File]::ReadAllText($f.FullName, [System.Text.Encoding]::UTF8)

        if ($rawF -match '(?i)kmbrady1a-prog') {
            $privacyFails++
            Add-Failure "Personal GitHub handle 'kmbrady1a-prog' leaked in $relF"
        }
        foreach ($em in [regex]::Matches($rawF, '[A-Za-z0-9._%+-]+@([A-Za-z0-9.-]+\.[A-Za-z]{2,})')) {
            $domain = $em.Groups[1].Value.ToLowerInvariant()
            if ($allowedEmailDomains -notcontains $domain) {
                $privacyFails++
                Add-Failure "Unallowlisted email '$($em.Value)' found in $relF"
            }
        }
        if ($rawF -match 'sync-plugins\.ps1|validate-suite\.ps1|export-marketplace-bundle\.ps1') {
            $portabilityFails++
            Add-Failure "Repo-local script reference leaked in $relF"
        }
        if ($rawF -match '(?<![A-Za-z0-9])[A-Za-z]:\\') {
            $portabilityFails++
            Add-Failure "Windows drive path pattern found in $relF"
        }
        foreach ($um in [regex]::Matches($rawF, '\\\\([A-Za-z0-9_.-]+)\\([A-Za-z0-9_.-]+)')) {
            if ($um.Value -eq '\\attacker\share') { continue }
            $portabilityFails++
            Add-Failure "Windows UNC path pattern '$($um.Value)' found in $relF"
        }
    }
    if ($privacyFails -eq 0) {
        Pass-Check "Privacy scan passed across $scannedTextCount text bundle file(s) (0 handle/email leaks)"
    }
    if ($portabilityFails -eq 0) {
        Pass-Check "Portability scan passed across $scannedTextCount text bundle file(s) (0 script/Windows path leaks)"
    }

    # 7. SVG validation (valid XML, square viewBox >= 128, no opaque full-canvas background rect)
    $logoPath = Join-Path $bundleRoot 'assets\logo.svg'
    if (Test-Path $logoPath -PathType Leaf) {
        try {
            $svgXml = [xml]([System.IO.File]::ReadAllText($logoPath, [System.Text.Encoding]::UTF8))
            $svgEl = $svgXml.DocumentElement
            $vb = $svgEl.GetAttribute('viewBox')
            if (-not $vb -or $vb -notmatch '^\s*([0-9.]+)\s+([0-9.]+)\s+([0-9.]+)\s+([0-9.]+)\s*$') {
                Add-Failure "assets/logo.svg missing valid numeric viewBox"
            }
            else {
                $vbW = [double]$matches[3]
                $vbH = [double]$matches[4]
                if ([Math]::Abs($vbW - $vbH) -gt 0.001 -or $vbW -lt 128) {
                    Add-Failure "assets/logo.svg viewBox must be square and >= 128 (got '$vb')"
                }
                else {
                    $opaqueBg = $false
                    foreach ($rect in $svgXml.SelectNodes('//*[local-name()="rect"]')) {
                        $rw = $rect.GetAttribute('width')
                        $rh = $rect.GetAttribute('height')
                        $rfill = $rect.GetAttribute('fill')
                        $rop = $rect.GetAttribute('fill-opacity')
                        $fullW = ($rw -eq '100%') -or (($rw -match '^[0-9.]+$') -and ([double]$rw -ge ($vbW * 0.95)))
                        $fullH = ($rh -eq '100%') -or (($rh -match '^[0-9.]+$') -and ([double]$rh -ge ($vbH * 0.95)))
                        if ($fullW -and $fullH -and ($rfill -ne 'none') -and ($rop -ne '0')) {
                            $opaqueBg = $true
                        }
                    }
                    if ($opaqueBg) {
                        Add-Failure "assets/logo.svg must have a transparent background (found opaque full-canvas <rect>)"
                    }
                    else {
                        Pass-Check "assets/logo.svg valid XML, square viewBox ($vb), transparent background"
                    }
                }
            }
        }
        catch {
            Add-Failure "Invalid SVG XML in assets/logo.svg: $($_.Exception.Message)"
        }
    }

    # 8. README & LICENSE content checks
    $readmePath = Join-Path $bundleRoot 'README.md'
    if (Test-Path $readmePath -PathType Leaf) {
        $readmeRaw = [System.IO.File]::ReadAllText($readmePath, [System.Text.Encoding]::UTF8)
        $missingCmds = @($expectedSkills | Where-Object { $readmeRaw -notmatch [regex]::Escape("/$_") })
        $alwaysOnNames = @('flow-project-map', 'flow-refactor-audit', 'flow-research-resolve', 'flow-spec-check')
        $missingRules = @($alwaysOnNames | Where-Object { $readmeRaw -notmatch [regex]::Escape($_) })
        if ($missingCmds.Count -gt 0) {
            Add-Failure "Bundle README.md missing slash command(s): $($missingCmds -join ', ')"
        }
        if ($missingRules.Count -gt 0) {
            Add-Failure "Bundle README.md missing always-on rule set(s): $($missingRules -join ', ')"
        }
        if ($missingCmds.Count -eq 0 -and $missingRules.Count -eq 0) {
            Pass-Check "Bundle README.md documents all 9 /flow-* commands and all 4 always-on rule sets"
        }
    }

    $licensePath = Join-Path $bundleRoot 'LICENSE'
    if (Test-Path $licensePath -PathType Leaf) {
        $licRaw = [System.IO.File]::ReadAllText($licensePath, [System.Text.Encoding]::UTF8)
        if ($licRaw -notmatch 'MIT' -or $licRaw -notmatch 'JigCrafted') {
            Add-Failure "Bundle LICENSE must declare MIT License attributed to JigCrafted"
        }
        else {
            Pass-Check "Bundle LICENSE declares MIT License attributed solely to JigCrafted"
        }
    }
}

if (-not [string]::IsNullOrWhiteSpace($MarketplaceBundlePath)) {
    Invoke-MarketplaceBundleValidation -BundleDir $MarketplaceBundlePath
    if ($failures.Count -gt 0) {
        Write-Host "`nMarketplace bundle validation FAILED with $($failures.Count) issue(s)." -ForegroundColor Red
        exit 1
    }
    Write-Host "`nMarketplace bundle validation PASSED (0 issues)." -ForegroundColor Cyan
    exit 0
}

function Invoke-DoctorDiagnostics {
    param(
        [string]$SuiteRoot,
        [string]$TargetWorkspace,
        [string]$GlobalDir
    )

    if ([string]::IsNullOrWhiteSpace($TargetWorkspace)) {
        $TargetWorkspace = $SuiteRoot
    }
    if (-not (Test-Path $TargetWorkspace -PathType Container)) {
        [Console]::Error.WriteLine("[ERROR] Invalid -WorkspacePath (directory not found): $TargetWorkspace")
        exit 2
    }
    $wsRoot = (Resolve-Path $TargetWorkspace).Path
    $results = New-Object System.Collections.Generic.List[object]

    function Add-DoctorRow {
        param(
            [string]$Layer,
            [string]$Check,
            [string]$Status,
            [string]$Tier,
            [string]$FixHint
        )
        $results.Add([PSCustomObject]@{
            Layer   = $Layer
            Check   = $Check
            Status  = $Status
            Tier    = $Tier
            FixHint = $FixHint
        })
    }

    # 1. Suite: dynamic repo manifests, 4 AGENTS.md, 7 model_decision topic rules
    $pluginsRoot = Join-Path $SuiteRoot 'plugins'
    $repoFlowDirs = @()
    if (Test-Path $pluginsRoot -PathType Container) {
        $repoFlowDirs = @(Get-ChildItem -Path $pluginsRoot -Directory | Where-Object { $_.Name -like 'flow-*' } | Sort-Object Name)
    }
    $agentsCount = 0
    $topicCount = 0
    $suiteIssues = New-Object System.Collections.Generic.List[string]
    foreach ($pDir in $repoFlowDirs) {
        $mPath = Join-Path $pDir.FullName 'plugin.json'
        if (-not (Test-Path $mPath -PathType Leaf)) {
            $suiteIssues.Add("missing $($pDir.Name)/plugin.json")
        }
        $rDir = Join-Path $pDir.FullName 'rules'
        if (Test-Path $rDir -PathType Container) {
            foreach ($rf in (Get-ChildItem -Path $rDir -Filter '*.md' -File)) {
                if ($rf.Name -eq 'AGENTS.md') {
                    $agentsCount++
                    $firstLine = (Get-Content -Path $rf.FullName -TotalCount 1 -Encoding UTF8)
                    if ($firstLine -and $firstLine.Trim() -eq '---') {
                        $suiteIssues.Add("$($pDir.Name)/rules/AGENTS.md has YAML frontmatter")
                    }
                }
                else {
                    $raw = [System.IO.File]::ReadAllText($rf.FullName, [System.Text.Encoding]::UTF8)
                    $trig = Get-YamlFrontmatterField -RawContent $raw -FieldName 'trigger'
                    if ($trig -eq 'model_decision') {
                        $topicCount++
                    }
                    else {
                        $suiteIssues.Add("$($pDir.Name)/rules/$($rf.Name) invalid trigger")
                    }
                }
            }
        }
    }
    if ($repoFlowDirs.Count -eq 0) {
        Add-DoctorRow 'Suite' 'Suite Manifests & Rules' 'Missing' 'Suite' 'Run from WorkFlow-Skills repo or pass -RootPath'
    }
    elseif ($suiteIssues.Count -gt 0) {
        Add-DoctorRow 'Suite' "Suite Manifests & Rules ($($repoFlowDirs.Count) plugins, $agentsCount AGENTS, $topicCount topics)" 'Drifted' 'Suite' ($suiteIssues -join '; ')
    }
    else {
        Add-DoctorRow 'Suite' "Suite Manifests & Rules ($($repoFlowDirs.Count) plugins, $agentsCount AGENTS, $topicCount topics)" 'Ready' 'Suite' 'None'
    }

    # 2. Suite: Global Plugin Install & Parity
    $missingGlobal = 0
    $driftedGlobal = 0
    if (-not (Test-Path $GlobalDir -PathType Container)) {
        $missingGlobal = $repoFlowDirs.Count
    }
    else {
        foreach ($pDir in $repoFlowDirs) {
            $gDir = Join-Path $GlobalDir $pDir.Name
            if (-not (Test-Path $gDir -PathType Container)) {
                $missingGlobal++
                continue
            }
            $srcFiles = @(Get-ChildItem -Path $pDir.FullName -Recurse -File | Sort-Object FullName)
            $dstFiles = @(Get-ChildItem -Path $gDir -Recurse -File | Sort-Object FullName)
            $srcRel = @($srcFiles | ForEach-Object { $_.FullName.Substring($pDir.FullName.Length + 1) })
            $dstRel = @($dstFiles | ForEach-Object { $_.FullName.Substring($gDir.Length + 1) })
            if (Compare-Object -ReferenceObject $srcRel -DifferenceObject $dstRel) {
                $driftedGlobal++
                continue
            }
            foreach ($rel in $srcRel) {
                $h1 = (Get-FileHash -Path (Join-Path $pDir.FullName $rel) -Algorithm SHA256).Hash
                $h2 = (Get-FileHash -Path (Join-Path $gDir $rel) -Algorithm SHA256).Hash
                if ($h1 -ne $h2) {
                    $driftedGlobal++
                    break
                }
            }
        }
    }
    if ($missingGlobal -gt 0 -and $missingGlobal -eq $repoFlowDirs.Count) {
        Add-DoctorRow 'Suite' 'Global Plugin Install' 'Missing' 'Suite' 'Run sync-plugins.ps1 -Direction PushToGlobal'
    }
    elseif ($missingGlobal -gt 0 -or $driftedGlobal -gt 0) {
        Add-DoctorRow 'Suite' "Global Plugin Install ($missingGlobal missing, $driftedGlobal drifted)" 'Drifted' 'Suite' 'Run sync-plugins.ps1 -Direction PushToGlobal'
    }
    else {
        Add-DoctorRow 'Suite' 'Global Plugin Install' 'Ready' 'Suite' 'None'
    }

    # 3. Suite: Local CLI Prerequisites (git, node)
    foreach ($tool in @('git', 'node')) {
        $cmd = Get-Command $tool -ErrorAction SilentlyContinue
        if ($cmd) {
            Add-DoctorRow 'Suite' "CLI Prerequisite: $tool" 'Ready' 'Suite' 'None'
        }
        else {
            Add-DoctorRow 'Suite' "CLI Prerequisite: $tool" 'Missing' 'Suite' "Install $tool and ensure it is on PATH"
        }
    }

    # 4. Safety: Git Repository, .gitignore, Save Guard Scripts, Pre-Commit Hook
    $hasGit = Test-Path (Join-Path $wsRoot '.git')
    if ($hasGit) {
        Add-DoctorRow 'Safety' 'Git Repository' 'Ready' '1' 'None'
    }
    else {
        Add-DoctorRow 'Safety' 'Git Repository' 'Missing' '1' 'Initialize Git (git init) for snapshots & hooks'
    }

    if (Test-Path (Join-Path $wsRoot '.gitignore') -PathType Leaf) {
        Add-DoctorRow 'Safety' '.gitignore' 'Ready' '1' 'None'
    }
    else {
        Add-DoctorRow 'Safety' '.gitignore' 'Missing' '1' 'Add .gitignore via /flow-project-map Tier 1'
    }

    $hasSaveGuard = Test-Path (Join-Path $wsRoot 'scripts\save-guard.sh') -PathType Leaf
    $hasCheatScan = Test-Path (Join-Path $wsRoot 'scripts\check-cheat.sh') -PathType Leaf
    if ($hasSaveGuard -and $hasCheatScan) {
        Add-DoctorRow 'Safety' 'Save Guard Scripts' 'Ready' '1' 'None'
    }
    elseif ($hasSaveGuard -or $hasCheatScan) {
        Add-DoctorRow 'Safety' 'Save Guard Scripts' 'Drifted' '1' 'Install missing save-guard.sh / check-cheat.sh via /flow-project-map Tier 1'
    }
    else {
        Add-DoctorRow 'Safety' 'Save Guard Scripts' 'Missing' '1' 'Add scripts/save-guard.sh & scripts/check-cheat.sh via /flow-project-map Tier 1'
    }

    if (-not $hasGit) {
        Add-DoctorRow 'Safety' 'Pre-Commit Hook' 'N/A' '1' 'Non-Git workspace (initialize Git to enable hooks)'
    }
    else {
        $hookCandidates = New-Object System.Collections.Generic.List[string]
        $gitCmd = Get-Command git -ErrorAction SilentlyContinue
        if ($gitCmd) {
            $customHooksPath = (& git -C $wsRoot config --get core.hooksPath 2>$null)
            if (-not [string]::IsNullOrWhiteSpace($customHooksPath)) {
                $resolvedHookDir = if ([System.IO.Path]::IsPathRooted($customHooksPath.Trim())) {
                    $customHooksPath.Trim()
                }
                else {
                    Join-Path $wsRoot $customHooksPath.Trim()
                }
                $hookCandidates.Add((Join-Path $resolvedHookDir 'pre-commit'))
            }
        }
        $hookCandidates.Add((Join-Path $wsRoot '.husky\pre-commit'))
        $hookCandidates.Add((Join-Path $wsRoot '.git\hooks\pre-commit'))
        $hookCandidates.Add((Join-Path $wsRoot 'lefthook.yml'))

        $foundHook = $null
        foreach ($cand in $hookCandidates) {
            if (Test-Path $cand -PathType Leaf) {
                $foundHook = $cand
                break
            }
        }
        if (-not $foundHook) {
            Add-DoctorRow 'Safety' 'Pre-Commit Hook' 'Missing' '1' 'Append # >>> flow save-guard >>> block via /flow-project-map Tier 1'
        }
        else {
            $hookRaw = [System.IO.File]::ReadAllText($foundHook, [System.Text.Encoding]::UTF8)
            if ($hookRaw -match '# >>> flow save-guard >>>' -and $hookRaw -match '# <<< flow save-guard <<<') {
                Add-DoctorRow 'Safety' 'Pre-Commit Hook' 'Ready' '1' 'None'
            }
            else {
                Add-DoctorRow 'Safety' 'Pre-Commit Hook' 'Drifted' '1' 'Hook lacks # >>> flow save-guard >>> markers; append via /flow-project-map Tier 1'
            }
        }
    }

    # 5. Verification: Context Kit (GEMINI.md + docs/PROJECT_MAP.md)
    $hasGemini = Test-Path (Join-Path $wsRoot 'GEMINI.md') -PathType Leaf
    $hasMap = Test-Path (Join-Path $wsRoot 'docs\PROJECT_MAP.md') -PathType Leaf
    if ($hasGemini -and $hasMap) {
        Add-DoctorRow 'Verification' 'Context Kit (GEMINI.md + docs/PROJECT_MAP.md)' 'Ready' '1' 'None'
    }
    elseif ($hasGemini -or $hasMap) {
        Add-DoctorRow 'Verification' 'Context Kit (GEMINI.md + docs/PROJECT_MAP.md)' 'Drifted' '1' 'Complete missing Context Kit file via /flow-project-map'
    }
    else {
        Add-DoctorRow 'Verification' 'Context Kit (GEMINI.md + docs/PROJECT_MAP.md)' 'Missing' '1' 'Run /flow-project-map to create Context Kit'
    }

    # 6. Tracking: Readiness Ledger (docs/FLOW_STATUS.md)
    if (Test-Path (Join-Path $wsRoot 'docs\FLOW_STATUS.md') -PathType Leaf) {
        Add-DoctorRow 'Tracking' 'Readiness Ledger (docs/FLOW_STATUS.md)' 'Ready' '1' 'None'
    }
    else {
        Add-DoctorRow 'Tracking' 'Readiness Ledger (docs/FLOW_STATUS.md)' 'Missing' '1' 'Run /flow-project-map Mode 3 to seed docs/FLOW_STATUS.md'
    }

    Write-Host "WorkFlow-Skills Doctor (Read-Only) — Workspace: $wsRoot" -ForegroundColor Cyan
    Write-Host "| Layer | Check | Status | Tier | Fix Hint |"
    Write-Host "| :--- | :--- | :--- | :--- | :--- |"
    foreach ($r in $results) {
        Write-Host "| $($r.Layer) | $($r.Check) | $($r.Status) | $($r.Tier) | $($r.FixHint) |"
    }

    $gapCount = @($results | Where-Object { $_.Status -in @('Missing', 'Drifted') }).Count
    if ($gapCount -gt 0) {
        Write-Host "`nDoctor summary: $gapCount gap(s) found (read-only; zero files modified)." -ForegroundColor Yellow
        exit 1
    }
    Write-Host "`nDoctor summary: All checks Ready/N/A (0 gaps; read-only)." -ForegroundColor Green
    exit 0
}

if ($Doctor) {
    try {
        $effectiveGlobal = if (-not [string]::IsNullOrWhiteSpace($GlobalPluginsPath)) {
            $GlobalPluginsPath
        }
        else {
            Join-Path $env:USERPROFILE '.gemini\config\plugins'
        }
        Invoke-DoctorDiagnostics -SuiteRoot $RepoRoot -TargetWorkspace $WorkspacePath -GlobalDir $effectiveGlobal
    }
    catch {
        [Console]::Error.WriteLine("[ERROR] Doctor fatal error: $($_.Exception.Message)")
        exit 2
    }
}

# 1. PowerShell AST syntax check on scripts/*.ps1
$psScripts = Get-ChildItem -Path (Join-Path $RepoRoot 'scripts') -Filter '*.ps1' -File
foreach ($script in $psScripts) {
    $tokens = $null
    $errs = $null
    [void][System.Management.Automation.Language.Parser]::ParseFile($script.FullName, [ref]$tokens, [ref]$errs)
    if ($errs -and $errs.Count -gt 0) {
        Add-Failure "PS1 parse error(s) in scripts/$($script.Name): $($errs.Count)"
    }
    else {
        Pass-Check "scripts/$($script.Name) AST valid (0 parse errors)"
    }
}

# 2. Manifest validation across plugins/*/plugin.json
$allowedKeys = @('name', 'displayName', 'version', 'description', 'logo', 'suggestedPrompts')
$manifests = Get-ChildItem -Path (Join-Path $RepoRoot 'plugins') -Directory | ForEach-Object {
    Join-Path $_.FullName 'plugin.json'
}
foreach ($manifestPath in $manifests) {
    $pluginDir = Split-Path -Parent $manifestPath
    $pluginName = Split-Path -Leaf $pluginDir
    if (-not (Test-Path $manifestPath)) {
        Add-Failure "Missing plugin.json in plugins/$pluginName"
        continue
    }
    try {
        $json = Get-Content -Path $manifestPath -Raw -Encoding UTF8 | ConvertFrom-Json
    }
    catch {
        Add-Failure "Invalid JSON in plugins/$pluginName/plugin.json: $($_.Exception.Message)"
        continue
    }
    $keys = @($json.PSObject.Properties.Name)
    $extra = @($keys | Where-Object { $allowedKeys -notcontains $_ })
    if ($extra.Count -gt 0) {
        Add-Failure "Unsupported key(s) in plugins/$pluginName/plugin.json: $($extra -join ', ')"
    }
    if (-not $json.name -or $json.name -ne $pluginName) {
        Add-Failure "Manifest name '$($json.name)' does not match folder '$pluginName'"
    }
    if (-not $json.logo -or -not (Test-Path (Join-Path $pluginDir $json.logo))) {
        Add-Failure "Missing logo '$($json.logo)' for plugins/$pluginName"
    }
}
Pass-Check "Validated $($manifests.Count) plugin.json manifests and logo files"

# 3. flow-plan zero-rule and progressive-disclosure caps
$flowPlanRules = Join-Path $RepoRoot 'plugins\flow-plan\rules'
if (Test-Path $flowPlanRules) {
    Add-Failure "plugins/flow-plan/rules must not exist (PLAN-NFR-01)"
}
else {
    Pass-Check "plugins/flow-plan ships zero rules/ (PLAN-NFR-01)"
}

$flowPlanSkill = Join-Path $RepoRoot 'plugins\flow-plan\skills\flow-plan\SKILL.md'
$flowPlanLines = @(Get-Content -Path $flowPlanSkill -Encoding UTF8).Count
if ($flowPlanLines -gt 200) {
    Add-Failure "plugins/flow-plan/skills/flow-plan/SKILL.md is $flowPlanLines lines (limit <= 200)"
}
else {
    Pass-Check "flow-plan SKILL.md is $flowPlanLines lines (<= 200)"
}

# 3b. flow-security-audit zero-rule, OWASP 2025 & overlay line-cap hygiene (SEC-NFR-05/06, SEC-REQ-05/09/10)
$secRulesDir = Join-Path $RepoRoot 'plugins\flow-security-audit\rules'
if (Test-Path $secRulesDir) {
    Add-Failure "plugins/flow-security-audit/rules must not exist (SEC-NFR-06)"
}
else {
    Pass-Check "plugins/flow-security-audit ships zero rules/ (SEC-NFR-06)"
}

$secSkillPath = Join-Path $RepoRoot 'plugins\flow-security-audit\skills\flow-security-audit\SKILL.md'
if (-not (Test-Path $secSkillPath)) {
    Add-Failure "Missing SKILL.md at plugins/flow-security-audit/skills/flow-security-audit/SKILL.md"
}
else {
    $secSkillLines = @(Get-Content -Path $secSkillPath -Encoding UTF8).Count
    if ($secSkillLines -gt 110) {
        Add-Failure "plugins/flow-security-audit/skills/flow-security-audit/SKILL.md is $secSkillLines lines (limit <= 110)"
    }
    else {
        Pass-Check "flow-security-audit SKILL.md is $secSkillLines lines (<= 110)"
    }
}

$secRefDir = Join-Path $RepoRoot 'plugins\flow-security-audit\skills\flow-security-audit\references'
$secUniversalPath = Join-Path $secRefDir 'universal-redteam-lenses.md'
if (-not (Test-Path $secUniversalPath)) {
    Add-Failure "Missing universal-redteam-lenses.md in plugins/flow-security-audit (SEC-REQ-05)"
}
else {
    $secUniversalLines = @(Get-Content -Path $secUniversalPath -Encoding UTF8).Count
    $secUniversalRaw = Get-Content -Path $secUniversalPath -Raw -Encoding UTF8
    if ($secUniversalLines -gt 115) {
        Add-Failure "universal-redteam-lenses.md is $secUniversalLines lines (limit <= 115, SEC-NFR-06)"
    }
    if ($secUniversalRaw -notmatch 'addyosmani/agent-skills' -or $secUniversalRaw -notmatch 'OWASP Top 10:2025') {
        Add-Failure "universal-redteam-lenses.md missing required addyosmani/agent-skills or OWASP Top 10:2025 attribution/alignment (SEC-REQ-09, SEC-NFR-05)"
    }
    if ($secUniversalLines -le 115 -and $secUniversalRaw -match 'addyosmani/agent-skills' -and $secUniversalRaw -match 'OWASP Top 10:2025') {
        Pass-Check "universal-redteam-lenses.md is $secUniversalLines lines (<= 115) with OWASP Top 10:2025 & MIT attribution"
    }
}

$requiredSecOverlays = @(
    'web-firebase-security-overlay.md',
    'android-flutter-security-overlay.md',
    'desktop-cli-system-security-overlay.md'
)
$secOverlayFails = 0
foreach ($ovName in $requiredSecOverlays) {
    $ovPath = Join-Path $secRefDir $ovName
    if (-not (Test-Path $ovPath)) {
        $secOverlayFails++
        Add-Failure "Missing required security overlay plugins/flow-security-audit/skills/flow-security-audit/references/$ovName (SEC-REQ-05/10)"
        continue
    }
    $ovLines = @(Get-Content -Path $ovPath -Encoding UTF8).Count
    if ($ovLines -gt 55) {
        $secOverlayFails++
        Add-Failure "Security overlay $ovName is $ovLines lines (limit <= 55, SEC-NFR-06)"
    }
}
if ($secOverlayFails -eq 0) {
    Pass-Check "Verified all 3 flow-security-audit Layer 2 overlays exist and stay <= 55 lines"
}

# 4. Global AGENTS.md & topic rule frontmatter hygiene
$flowDirs = Get-ChildItem -Path (Join-Path $RepoRoot 'plugins') -Directory -Filter 'flow-*'
foreach ($dir in $flowDirs) {
    $rulesDir = Join-Path $dir.FullName 'rules'
    if (-not (Test-Path $rulesDir)) { continue }
    $agentsPath = Join-Path $rulesDir 'AGENTS.md'
    if (Test-Path $agentsPath) {
        $lines = @(Get-Content -Path $agentsPath -Encoding UTF8)
        if ($lines.Count -gt 0 -and $lines[0].Trim() -eq '---') {
            Add-Failure "plugins/$($dir.Name)/rules/AGENTS.md must NOT contain YAML frontmatter"
        }
        $lineLimit = if ($dir.Name -eq 'flow-spec-check') { 10 } else { 40 }
        if ($lines.Count -gt $lineLimit) {
            Add-Failure "plugins/$($dir.Name)/rules/AGENTS.md is $($lines.Count) lines (limit <= $lineLimit)"
        }
    }
    Get-ChildItem -Path $rulesDir -Filter '*.md' -File | Where-Object { $_.Name -ne 'AGENTS.md' } | ForEach-Object {
        $raw = Get-Content -Path $_.FullName -Raw -Encoding UTF8
        $triggerVal = Get-YamlFrontmatterField -RawContent $raw -FieldName 'trigger'
        if ($triggerVal -notin @('model_decision', 'glob')) {
            Add-Failure "Topic rule plugins/$($dir.Name)/rules/$($_.Name) lacks valid YAML trigger frontmatter"
        }
        elseif ($triggerVal -eq 'model_decision') {
            $ruleDesc = Get-YamlFrontmatterField -RawContent $raw -FieldName 'description'
            if (-not $ruleDesc) {
                Add-Failure "plugins/$($dir.Name)/rules/$($_.Name) is missing description in frontmatter"
            }
            elseif ($ruleDesc.Length -gt 180) {
                Add-Failure "plugins/$($dir.Name)/rules/$($_.Name) description is $($ruleDesc.Length) chars (limit <= 180)"
            }
        }
    }
}

$requiredSpecCheckRules = @('test-quality.md', 'receiving-code-review.md', 'reliability-loop.md')
foreach ($ruleName in $requiredSpecCheckRules) {
    $rulePath = Join-Path $RepoRoot "plugins\flow-spec-check\rules\$ruleName"
    if (-not (Test-Path $rulePath)) {
        Add-Failure "Missing required topic rule plugins/flow-spec-check/rules/$ruleName"
        continue
    }
    $ruleRaw = Get-Content -Path $rulePath -Raw -Encoding UTF8
    $ruleTrigger = Get-YamlFrontmatterField -RawContent $ruleRaw -FieldName 'trigger'
    if ($ruleTrigger -ne 'model_decision') {
        Add-Failure "plugins/flow-spec-check/rules/$ruleName must declare trigger: model_decision"
    }
}
Pass-Check "Verified AGENTS.md plain-Markdown/line caps (flow-spec-check <= 10) and <= 180-char model_decision topic rules"

# 5. All 9 flow-* SKILL.md files match folder name, trigger-only description rules, and include Next Steps & Session Hygiene
$flowSkills = Get-ChildItem -Path (Join-Path $RepoRoot 'plugins') -Directory -Filter 'flow-*' | ForEach-Object {
    Join-Path $_.FullName "skills\$($_.Name)\SKILL.md"
}
foreach ($skillPath in $flowSkills) {
    $expectedName = Split-Path -Leaf (Split-Path -Parent $skillPath)
    $relSkillPath = "plugins/$expectedName/skills/$expectedName/SKILL.md"
    if (-not (Test-Path $skillPath)) {
        Add-Failure "Missing SKILL.md at $relSkillPath"
        continue
    }
    $raw = Get-Content -Path $skillPath -Raw -Encoding UTF8
    if ($raw -notmatch "(?m)^name:\s*$([regex]::Escape($expectedName))\s*$") {
        Add-Failure "SKILL.md frontmatter name mismatch in $relSkillPath"
    }
    $skillDesc = Get-YamlFrontmatterField -RawContent $raw -FieldName 'description'
    if (-not $skillDesc) {
        Add-Failure "Missing YAML description in $relSkillPath"
    }
    else {
        if ($skillDesc -cnotmatch '^Use when\b') {
            Add-Failure "$relSkillPath description must start with 'Use when' (observed: '$skillDesc')"
        }
        if ($skillDesc.Length -gt 280) {
            Add-Failure "$relSkillPath description is $($skillDesc.Length) chars (limit <= 280)"
        }
        $expectedSuffix = "(/$expectedName)"
        if (-not $skillDesc.EndsWith($expectedSuffix)) {
            Add-Failure "$relSkillPath description must end with '$expectedSuffix'"
        }
    }
    if ($raw -notmatch 'Next Steps' -or $raw -notmatch 'Session Hygiene') {
        Add-Failure "Missing Next Steps or Session Hygiene in $relSkillPath"
    }
}
Pass-Check "Verified all $($flowSkills.Count) flow-* SKILL.md names, trigger descriptions (<= 280 chars), and Next Steps / Session Hygiene blocks"

# 6. GEMINI.md and docs/PROJECT_MAP.md line caps + disk path integrity
$geminiPath = Join-Path $RepoRoot 'GEMINI.md'
$geminiLines = @(Get-Content -Path $geminiPath -Encoding UTF8).Count
if ($geminiLines -gt 120) {
    Add-Failure "GEMINI.md is $geminiLines lines (limit <= 120)"
}
else {
    Pass-Check "GEMINI.md is $geminiLines lines (<= 120)"
}

function Test-CaseExactRepoPath {
    param(
        [string]$BaseRoot,
        [string]$RelPath
    )
    $isDir = $RelPath.EndsWith('/')
    $trimmed = $RelPath.TrimEnd('/')
    if (-not $trimmed) { return $false }
    $cur = $BaseRoot
    foreach ($part in ($trimmed -split '/')) {
        if (-not (Test-Path $cur -PathType Container)) { return $false }
        $entries = @([System.IO.Directory]::GetFileSystemEntries($cur) | ForEach-Object { [System.IO.Path]::GetFileName($_) })
        if ($entries -cnotcontains $part) { return $false }
        $cur = Join-Path $cur $part
    }
    if ($isDir) { return (Test-Path $cur -PathType Container) }
    return (Test-Path $cur -PathType Leaf)
}

$mapPath = Join-Path $RepoRoot 'docs\PROJECT_MAP.md'
$mapRaw = Get-Content -Path $mapPath -Raw -Encoding UTF8
$mapLines = @(Get-Content -Path $mapPath -Encoding UTF8).Count
if ($mapLines -gt 200) {
    Add-Failure "docs/PROJECT_MAP.md is $mapLines lines (limit <= 200)"
}
$mapNoFences = [regex]::Replace($mapRaw, '```[\s\S]*?```', '')
$bt = [char]96
$pathMatches = [regex]::Matches($mapNoFences, "$bt([^$bt\r\n]+)$bt")
$rootAllowlist = @('README.md', 'GEMINI.md')
$mappedSet = New-Object 'System.Collections.Generic.HashSet[string]' ([System.StringComparer]::Ordinal)
$checkedPaths = 0
foreach ($m in $pathMatches) {
    $tok = $m.Groups[1].Value.Trim()
    $clean = ($tok -replace '#L\d+.*$', '' -replace ':\d+$', '').Replace('\', '/')
    if (-not $clean -or $clean -match '[*<>]|https?://|\.\.\.|\s') { continue }
    if ($clean.StartsWith('/') -or $clean.StartsWith('~/')) { continue }
    if (-not $clean.Contains('/') -and ($rootAllowlist -notcontains $clean)) { continue }
    if ($clean.EndsWith('/') -and ($clean -notmatch '^(plugins|docs|scripts)/')) { continue }
    $checkedPaths++
    [void]$mappedSet.Add($clean.TrimEnd('/'))
    if (-not (Test-CaseExactRepoPath -BaseRoot $RepoRoot -RelPath $clean)) {
        Add-Failure "docs/PROJECT_MAP.md references missing or case-mismatched path: $clean"
    }
}

# Smart omission check across watched structural files
$watchedFiles = New-Object System.Collections.Generic.List[string]
Get-ChildItem -Path (Join-Path $RepoRoot 'plugins') -Recurse -Filter 'SKILL.md' -File | ForEach-Object {
    $rel = $_.FullName.Substring($RepoRoot.Length + 1).Replace('\', '/')
    if ($rel -match '^plugins/[^/]+/skills/[^/]+/SKILL\.md$') { $watchedFiles.Add($rel) }
}
Get-ChildItem -Path (Join-Path $RepoRoot 'plugins') -Directory -Filter 'flow-*' | ForEach-Object {
    $rDir = Join-Path $_.FullName 'rules'
    if (Test-Path $rDir) {
        Get-ChildItem -Path $rDir -Filter '*.md' -File | ForEach-Object {
            $watchedFiles.Add($_.FullName.Substring($RepoRoot.Length + 1).Replace('\', '/'))
        }
    }
}
Get-ChildItem -Path (Join-Path $RepoRoot 'scripts') -Filter '*.ps1' -File | ForEach-Object {
    $watchedFiles.Add($_.FullName.Substring($RepoRoot.Length + 1).Replace('\', '/'))
}
$specsDir = Join-Path $RepoRoot 'docs\specs'
if (Test-Path $specsDir) {
    Get-ChildItem -Path $specsDir -Filter '*.md' -File | ForEach-Object {
        $watchedFiles.Add($_.FullName.Substring($RepoRoot.Length + 1).Replace('\', '/'))
    }
}
$unmappedCount = 0
foreach ($wf in $watchedFiles) {
    if (-not $mappedSet.Contains($wf)) {
        $unmappedCount++
        Add-Failure "Unmapped structural file missing from docs/PROJECT_MAP.md: $wf"
    }
}
Pass-Check "docs/PROJECT_MAP.md is $mapLines lines (<= 200), $checkedPaths path(s) case-exact, and $($watchedFiles.Count - $unmappedCount)/$($watchedFiles.Count) watched files mapped"

# 7. SVG XML validity for existing plugin assets and any docs/*.svg
$svgFiles = @()
$svgFiles += Get-ChildItem -Path (Join-Path $RepoRoot 'plugins') -Recurse -Filter '*.svg' -File | Where-Object { $_.Directory.Name -eq 'assets' }
$docsSvg = Get-ChildItem -Path (Join-Path $RepoRoot 'docs') -Filter '*.svg' -File -ErrorAction SilentlyContinue
if ($docsSvg) { $svgFiles += $docsSvg }
foreach ($svg in $svgFiles) {
    try {
        [void][xml](Get-Content -Path $svg.FullName -Raw -Encoding UTF8)
    }
    catch {
        Add-Failure "Invalid SVG XML in $($svg.FullName): $($_.Exception.Message)"
    }
}
Pass-Check "Validated $($svgFiles.Count) SVG XML file(s)"

# 8. Skill/rule reference integrity (REL-REQ-11) and working-tree byte budgets (REL-NFR-03)
$knownRuleFiles = New-Object 'System.Collections.Generic.HashSet[string]' ([System.StringComparer]::Ordinal)
foreach ($dir in $flowDirs) {
    $rDir = Join-Path $dir.FullName 'rules'
    if (Test-Path $rDir) {
        Get-ChildItem -Path $rDir -Filter '*.md' -File | ForEach-Object {
            [void]$knownRuleFiles.Add($_.Name)
        }
    }
}

$btChar = [char]96
$secChar = [char]0x00A7
$pathRuleRegex = "(?:^|[\s($btChar`"'\[])((?:plugins/)?(?:flow-[a-z0-9-]+/)?rules/([A-Za-z0-9_.-]+\.md))"
$bareRuleRegex = "(?i)(?:follow|load|per|see\s+rule|rule)\s+$btChar([A-Za-z0-9_.-]+\.md)$btChar|$btChar([A-Za-z0-9_.-]+\.md)$btChar\s*$secChar"
$checkedRuleRefs = 0
$missingRuleRefs = 0

foreach ($dir in $flowDirs) {
    $localRefNames = New-Object 'System.Collections.Generic.HashSet[string]' ([System.StringComparer]::Ordinal)
    $refDir = Join-Path $dir.FullName "skills\$($dir.Name)\references"
    if (Test-Path $refDir) {
        Get-ChildItem -Path $refDir -Filter '*.md' -File | ForEach-Object {
            [void]$localRefNames.Add($_.Name)
        }
    }

    $mdTargets = @()
    $sDir = Join-Path $dir.FullName 'skills'
    if (Test-Path $sDir) {
        $mdTargets += Get-ChildItem -Path $sDir -Recurse -Filter '*.md' -File
    }
    $rDir = Join-Path $dir.FullName 'rules'
    if (Test-Path $rDir) {
        $mdTargets += Get-ChildItem -Path $rDir -Filter '*.md' -File
    }

    foreach ($mdFile in $mdTargets) {
        $relFile = $mdFile.FullName.Substring($RepoRoot.Length + 1).Replace('\', '/')
        $rawMd = Get-Content -Path $mdFile.FullName -Raw -Encoding UTF8

        foreach ($m in [regex]::Matches($rawMd, $pathRuleRegex)) {
            $checkedRuleRefs++
            $rawRef = $m.Groups[1].Value
            $resolvedRel = if ($rawRef -match '^(?:plugins/)?(flow-[a-z0-9-]+)/rules/(.+)$') {
                "plugins/$($matches[1])/rules/$($matches[2])"
            }
            else {
                "plugins/$($dir.Name)/rules/$($m.Groups[2].Value)"
            }
            if (-not (Test-CaseExactRepoPath -BaseRoot $RepoRoot -RelPath $resolvedRel)) {
                $missingRuleRefs++
                Add-Failure "$($dir.Name) ($relFile) references missing rule $rawRef"
            }
        }

        foreach ($m in [regex]::Matches($rawMd, $bareRuleRegex)) {
            $checkedRuleRefs++
            $bareRef = if ($m.Groups[1].Success) { $m.Groups[1].Value } else { $m.Groups[2].Value }
            if (-not $knownRuleFiles.Contains($bareRef) -and -not $localRefNames.Contains($bareRef)) {
                $missingRuleRefs++
                Add-Failure "$($dir.Name) ($relFile) references missing rule $bareRef"
            }
        }

        # Check concrete references/*.md and docs/*.html|*.js links inside SKILL.md / rules/*.md
        $crossRefRegex = "(?:^|[\s($btChar`"'\[])(plugins/flow-[a-z0-9-]+/skills/flow-[a-z0-9-]+/references/[A-Za-z0-9_.-]+\.md|references/[A-Za-z0-9_.-]+\.md|docs/[A-Za-z0-9_.-]+\.(?:html|js))"
        foreach ($m in [regex]::Matches($rawMd, $crossRefRegex)) {
            $rawRef = $m.Groups[1].Value
            $resolvedRef = if ($rawRef -like 'references/*') {
                "plugins/$($dir.Name)/skills/$($dir.Name)/$rawRef"
            }
            else {
                $rawRef
            }
            $checkedRuleRefs++
            if (-not (Test-CaseExactRepoPath -BaseRoot $RepoRoot -RelPath $resolvedRef)) {
                $missingRuleRefs++
                Add-Failure "$($dir.Name) ($relFile) references missing path $rawRef"
            }
        }
    }
}
if ($missingRuleRefs -eq 0) {
    Pass-Check "Verified $checkedRuleRefs rule/doc reference(s) across flow-* skills and rules"
}

$skillAndRuleFiles = @()
$agentsFiles = @()
$allFlowMdFiles = @()
foreach ($dir in $flowDirs) {
    $allFlowMdFiles += Get-ChildItem -Path $dir.FullName -Recurse -Filter '*.md' -File
    $skillMd = Join-Path $dir.FullName "skills\$($dir.Name)\SKILL.md"
    if (Test-Path $skillMd) {
        $skillAndRuleFiles += Get-Item -Path $skillMd
    }
    $rDir = Join-Path $dir.FullName 'rules'
    if (Test-Path $rDir) {
        $rFiles = @(Get-ChildItem -Path $rDir -Filter '*.md' -File)
        $skillAndRuleFiles += $rFiles
        $agentsFile = Join-Path $rDir 'AGENTS.md'
        if (Test-Path $agentsFile) {
            $agentsFiles += Get-Item -Path $agentsFile
        }
    }
}
$skillRulesBytes = ($skillAndRuleFiles | Measure-Object -Property Length -Sum).Sum
if ($null -eq $skillRulesBytes) { $skillRulesBytes = 0 }
$agentsBytes = ($agentsFiles | Measure-Object -Property Length -Sum).Sum
if ($null -eq $agentsBytes) { $agentsBytes = 0 }
$totalFlowMdBytes = ($allFlowMdFiles | Measure-Object -Property Length -Sum).Sum
if ($null -eq $totalFlowMdBytes) { $totalFlowMdBytes = 0 }

if ($skillRulesBytes -gt 122500) {
    Add-Failure "Byte budget exceeded: SKILL.md + rules/*.md = $skillRulesBytes bytes (limit <= 122500)"
}
else {
    Pass-Check "Byte budget SKILL.md + rules/*.md: $skillRulesBytes / 122500 bytes"
}
if ($agentsBytes -gt 6000) {
    Add-Failure "Byte budget exceeded: flow-* AGENTS.md = $agentsBytes bytes (limit <= 6000)"
}
else {
    Pass-Check "Byte budget flow-* AGENTS.md: $agentsBytes / 6000 bytes"
}
$perFileFails = 0
foreach ($af in $agentsFiles) {
    if ($af.Length -gt 2100) {
        $perFileFails++
        Add-Failure "Per-file byte cap exceeded: $($af.FullName) = $($af.Length) bytes (limit <= 2100)"
    }
}
foreach ($sf in ($skillAndRuleFiles | Where-Object { $_.Name -eq 'SKILL.md' })) {
    if ($sf.Length -gt 12500) {
        $perFileFails++
        Add-Failure "Per-file byte cap exceeded: $($sf.FullName) = $($sf.Length) bytes (limit <= 12500)"
    }
}
$refFiles = @()
foreach ($dir in $flowDirs) {
    $refDir = Join-Path $dir.FullName "skills\$($dir.Name)\references"
    if (Test-Path $refDir) {
        $refFiles += Get-ChildItem -Path $refDir -Filter '*.md' -File
    }
}
foreach ($rf in $refFiles) {
    if ($rf.Length -gt 12000) {
        $perFileFails++
        Add-Failure "Per-file byte cap exceeded: $($rf.FullName) = $($rf.Length) bytes (limit <= 12000)"
    }
}
if ($perFileFails -eq 0) {
    Pass-Check "Per-file byte caps passed (AGENTS <= 2100, SKILL <= 12500, references <= 12000 across $($refFiles.Count) refs)"
}
Pass-Check "Total flow-* markdown: $totalFlowMdBytes bytes (visibility)"

# 9. Optional global plugin mirror parity check
if ($CheckGlobalParity) {
    $globalDir = Join-Path $env:USERPROFILE '.gemini\config\plugins'
    $repoPluginDirs = Get-ChildItem -Path (Join-Path $RepoRoot 'plugins') -Directory
    $repoPluginNames = New-Object 'System.Collections.Generic.HashSet[string]' ([System.StringComparer]::Ordinal)
    $parityFails = 0
    foreach ($pDir in $repoPluginDirs) {
        [void]$repoPluginNames.Add($pDir.Name)
        $gDir = Join-Path $globalDir $pDir.Name
        if (-not (Test-Path $gDir)) {
            $parityFails++
            Add-Failure "Global plugin missing: $gDir"
            continue
        }
        $srcFiles = Get-ChildItem -Path $pDir.FullName -Recurse -File | Sort-Object FullName
        $dstFiles = Get-ChildItem -Path $gDir -Recurse -File | Sort-Object FullName
        $srcRel = @($srcFiles | ForEach-Object { $_.FullName.Substring($pDir.FullName.Length + 1) })
        $dstRel = @($dstFiles | ForEach-Object { $_.FullName.Substring($gDir.Length + 1) })
        $diff = Compare-Object -ReferenceObject $srcRel -DifferenceObject $dstRel
        if ($diff) {
            $parityFails++
            Add-Failure "File list mismatch between repo and global for $($pDir.Name)"
            continue
        }
        foreach ($rel in $srcRel) {
            $h1 = (Get-FileHash -Path (Join-Path $pDir.FullName $rel) -Algorithm SHA256).Hash
            $h2 = (Get-FileHash -Path (Join-Path $gDir $rel) -Algorithm SHA256).Hash
            if ($h1 -ne $h2) {
                $parityFails++
                Add-Failure "SHA-256 mismatch in $($pDir.Name)/$rel"
            }
        }
    }
    if (Test-Path $globalDir) {
        foreach ($gEntry in (Get-ChildItem -Path $globalDir -Directory)) {
            if ($gEntry.Name -match '\.(bak|staging)\.\d+$') {
                $parityFails++
                Add-Failure "Orphaned sync dir inside global plugins root: $($gEntry.Name)"
                continue
            }
            if (-not $repoPluginNames.Contains($gEntry.Name)) {
                $gManifest = Join-Path $gEntry.FullName 'plugin.json'
                if (Test-Path $gManifest) {
                    try {
                        $gJson = Get-Content -Path $gManifest -Raw -Encoding UTF8 | ConvertFrom-Json
                        if ($gJson.name -and $repoPluginNames.Contains([string]$gJson.name)) {
                            $parityFails++
                            Add-Failure "Duplicate global plugin name '$($gJson.name)' in folder $($gEntry.Name)"
                        }
                    }
                    catch {
                        Write-Warning "Could not parse global manifest $($gManifest): $($_.Exception.Message)"
                    }
                }
            }
        }
    }
    if ($parityFails -eq 0) {
        Pass-Check "Global mirror parity verified across $($repoPluginDirs.Count) plugins"
    }
}

if ($failures.Count -gt 0) {
    Write-Host "`nSuite validation FAILED with $($failures.Count) issue(s)." -ForegroundColor Red
    exit 1
}

Write-Host "`nSuite validation PASSED (0 issues)." -ForegroundColor Cyan
exit 0
