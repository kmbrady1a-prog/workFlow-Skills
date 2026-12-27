<#
.SYNOPSIS
    Assembles the unified WorkFlow Skills Marketplace plugin bundle into a clean
    temporary staging directory, validates it via scripts/validate-suite.ps1
    (and optionally agy plugin validate --strict), and mirrors it idempotently
    into -OutputPath while preserving .git/ and pruning stale files.
#>
[CmdletBinding()]
param(
    [string]$OutputPath,
    [switch]$StageOnly,
    [switch]$SkipAgyValidate,
    [string]$SourceRoot,
    [switch]$KeepStageDir
)

$ErrorActionPreference = 'Stop'

if (-not $StageOnly -and [string]::IsNullOrWhiteSpace($OutputPath)) {
    throw 'Provide -OutputPath <dir> or pass -StageOnly.'
}

$RepoRoot = if ([string]::IsNullOrWhiteSpace($SourceRoot)) {
    Split-Path -Parent $PSScriptRoot
}
else {
    (Resolve-Path $SourceRoot).Path
}

$Utf8NoBom = New-Object System.Text.UTF8Encoding($false)

function Write-Utf8NoBom {
    param(
        [string]$Path,
        [string]$Content
    )
    $parent = Split-Path -Parent $Path
    if ($parent -and -not (Test-Path $parent)) {
        New-Item -ItemType Directory -Path $parent -Force | Out-Null
    }
    [System.IO.File]::WriteAllText($Path, $Content, $Utf8NoBom)
}

function Copy-TextUtf8NoBom {
    param(
        [string]$SourceFile,
        [string]$DestFile
    )
    $raw = [System.IO.File]::ReadAllText($SourceFile, [System.Text.Encoding]::UTF8)
    # Strip any leading UTF-8 BOM if present
    if ($raw.Length -gt 0 -and $raw[0] -eq [char]0xFEFF) {
        $raw = $raw.Substring(1)
    }
    Write-Utf8NoBom -Path $DestFile -Content $raw
}

