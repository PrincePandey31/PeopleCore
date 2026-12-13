$ErrorActionPreference='Stop'
$root=Split-Path (Split-Path $PSScriptRoot -Parent) -Parent
Push-Location $root
try {
  $args7=@('--env-file','.env.phase7','-f','deploy/phase7/compose.yml')
  function Run7 { & docker compose @args7 @args; if($LASTEXITCODE -ne 0){throw 'Phase 7 container check failed'} }
  Run7 exec -T api npm --prefix /app run db:validate
  Run7 exec -T api npm --prefix /app test
  Run7 exec -T api npm --prefix /app test -w '@peoplecore/frontend'
  Run7 exec -T api node /app/scripts/phase7/check-contracts.mjs
  Run7 exec -T api node --experimental-strip-types /app/scripts/phase7/evaluate-ai.mjs
  Run7 exec -T workforce python -m pytest -q
  Run7 exec -T -e PEOPLECORE_TEST_SYNTHETIC=1 -e PEOPLECORE_TEST_API=http://127.0.0.1:5100 -w /app api node scripts/test-phase6.mjs
  Write-Host 'Phase 7 checks passed. Run the payroll and browser tests separately on fresh synthetic data.'
} finally {Pop-Location}
