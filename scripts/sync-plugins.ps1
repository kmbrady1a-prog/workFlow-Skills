<#
.SYNOPSIS
    Synchronizes the 9 custom /flow-* Antigravity plugins between the workFlow-Skills
    Git repository and the global Antigravity plugins directory (~/.gemini/config/plugins/).

.PARAMETER Direction
    'PushToGlobal' (default): Copies the 9 flow-* plugins from workFlow-Skills/plugins/ to ~/.gemini/config/plugins/
    'PullFromGlobal': Copies the 9 flow-* plugins from ~/.gemini/config/plugins/ back into workFlow-Skills/plugins/

.PARAMETER Uninstall
    When set (with PushToGlobal default), moves the installed 9 flow-* plugin folders out of
    ~/.gemini/config/plugins/ into a timestamped backup directory and prints a 1-line restore command.
    Supports -WhatIf for dry-run preview. Never deletes or modifies user workspace/project files.

.PARAMETER RemoveLegacyUnprefixed
    When set during PushToGlobal, removes legacy unprefixed 'discuss-design' and 'refactor-audit'
    directories from ~/.gemini/config/plugins/ so duplicate skills do not appear in the slash menu.

.PARAMETER RemoveLegacyMyPrefixed
    When set during PushToGlobal, removes superseded 'my-*' plugin directories from
    ~/.gemini/config/plugins/ so duplicate slash commands and duplicate global rules do not load.

.PARAMETER RemoveLegacyFlowPlugins
    When set during PushToGlobal (after verifying workflow-skills/plugin.json exists on disk),
    moves the explicit 9 legacy flow-* plugin directories into a timestamped backup directory
    and prints a restore command instead of deleting them.
#>
[CmdletBinding(SupportsShouldProcess = $true)]
param(
    [ValidateSet('PushToGlobal', 'PullFromGlobal')]
    [string]$Direction = 'PushToGlobal',

    [switch]$Uninstall,

    [switch]$RemoveLegacyUnprefixed,

    [switch]$RemoveLegacyMyPrefixed,

    [switch]$RemoveLegacyFlowPlugins
)

$ErrorActionPreference = 'Stop'

if ($RemoveLegacyFlowPlugins -and ($Direction -ne 'PushToGlobal')) {
    throw '-RemoveLegacyFlowPlugins can only be used with -Direction PushToGlobal.'
}

if ($Uninstall -and ($Direction -ne 'PushToGlobal')) {
    throw '-Uninstall can only be used with -Direction PushToGlobal.'
}

