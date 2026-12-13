from copy import deepcopy
from fastapi.testclient import TestClient
from main import app
from payroll import PayrollInput, calculate
from time import perf_counter

client = TestClient(app)
SAMPLE = {"employeeId":"demo-employee", "components":[{"code":"BASIC","kind":"BASE","amount":"30000"},{"code":"HRA","kind":"ALLOWANCE","amount":"10000"},{"code":"PF","kind":"DEDUCTION","amount":"1800"}],"workingDays":20,"unpaidDays":1,"overtimeHours":"5","overtimeRate":"200"}

def test_calculation():
    r=client.post('/v1/payroll/calculate',json={"employees":[SAMPLE]})
    assert r.status_code==200
    o=r.json()[0]
    assert (o['gross'],o['deductions'],o['net'])==('41000.00','3800.00','37200.00')

def test_rounding():
    x=deepcopy(SAMPLE); x.update(workingDays=3,unpaidDays=1,overtimeHours='0.5',overtimeRate='0.01')
    o=calculate(PayrollInput.model_validate(x))
    assert o.overtime=='0.01' and o.unpaidDeduction=='13333.33'

def test_invalid_inputs():
    for patch in [{'unpaidDays':21},{'overtimeHours':'-1'},{'overtimeRate':200},{'components':[]},{'workingDays':0},{'overtimeHours':'745'}]:
        assert client.post('/v1/payroll/calculate',json={'employees':[{**SAMPLE,**patch}]}).status_code==422

def test_duplicate_employee():
    assert client.post('/v1/payroll/calculate',json={'employees':[SAMPLE,SAMPLE]}).status_code==422

def test_negative_net():
    x=deepcopy(SAMPLE); x['components'][2]['amount']='90000'
    assert client.post('/v1/payroll/calculate',json={'employees':[x]}).status_code==422

def test_analytics():
    x={'activeHeadcount':5,'inactiveHeadcount':1,'approvedLeaveDays':5,'remainingLeaveDays':'15.00','months':[{'month':'2026-01','hires':2,'offboards':1,'checkIns':20,'checkOuts':19}]}
    r=client.post('/v1/analytics/summary',json=x)
    assert r.status_code==200 and r.json()['leaveUtilizationPercent']=='25.00'
    assert r.json()['totalOffboards']==1
    x.update(approvedLeaveDays=0,remainingLeaveDays='0')
    assert client.post('/v1/analytics/summary',json=x).json()['leaveUtilizationPercent'] is None

def test_benchmark():
    start=perf_counter()
    x=PayrollInput.model_validate(SAMPLE)
    for _ in range(1000):
        assert calculate(x).net=='37200.00'
    print(f'1000 deterministic calculations: {perf_counter()-start:.3f}s')
