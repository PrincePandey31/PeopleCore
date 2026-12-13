$ErrorActionPreference='Stop'
$root=Split-Path (Split-Path $PSScriptRoot -Parent) -Parent
Push-Location $root
try {
  npm audit --audit-level=high
  $a=$LASTEXITCODE
  npm audit --omit=dev --audit-level=high
  $b=$LASTEXITCODE
  if($a -ne 0 -or $b -ne 0){throw 'Release blocked by dependency audit. Do not force major upgrades.'}
  Write-Host 'High/critical npm audit gate passed.' -ForegroundColor Green
} finally {Pop-Location}
