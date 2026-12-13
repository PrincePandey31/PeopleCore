from fastapi.testclient import TestClient
import ai_service

TOKEN = "a" * 48
BODY = {"question": "How do I request leave?", "sources": [{"id": "c1", "title": "Leave", "content": "Leave requests require approval."}]}

def test_internal_auth(monkeypatch):
    monkeypatch.setenv("PEOPLECORE_AI_TOKEN", TOKEN)
    assert TestClient(ai_service.app).post("/v1/answer", json=BODY).status_code == 403

def test_extractive(monkeypatch):
    monkeypatch.setenv("PEOPLECORE_AI_TOKEN", TOKEN)
    monkeypatch.setenv("PEOPLECORE_AI_PROVIDER", "extractive")
    response = TestClient(ai_service.app).post("/v1/answer", json=BODY, headers={"X-Internal-Token": TOKEN})
    assert response.json() == {"answer": "Leave requests require approval.", "citations": ["c1"], "mode": "extractive"}

def test_provider_failure(monkeypatch):
    monkeypatch.setenv("PEOPLECORE_AI_TOKEN", TOKEN)
    monkeypatch.setenv("PEOPLECORE_AI_PROVIDER", "local")
    async def fail(_):
        raise ValueError("model unavailable")
    monkeypatch.setattr(ai_service, "select_sources", fail)
    assert TestClient(ai_service.app).post("/v1/answer", json=BODY, headers={"X-Internal-Token": TOKEN}).json()["mode"] == "extractive"

def test_local_grounding(monkeypatch):
    monkeypatch.setenv("PEOPLECORE_AI_TOKEN", TOKEN)
    monkeypatch.setenv("PEOPLECORE_AI_PROVIDER", "local")
    async def select(q):
        return [q.sources[0]]
    monkeypatch.setattr(ai_service, "select_sources", select)
    assert TestClient(ai_service.app).post("/v1/answer", json=BODY, headers={"X-Internal-Token": TOKEN}).json()["mode"] == "local_llm"

def test_validation(monkeypatch):
    monkeypatch.setenv("PEOPLECORE_AI_TOKEN", TOKEN)
    assert TestClient(ai_service.app).post("/v1/answer", json={"question": "x", "sources": []}, headers={"X-Internal-Token": TOKEN}).status_code == 422
