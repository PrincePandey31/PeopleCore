from decimal import Decimal, ROUND_HALF_UP
from typing import Annotated, Literal
from datetime import date
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, ConfigDict, Field, StringConstraints, model_validator

router = APIRouter(prefix="/v1")
Money = Annotated[str, StringConstraints(pattern=r"^(0|[1-9][0-9]{0,11})(\.[0-9]{1,2})?$")]
Quantity = Annotated[str, StringConstraints(pattern=r"^(0|[1-9][0-9]{0,3})(\.[0-9]{1,2})?$")]
Identifier = Annotated[str, StringConstraints(min_length=1, max_length=100)]
CENT = Decimal("0.01")
LIMIT = Decimal("999999999999.99")

class Strict(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)

class Component(Strict):
    code: Identifier
    kind: Literal["BASE", "ALLOWANCE", "DEDUCTION"]
    amount: Money

class PayrollInput(Strict):
    employeeId: Identifier
    components: list[Component] = Field(min_length=1, max_length=30)
    workingDays: int = Field(ge=1, le=31)
    unpaidDays: int = Field(ge=0, le=31)
    overtimeHours: Quantity
    overtimeRate: Money

    @model_validator(mode="after")
    def check_rules(self):
        if self.unpaidDays > self.workingDays:
            raise ValueError("Unpaid days exceed working days")
        if sum(c.kind == "BASE" for c in self.components) != 1:
            raise ValueError("Exactly one base component required")
        if len({c.code for c in self.components}) != len(self.components):
            raise ValueError("Duplicate component")
        if Decimal(self.overtimeHours) > 744:
            raise ValueError("Overtime exceeds monthly limit")
        return self

class Batch(Strict):
    employees: list[PayrollInput] = Field(min_length=1, max_length=100)

class PayrollResult(Strict):
    employeeId: str
    base: str
    allowances: str
    overtime: str
    unpaidDeduction: str
    fixedDeductions: str
    gross: str
    deductions: str
    net: str
    ruleVersion: Literal["monthly-v1"] = "monthly-v1"

def rounded(n: Decimal) -> Decimal:
    return n.quantize(CENT, rounding=ROUND_HALF_UP)

def calculate(x: PayrollInput) -> PayrollResult:
    base = sum((Decimal(c.amount) for c in x.components if c.kind == "BASE"), Decimal(0))
    allowance = sum((Decimal(c.amount) for c in x.components if c.kind == "ALLOWANCE"), Decimal(0))
    fixed = sum((Decimal(c.amount) for c in x.components if c.kind == "DEDUCTION"), Decimal(0))
    overtime = rounded(Decimal(x.overtimeHours) * Decimal(x.overtimeRate))
    unpaid = rounded((base + allowance) * x.unpaidDays / x.workingDays)
    gross = rounded(base + allowance + overtime)
    deductions = rounded(fixed + unpaid)
    net = gross - deductions
    if net < 0 or gross > LIMIT or deductions > LIMIT:
        raise ValueError("Payroll totals outside supported range")
    amounts = [base, allowance, overtime, unpaid, fixed, gross, deductions, net]
    values = dict(zip(["base", "allowances", "overtime", "unpaidDeduction", "fixedDeductions", "gross", "deductions", "net"], [str(rounded(v)) for v in amounts]))
    return PayrollResult(employeeId=x.employeeId, **values)

@router.post("/payroll/calculate", response_model=list[PayrollResult])
def payroll(batch: Batch):
    if len({x.employeeId for x in batch.employees}) != len(batch.employees):
        raise HTTPException(422, "Duplicate employee")
    try:
        return [calculate(x) for x in batch.employees]
    except ValueError as exc:
        raise HTTPException(422, str(exc)) from exc

Count = Annotated[int, Field(ge=0, le=100000000)]
class Month(Strict):
    month: Annotated[str, StringConstraints(pattern=r"^[0-9]{4}-(0[1-9]|1[0-2])$")]
    hires: Count
    offboards: Count
    checkIns: Count
    checkOuts: Count

class AnalyticsInput(Strict):
    activeHeadcount: Count
    inactiveHeadcount: Count
    approvedLeaveDays: Count
    remainingLeaveDays: Annotated[str, StringConstraints(pattern=r"^[0-9]{1,12}(\.[0-9]{1,2})?$")]
    months: list[Month] = Field(min_length=1, max_length=12)

@router.post("/analytics/summary")
def analytics(x: AnalyticsInput):
    remaining = Decimal(x.remainingLeaveDays)
    used = Decimal(x.approvedLeaveDays)
    total = remaining + used
    return {**x.model_dump(), "leaveUtilizationPercent": str(rounded(used * 100 / total)) if total else None, "totalHires": sum(m.hires for m in x.months), "totalOffboards": sum(m.offboards for m in x.months)}
