param([string]$Base='http://localhost:5100',[string]$Password='PeopleCoreDemo!2026')
$ErrorActionPreference='Stop'
function Login($role){$x=Invoke-RestMethod "$Base/v1/auth/login" -Method Post -ContentType 'application/json' -Body (@{organizationId='demo-org';email="$role@peoplecore.example";password=$Password}|ConvertTo-Json);return @{Authorization="Bearer $($x.data.accessToken)"}}
function Post($path,$headers,$data){Invoke-RestMethod "$Base/v1/$path" -Method Post -Headers $headers -ContentType 'application/json' -Body ($data|ConvertTo-Json)}
$hr=Login 'hr';$employee=Login 'employee';$manager=Login 'manager'
$tag=[guid]::NewGuid().ToString()
$shift=(Post 'shifts' $hr @{name="Night-$tag";startMinute=1320;endMinute=360;timezone='Asia/Kolkata'}).data
$key=[guid]::NewGuid().ToString()
$body=@{shiftId=$shift.id;eventKey=$key;eventType='IN'}
$first=(Post 'attendance' $employee $body).data
$again=(Post 'attendance' $employee $body).data
if($first.id -ne $again.id){throw 'Duplicate event'}
Start-Sleep -Milliseconds 50
Post 'attendance' $employee @{shiftId=$shift.id;eventKey=[guid]::NewGuid().ToString();eventType='OUT'} | Out-Null
$me=(Invoke-RestMethod "$Base/v1/auth/me" -Headers $employee).data
$type="TEST-$tag"
$start=[datetime]'2099-01-05';while($start.DayOfWeek -in @('Saturday','Sunday')){$start=$start.AddDays(1)}
Post 'leave/balances' $hr @{employeeId=$me.id;year=2099;leaveType=$type;remainingDays=5}|Out-Null
$leave=(Post 'leave/requests' $employee @{startDate=$start.ToString('yyyy-MM-dd');endDate=$start.ToString('yyyy-MM-dd');leaveType=$type}).data
if($me.managerId){Post "leave/requests/$($leave.id)/decision" $manager @{decision='APPROVE'}|Out-Null}
$decision=(Post "leave/requests/$($leave.id)/decision" $hr @{decision='APPROVE'}).data
if($decision.status -ne 'APPROVED'){throw 'Approval failed'}
$balance=(Invoke-RestMethod "$Base/v1/leave/balances" -Headers $employee).data|Where-Object {$_.leaveType -eq $type}
if([decimal]$balance.remainingDays -ne 4){throw 'Balance mismatch'}
Write-Host 'Phase 3 smoke checks passed.'
