<#
.SYNOPSIS
    Read-only suite validator verifying workFlow-Skills manifests, rule hygiene,
    line caps, PROJECT_MAP.md path integrity, SVG XML, and optional global mirror parity.

.PARAMETER CheckGlobalParity
    When set, verifies file-set and SHA-256 parity between repo plugins/* and
    $env:USERPROFILE\.gemini\config\plugins\*.
#>
[CmdletBinding()]
param(
    [switch]$CheckGlobalParity,
    [string]$RootPath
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
