# design-taste installer for Windows (copy-only; symlinks need elevated rights).
# Usage: powershell -ExecutionPolicy Bypass -File install.ps1 [-Project <dir>] [-DryRun] [-Uninstall]
param([string]$Project = "", [switch]$DryRun, [switch]$Uninstall)
$ErrorActionPreference = "Stop"
$name = "design-taste"
$here = Split-Path -Parent $MyInvocation.MyCommand.Path
$src = Join-Path $here "skills\$name"
if (-not (Test-Path (Join-Path $src "SKILL.md"))) { $src = Join-Path $here $name }
if (-not (Test-Path (Join-Path $src "SKILL.md"))) { throw "Cannot find $name\SKILL.md next to this script." }
$base = if ($Project) { (Resolve-Path $Project).Path } else { $env:USERPROFILE }
$targets = @(
  (Join-Path $base ".agents\skills\$name"),   # Codex, Gemini CLI, OpenCode
  (Join-Path $base ".claude\skills\$name")    # Claude Code
)
if (-not $Project -and (Test-Path (Join-Path $env:USERPROFILE ".hermes"))) { $targets += (Join-Path $env:USERPROFILE ".hermes\skills\$name") }
foreach ($t in $targets) {
  if ($Uninstall) { if (Test-Path $t) { Write-Host "remove $t"; if (-not $DryRun) { Remove-Item -Recurse -Force $t } }; continue }
  # Backups go beside the skills folder: inside it, a harness would load them as a second design-taste.
  # The .bak-* matches are backups that versions up to 2.17.2 left inside it.
  $root = Join-Path (Split-Path (Split-Path $t)) "$name-backups"
  $old = @(Get-Item -Path $t, "$t.bak-*" -ErrorAction SilentlyContinue)
  foreach ($o in $old) {
    $b = Join-Path $root (Get-Date -Format yyyyMMddHHmmss); $n = 1
    $stem = $b; while (Test-Path $b) { $b = "${stem}_$n"; $n++ }
    Write-Host "backup $($o.FullName) -> $b"
    if (-not $DryRun) { New-Item -ItemType Directory -Force -Path $root | Out-Null; Move-Item $o.FullName $b }
  }
  Write-Host "install $t"
  if (-not $DryRun) { New-Item -ItemType Directory -Force -Path (Split-Path $t) | Out-Null; Copy-Item -Recurse $src $t }
}
Write-Host "Done. Restart your agent CLI. Paperclip: import the GitHub repo from its Skills page (see INSTALL.md)."