function Rewrite-BundleMarkdown {
    param(
        [string]$Content,
        [string]$RelPathFromStage
    )
    $normalizedRel = $RelPathFromStage.Replace('\', '/')
    $segments = $normalizedRel -split '/'
    $depth = [Math]::Max(0, $segments.Count - 1)
    $toRoot = '../' * $depth

    $text = $Content
    # Cross-plugin references -> intra-plugin relative paths from current file's directory
    $text = [regex]::Replace($text, 'plugins/flow-[a-z0-9-]+/rules/([A-Za-z0-9_.-]+\.md)', "${toRoot}rules/`$1")
    $text = [regex]::Replace($text, 'plugins/flow-[a-z0-9-]+/skills/(flow-[a-z0-9-]+/[A-Za-z0-9_./-]+\.md)', "${toRoot}skills/`$1")
    $text = [regex]::Replace($text, '(?:\.\./)+flow-[a-z0-9-]+/rules/([A-Za-z0-9_.-]+\.md)', "${toRoot}rules/`$1")
    $text = [regex]::Replace($text, '(?:\.\./)+flow-[a-z0-9-]+/skills/(flow-[a-z0-9-]+/[A-Za-z0-9_./-]+\.md)', "${toRoot}skills/`$1")
    $text = [regex]::Replace($text, '(?<![A-Za-z0-9_./-])flow-[a-z0-9-]+/rules/([A-Za-z0-9_.-]+\.md)', "${toRoot}rules/`$1")
    $text = [regex]::Replace($text, '(?<![A-Za-z0-9_./-])flow-[a-z0-9-]+/skills/(flow-[a-z0-9-]+/[A-Za-z0-9_./-]+\.md)', "${toRoot}skills/`$1")

    # Privacy sanitization for Install Check URL
    $text = [regex]::Replace($text, 'https://kmbrady1a-prog\.github\.io/workFlow-Skills/install\.html', 'https://github.com/jigcrafted/workflow-skills#readme', [System.Text.RegularExpressions.RegexOptions]::IgnoreCase)

    # Portability sanitization for repo-specific example reference in mechanical-checks.md (MKT-NFR-02)
    if ($normalizedRel -eq 'skills/flow-project-map/references/mechanical-checks.md') {
        $text = $text.Replace(
            'Reuse the pattern in `scripts/validate-suite.ps1` (Section `# 6`) rather than duplicating a separate generic PowerShell script.',
            'Reuse a repo-local validation script (line cap, non-fenced path grammar, case-exact disk check) rather than duplicating a separate generic PowerShell script.'
        )
    }

    return $text
}

$FlowSkills = @(
    'flow-discuss-design',
    'flow-spec-check',
    'flow-research-resolve',
    'flow-refactor-audit',
    'flow-security-audit',
    'flow-project-map',
    'flow-debug',
    'flow-qa',
    'flow-plan'
)

$AgentsOrder = @(
    'flow-project-map',
    'flow-refactor-audit',
    'flow-research-resolve',
    'flow-spec-check'
)

$stageId = "$PID-$([guid]::NewGuid().ToString('N').Substring(0, 8))"
$stageDir = Join-Path ([System.IO.Path]::GetTempPath()) "workflow-skills-stage-$stageId"
New-Item -ItemType Directory -Path $stageDir -Force | Out-Null

try {
    # 1. Copy static marketplace root assets
    $marketplaceDir = Join-Path $RepoRoot 'marketplace'
    $rootAssets = @('plugin.json', 'README.md', 'LICENSE', 'assets\logo.svg')
    foreach ($relAsset in $rootAssets) {
        $srcAsset = Join-Path $marketplaceDir $relAsset
        if (-not (Test-Path $srcAsset -PathType Leaf)) {
            throw "Required marketplace asset missing: $srcAsset"
        }
        $dstAsset = Join-Path $stageDir $relAsset
        Copy-TextUtf8NoBom -SourceFile $srcAsset -DestFile $dstAsset
    }
    $binaryAssets = @('assets\flow-suite-cycle.png')
    foreach ($relAsset in $binaryAssets) {
        $srcAsset = Join-Path $marketplaceDir $relAsset
        if (-not (Test-Path $srcAsset -PathType Leaf)) {
            throw "Required marketplace binary asset missing: $srcAsset"
        }
        $dstAsset = Join-Path $stageDir $relAsset
        $dstParent = Split-Path -Parent $dstAsset
        if ($dstParent -and -not (Test-Path $dstParent)) {
            New-Item -ItemType Directory -Path $dstParent -Force | Out-Null
        }
        Copy-Item -Path $srcAsset -Destination $dstAsset -Force
    }

    # 2. Assemble the 9 flow-* skills and 7 topic rules (explicit allowlist; zero upstream plugins)
    $stageRulesDir = Join-Path $stageDir 'rules'
    $stageSkillsDir = Join-Path $stageDir 'skills'
    New-Item -ItemType Directory -Path $stageRulesDir -Force | Out-Null
    New-Item -ItemType Directory -Path $stageSkillsDir -Force | Out-Null

    foreach ($skill in $FlowSkills) {
        $srcSkillRoot = Join-Path $RepoRoot "plugins\$skill\skills\$skill"
        if (-not (Test-Path (Join-Path $srcSkillRoot 'SKILL.md') -PathType Leaf)) {
            throw "Missing SKILL.md for allowlisted skill '$skill' at $srcSkillRoot"
        }
        $dstSkillRoot = Join-Path $stageSkillsDir $skill
        New-Item -ItemType Directory -Path $dstSkillRoot -Force | Out-Null

        Get-ChildItem -Path $srcSkillRoot -Recurse -File | ForEach-Object {
            $relInside = $_.FullName.Substring($srcSkillRoot.Length + 1)
            $dstFile = Join-Path $dstSkillRoot $relInside
            if ($_.Extension -eq '.md') {
                Copy-TextUtf8NoBom -SourceFile $_.FullName -DestFile $dstFile
            }
            else {
                $dstParent = Split-Path -Parent $dstFile
                if (-not (Test-Path $dstParent)) {
                    New-Item -ItemType Directory -Path $dstParent -Force | Out-Null
                }
                Copy-Item -Path $_.FullName -Destination $dstFile -Force
            }
        }

        $srcRulesDir = Join-Path $RepoRoot "plugins\$skill\rules"
        if (Test-Path $srcRulesDir -PathType Container) {
            Get-ChildItem -Path $srcRulesDir -Filter '*.md' -File | Where-Object { $_.Name -ne 'AGENTS.md' } | ForEach-Object {
                $dstRule = Join-Path $stageRulesDir $_.Name
                if (Test-Path $dstRule) {
                    throw "Duplicate topic rule filename '$($_.Name)' from plugin '$skill'"
                }
                Copy-TextUtf8NoBom -SourceFile $_.FullName -DestFile $dstRule
            }
        }
    }

    # 3. Merge the 4 always-on AGENTS.md files in fixed order
    $agentsParts = New-Object System.Collections.Generic.List[string]
    foreach ($agentPlugin in $AgentsOrder) {
        $srcAgents = Join-Path $RepoRoot "plugins\$agentPlugin\rules\AGENTS.md"
        if (-not (Test-Path $srcAgents -PathType Leaf)) {
            throw "Missing always-on AGENTS.md for '$agentPlugin' at $srcAgents"
        }
        $rawPart = [System.IO.File]::ReadAllText($srcAgents, [System.Text.Encoding]::UTF8)
        if ($rawPart.Length -gt 0 -and $rawPart[0] -eq [char]0xFEFF) {
            $rawPart = $rawPart.Substring(1)
        }
        $agentsParts.Add($rawPart.Trim())
    }
    $mergedAgents = ($agentsParts -join "`n`n") + "`n"
    Write-Utf8NoBom -Path (Join-Path $stageRulesDir 'AGENTS.md') -Content $mergedAgents

    # 4. Rewrite intra-plugin relative links and sanitize URLs/portability across all staged markdown under rules/ and skills/
    $mdFiles = @()
    $mdFiles += Get-ChildItem -Path $stageRulesDir -Recurse -Filter '*.md' -File
    $mdFiles += Get-ChildItem -Path $stageSkillsDir -Recurse -Filter '*.md' -File
    foreach ($md in $mdFiles) {
        $relFromStage = $md.FullName.Substring($stageDir.Length + 1)
        $orig = [System.IO.File]::ReadAllText($md.FullName, [System.Text.Encoding]::UTF8)
        $updated = Rewrite-BundleMarkdown -Content $orig -RelPathFromStage $relFromStage
        Write-Utf8NoBom -Path $md.FullName -Content $updated
    }

    # 5. Delegate validation to scripts/validate-suite.ps1 -MarketplaceBundlePath (Single Front Door)
    $validatorScript = Join-Path $RepoRoot 'scripts\validate-suite.ps1'
    if (-not (Test-Path $validatorScript -PathType Leaf)) {
        throw "Validator script not found: $validatorScript"
    }
    Write-Host "[Export] Validating staged bundle at $stageDir ..." -ForegroundColor Cyan
    & powershell -NoProfile -ExecutionPolicy Bypass -File $validatorScript -MarketplaceBundlePath $stageDir
    if ($LASTEXITCODE -ne 0) {
        throw "Suite marketplace bundle validation failed with exit code $LASTEXITCODE."
    }

    # 6. Strict agy CLI validation unless explicitly skipped for offline unit tests
    if (-not $SkipAgyValidate) {
        $agyCmd = Get-Command agy -ErrorAction SilentlyContinue
        $agyExe = if ($agyCmd) {
            $agyCmd.Source
        }
        else {
            $candidate = Join-Path $env:LOCALAPPDATA 'agy\bin\agy.exe'
            if (Test-Path $candidate -PathType Leaf) { $candidate } else { $null }
        }
        if (-not $agyExe) {
            throw "agy CLI not found on PATH or at '$env:LOCALAPPDATA\agy\bin\agy.exe'. Install per https://antigravity.google/docs/plugins or run with -SkipAgyValidate for offline tests only."
        }
        Write-Host "[Export] Running agy plugin validate --strict ..." -ForegroundColor Cyan
        & $agyExe plugin validate --strict $stageDir
        if ($LASTEXITCODE -ne 0) {
            throw "agy plugin validate --strict failed with exit code $LASTEXITCODE."
        }
    }

    # 7. Mirror idempotently to -OutputPath (preserving .git/ and pruning stale files)
    if (-not $StageOnly) {
        if (-not (Test-Path $OutputPath)) {
            New-Item -ItemType Directory -Path $OutputPath -Force | Out-Null
        }
        $resolvedOutput = (Resolve-Path $OutputPath).Path

        Get-ChildItem -Path $resolvedOutput -Force | Where-Object { $_.Name -ne '.git' } | ForEach-Object {
            Remove-Item -Path $_.FullName -Recurse -Force
        }
        Get-ChildItem -Path $stageDir -Force | ForEach-Object {
            Copy-Item -Path $_.FullName -Destination (Join-Path $resolvedOutput $_.Name) -Recurse -Force
        }
        Write-Host "[Export] Mirrored validated bundle to $resolvedOutput" -ForegroundColor Green
    }
    else {
        Write-Host "[Export] Stage-only validation succeeded: $stageDir" -ForegroundColor Green
    }
}
finally {
    if (-not $KeepStageDir -and (Test-Path $stageDir)) {
        Remove-Item -Path $stageDir -Recurse -Force -ErrorAction SilentlyContinue
    }
}
