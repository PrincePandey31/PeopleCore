from fastapi.testclient import TestClient
from main import app

client = TestClient(app)

def test_health():
    assert client.get("/health").json()["success"] is True

def test_unknown_route():
    assert client.get("/payroll").status_code == 404