$FlowPluginAllowlist = @(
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

$AlwaysOnRulePlugins = @(
    'flow-project-map',
    'flow-research-resolve',
    'flow-spec-check',
    'flow-refactor-audit'
)

$LegacyFlowAllowlist = $FlowPluginAllowlist

$RepoRoot = Split-Path -Parent $PSScriptRoot
$RepoPluginsDir = Join-Path $RepoRoot 'plugins'
$GlobalPluginsDir = Join-Path $env:USERPROFILE '.gemini\config\plugins'

function Sync-PluginDirectory {
    param(
        [string]$SourcePath,
        [string]$TargetPath,
        [string]$Label,
        [ConsoleColor]$Color
    )

    if (-not $PSCmdlet.ShouldProcess($TargetPath, $Label)) {
        return
    }

    # Keep staging/backup directories OUTSIDE the watched plugins root so Antigravity never loads them
    $targetParent = Split-Path -Parent $TargetPath
    $parentOfParent = Split-Path -Parent $targetParent
    $targetName = Split-Path -Leaf $TargetPath
    $syncTmpRoot = Join-Path $parentOfParent '.plugins-sync-tmp'
    if (-not (Test-Path $syncTmpRoot)) {
        New-Item -ItemType Directory -Path $syncTmpRoot -Force | Out-Null
    }

    # Best-effort sweep of prior unlocked backup folders
    Get-ChildItem -Path $syncTmpRoot -Directory -ErrorAction SilentlyContinue | Where-Object { $_.Name -like '*.bak.*' } | ForEach-Object {
        try {
            Remove-Item -Path $_.FullName -Recurse -Force -ErrorAction Stop
        }
        catch {
            Write-Warning "Deferred cleanup of locked backup $($_.Name): $($_.Exception.Message)"
        }
    }

    $stagePath = Join-Path $syncTmpRoot "$targetName.staging.$PID"
    $backupPath = Join-Path $syncTmpRoot "$targetName.bak.$PID"
    $movedOldToBackup = $false

    if (Test-Path $stagePath) { Remove-Item -Path $stagePath -Recurse -Force }
    if (Test-Path $backupPath) { Remove-Item -Path $backupPath -Recurse -Force }

    try {
        Copy-Item -Path $SourcePath -Destination $stagePath -Recurse -Force
        if (Test-Path $TargetPath) {
            Move-Item -Path $TargetPath -Destination $backupPath -Force
            $movedOldToBackup = $true
        }
        Move-Item -Path $stagePath -Destination $TargetPath -Force
        if ($movedOldToBackup -and (Test-Path $backupPath)) {
            try {
                Remove-Item -Path $backupPath -Recurse -Force -ErrorAction Stop
            }
            catch {
                Write-Warning "[$Label] Synced $targetName, but locked backup retained at $backupPath (will retry cleanup on next sync): $($_.Exception.Message)"
            }
        }
        Write-Host "[$Label] Synced $SourcePath -> $TargetPath" -ForegroundColor $Color
    }
    catch {
        if ($movedOldToBackup -and (-not (Test-Path $TargetPath)) -and (Test-Path $backupPath)) {
            try {
                Move-Item -Path $backupPath -Destination $TargetPath -Force
            }
            catch {
                Write-Warning "Failed to restore backup $backupPath to $($TargetPath): $($_.Exception.Message)"
            }
        }
        if (Test-Path $stagePath) {
            try {
                Remove-Item -Path $stagePath -Recurse -Force
            }
            catch {
                Write-Warning "Failed to remove staging dir $($stagePath): $($_.Exception.Message)"
            }
        }
        throw
    }
}

if (-not (Test-Path $GlobalPluginsDir)) {
    if ($PSCmdlet.ShouldProcess($GlobalPluginsDir, 'Create global plugins directory')) {
        New-Item -ItemType Directory -Path $GlobalPluginsDir -Force | Out-Null
    }
}

if ($Direction -eq 'PushToGlobal' -and $Uninstall) {
    $backupRoot = Join-Path (Split-Path -Parent $GlobalPluginsDir) ".plugins-uninstall-backup-$(Get-Date -Format 'yyyyMMdd-HHmmss')"
    $movedCount = 0
    $previewCount = 0

    foreach ($pluginName in $FlowPluginAllowlist) {
        $installedPath = Join-Path $GlobalPluginsDir $pluginName
        if (-not (Test-Path $installedPath -PathType Container)) {
            continue
        }
        if ($PSCmdlet.ShouldProcess($installedPath, "Uninstall flow plugin to backup '$backupRoot'")) {
            if (-not (Test-Path $backupRoot)) {
                New-Item -ItemType Directory -Path $backupRoot -Force | Out-Null
            }
            $destPath = Join-Path $backupRoot $pluginName
            try {
                Move-Item -Path $installedPath -Destination $destPath -Force -ErrorAction Stop
                $movedCount++
                Write-Host "[Uninstall] Moved $pluginName -> $destPath" -ForegroundColor Yellow
            }
            catch {
                throw "Windows file lock or permission error prevented moving '$installedPath' to '$destPath'. Close Antigravity/editors holding files open and retry: $($_.Exception.Message)"
            }
        }
        else {
            $previewCount++
        }
    }

    if ($WhatIfPreference) {
        Write-Host "[WhatIf] Uninstall preview complete: $previewCount of $($FlowPluginAllowlist.Count) /flow-* plugin folder(s) would be moved to '$backupRoot'. Zero workspace or project files are touched." -ForegroundColor Cyan
    }
    elseif ($movedCount -gt 0) {
        Write-Host "[Uninstall] Moved $movedCount /flow-* plugin folder(s) to backup '$backupRoot'. Zero workspace or project files were modified." -ForegroundColor Green
        Write-Host "[Restore] To restore backed-up /flow-* plugins, run:" -ForegroundColor Cyan
        Write-Host "  Get-ChildItem -Path '$backupRoot' -Directory | ForEach-Object { Move-Item -Path `$_.FullName -Destination (Join-Path '$GlobalPluginsDir' `$_.Name) -Force }" -ForegroundColor Cyan
    }
    else {
        Write-Host "[Uninstall] No installed /flow-* plugin folders found in '$GlobalPluginsDir'. Zero workspace or project files were modified." -ForegroundColor Green
    }
}
elseif ($Direction -eq 'PushToGlobal') {
    $pluginDirs = Get-ChildItem -Path $RepoPluginsDir -Directory | Where-Object {
        ($_.Name -notmatch '\.(bak|staging)\.') -and ($FlowPluginAllowlist -contains $_.Name)
    }
    foreach ($dir in $pluginDirs) {
        $targetPath = Join-Path $GlobalPluginsDir $dir.Name
        Sync-PluginDirectory -SourcePath $dir.FullName -TargetPath $targetPath -Label 'PushToGlobal' -Color Green
    }

    Write-Host "[Disclosure] Synced $($pluginDirs.Count) /flow-* plugin(s) to '$GlobalPluginsDir'." -ForegroundColor Cyan
    Write-Host "[Disclosure] Always-on rules (rules/AGENTS.md) ship in 4 plugins: $($AlwaysOnRulePlugins -join ', '). The other 5 /flow-* plugins ship zero always-on rules." -ForegroundColor Cyan
    Write-Host "[Disclosure] Zero user workspace files, team rules, or app code were modified. To undo: powershell -ExecutionPolicy Bypass -File .\scripts\sync-plugins.ps1 -Uninstall" -ForegroundColor Cyan

    if ($RemoveLegacyUnprefixed) {
        foreach ($legacy in @('discuss-design', 'refactor-audit')) {
            $legacyPath = Join-Path $GlobalPluginsDir $legacy
            if ((Test-Path $legacyPath) -and $PSCmdlet.ShouldProcess($legacyPath, 'Remove legacy unprefixed plugin folder')) {
                Remove-Item -Path $legacyPath -Recurse -Force
                Write-Host "[Cleanup] Removed legacy unprefixed plugin folder: $legacyPath" -ForegroundColor Yellow
            }
        }
    }

    if ($RemoveLegacyMyPrefixed) {
        $legacyMyDirs = Get-ChildItem -Path $GlobalPluginsDir -Directory -Filter 'my-*'
        foreach ($legacyDir in $legacyMyDirs) {
            if ($PSCmdlet.ShouldProcess($legacyDir.FullName, 'Remove superseded my-* plugin folder')) {
                Remove-Item -Path $legacyDir.FullName -Recurse -Force
                Write-Host "[Cleanup] Removed superseded my-* plugin folder: $($legacyDir.FullName)" -ForegroundColor Yellow
            }
        }
    }

    if ($RemoveLegacyFlowPlugins) {
        $unifiedManifest = Join-Path $GlobalPluginsDir 'workflow-skills\plugin.json'
        if (-not (Test-Path $unifiedManifest -PathType Leaf)) {
            if ($WhatIfPreference) {
                Write-Host "[WhatIf] Note: live execution requires verified unified manifest at '$unifiedManifest' before moving legacy flow-* folders." -ForegroundColor Yellow
            }
            else {
                throw "Refusing -RemoveLegacyFlowPlugins: verified unified plugin manifest not found at '$unifiedManifest'."
            }
        }

        $backupRoot = Join-Path (Split-Path -Parent $GlobalPluginsDir) ".plugins-legacy-backup-$(Get-Date -Format 'yyyyMMdd-HHmmss')"
        $movedCount = 0
        $previewCount = 0
        foreach ($legacyName in $LegacyFlowAllowlist) {
            $legacyPath = Join-Path $GlobalPluginsDir $legacyName
            if (-not (Test-Path $legacyPath -PathType Container)) {
                continue
            }
            if ($PSCmdlet.ShouldProcess($legacyPath, "Move legacy plugin folder to backup '$backupRoot'")) {
                if (-not (Test-Path $backupRoot)) {
                    New-Item -ItemType Directory -Path $backupRoot -Force | Out-Null
                }
                $destPath = Join-Path $backupRoot $legacyName
                try {
                    Move-Item -Path $legacyPath -Destination $destPath -Force -ErrorAction Stop
                    $movedCount++
                    Write-Host "[Backup] Moved legacy plugin $legacyName -> $destPath" -ForegroundColor Yellow
                }
                catch {
                    throw "Windows file lock or permission error prevented moving '$legacyPath' to '$destPath'. Close Antigravity/editors holding files open and retry: $($_.Exception.Message)"
                }
            }
            else {
                $previewCount++
            }
        }

        if ($movedCount -gt 0 -or $previewCount -gt 0) {
            Write-Host "[Restore] To restore backed-up legacy flow-* plugins, run:" -ForegroundColor Cyan
            Write-Host "  Get-ChildItem -Path '$backupRoot' -Directory | ForEach-Object { Move-Item -Path `$_.FullName -Destination (Join-Path '$GlobalPluginsDir' `$_.Name) -Force }" -ForegroundColor Cyan
        }
    }
}
else {
    $repoPluginNames = @(Get-ChildItem -Path $RepoPluginsDir -Directory | Where-Object { $_.Name -notmatch '\.(bak|staging)\.' } | Select-Object -ExpandProperty Name)
    $globalDirs = Get-ChildItem -Path $GlobalPluginsDir -Directory | Where-Object {
        ($_.Name -notmatch '\.(bak|staging)\.') -and ($repoPluginNames -contains $_.Name)
    }
    foreach ($dir in $globalDirs) {
        $targetPath = Join-Path $RepoPluginsDir $dir.Name
        Sync-PluginDirectory -SourcePath $dir.FullName -TargetPath $targetPath -Label 'PullFromGlobal' -Color Cyan
    }
}
