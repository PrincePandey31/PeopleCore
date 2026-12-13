from fastapi import FastAPI
app = FastAPI(title="PeopleCore Workforce Service")

@app.get("/health")
def health():
    return {"success": True, "service": "workforce"}

@app.get("/ready")
def ready():
    return {"success": True, "status": "ready"}

from payroll import router as payroll_router
app.include_router(payroll_router)
