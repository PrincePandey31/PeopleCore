param([string]$Base='http://localhost:5100/v1',[string]$Password='PeopleCoreDemo!2026')
$ErrorActionPreference='Stop'
function Login($role){(Invoke-RestMethod -Method Post -Uri "$Base/auth/login" -ContentType 'application/json' -Body (@{organizationId='demo-org';email="$role@peoplecore.example";password=$Password}|ConvertTo-Json)).data}
function ExpectStatus($url,$headers,$status){try{Invoke-RestMethod -Uri $url -Headers $headers|Out-Null;throw "Expected HTTP $status"}catch{if(!$_.Exception.Response -or [int]$_.Exception.Response.StatusCode -ne $status){throw}}}
$e=Login employee;$h=@{Authorization="Bearer $($e.accessToken)"}
$me=Invoke-RestMethod "$Base/auth/me" -Headers $h
if($me.data.id -ne 'demo-employee'){throw 'Wrong identity'}
ExpectStatus "$Base/employees/demo-hr" $h 404
ExpectStatus "$Base/employees/demo-hr/salary" $h 403
$rows=Invoke-RestMethod "$Base/employees" -Headers $h
if(@($rows.data).Count -ne 1){throw 'Employee scope failed'}
$new=(Invoke-RestMethod -Method Post -Uri "$Base/auth/refresh" -ContentType 'application/json' -Body (@{refreshToken=$e.refreshToken}|ConvertTo-Json)).data
$h=@{Authorization="Bearer $($new.accessToken)"}
Invoke-RestMethod -Method Post -Uri "$Base/auth/logout" -Headers $h|Out-Null
ExpectStatus "$Base/auth/me" $h 401
Write-Host 'Phase 2 smoke checks passed.' -ForegroundColor Green
