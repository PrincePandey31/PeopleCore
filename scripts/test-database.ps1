$ErrorActionPreference = 'Stop'
Get-Content (Join-Path $PSScriptRoot 'test-database.sql') -Raw | docker compose exec -T postgres psql -U peoplecore -d peoplecore -v ON_ERROR_STOP=1
if ($LASTEXITCODE -ne 0) { throw 'Database constraint smoke checks failed' }
