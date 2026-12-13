param([switch]$Groq,[switch]$Build)
$ErrorActionPreference='Stop'
$root=Split-Path (Split-Path $PSScriptRoot -Parent) -Parent
Push-Location $root
try {
  node scripts/phase7/init-env.mjs
  if($LASTEXITCODE -ne 0){throw 'Environment setup failed'}
  if($Groq){
    if(!$env:GROQ_API_KEY){$secret=Read-Host 'Enter Groq API key' -AsSecureString; $env:GROQ_API_KEY=[System.Net.NetworkCredential]::new('', $secret).Password; Remove-Variable secret}
    $env:PC7_AI_PROVIDER='groq'
  } else {$env:PC7_AI_PROVIDER='extractive'}
  $args7=@('--env-file','.env.phase7','-f','deploy/phase7/compose.yml')
  docker compose @args7 config --quiet
  if($LASTEXITCODE -ne 0){throw 'Compose configuration failed'}
  if($Build){docker compose @args7 --parallel 1 build; if($LASTEXITCODE -ne 0){throw 'Build failed'}}
  docker compose @args7 up -d --no-build --wait --wait-timeout 180
  if($LASTEXITCODE -ne 0){throw 'Startup failed; inspect docker compose logs'}
  docker compose @args7 ps -a
} finally {Pop-Location}
