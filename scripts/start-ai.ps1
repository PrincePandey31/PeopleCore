param([ValidateSet('extractive','local','groq')][string]$Provider='extractive',[string]$Model='',[string]$ModelUrl='http://127.0.0.1:11434/v1')
$ErrorActionPreference='Stop'
$root=Split-Path $PSScriptRoot -Parent
$line=Get-Content "$root/apps/backend/.env" -Encoding UTF8 | Where-Object {$_ -match '^PEOPLECORE_AI_TOKEN='} | Select-Object -Last 1
if(!$line){throw 'Install Phase 6 before starting AI.'}
$env:PEOPLECORE_AI_TOKEN=($line -replace '^PEOPLECORE_AI_TOKEN=','').Trim().Trim('"').Trim("'")
$env:PEOPLECORE_AI_PROVIDER=$Provider
if (!$Model) { if ($Provider -eq 'groq') {$Model='openai/gpt-oss-20b'} else {$Model='qwen2.5:1.5b'} }
if ($Provider -eq 'groq' -and [string]::IsNullOrWhiteSpace($env:GROQ_API_KEY)) { throw 'Set GROQ_API_KEY in this terminal first.' }
$env:PEOPLECORE_MODEL=$Model
$env:PEOPLECORE_MODEL_URL=$ModelUrl
Push-Location "$root/services/workforce"
try{& ./.venv/Scripts/python.exe -m uvicorn ai_service:app --host 127.0.0.1 --port 8101; if($LASTEXITCODE -ne 0){throw 'AI service stopped with an error'}}finally{Pop-Location}
