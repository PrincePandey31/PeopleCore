from fastapi import FastAPI
app = FastAPI(title="PeopleCore Workforce Service")

@app.get("/health")
def health():
    return {"success": True, "service": "workforce"}

@app.get("/ready")
def ready():
    return {"success": True, "status": "ready"}
