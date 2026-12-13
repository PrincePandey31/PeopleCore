import json
import httpx
from fastapi.testclient import TestClient
import ai_service

TOKEN = "a" * 48
BODY = {"question": "How do I request leave?", "sources": [{"id": "c1", "title": "Leave", "content": "Leave requests require approval."}]}
HEADERS = {"X-Internal-Token": TOKEN}

def setup(monkeypatch, handler):
    monkeypatch.setenv("PEOPLECORE_AI_TOKEN", TOKEN)
    monkeypatch.setenv("PEOPLECORE_AI_PROVIDER", "groq")
    monkeypatch.setenv("GROQ_API_KEY", "test-key-not-real")
    monkeypatch.delenv("PEOPLECORE_MODEL", raising=False)
    monkeypatch.setenv("PEOPLECORE_MODEL_URL", "http://untrusted.invalid")
    original = httpx.AsyncClient
    monkeypatch.setattr(ai_service.httpx, "AsyncClient", lambda **kw: original(transport=httpx.MockTransport(handler), **kw))

def test_groq_success(monkeypatch):
    def handler(request):
        assert str(request.url) == "https://api.groq.com/openai/v1/chat/completions"
        assert request.headers["authorization"] == "Bearer test-key-not-real"
        payload = json.loads(request.content)
        assert payload["model"] == "openai/gpt-oss-20b"
        assert payload["response_format"] == {"type": "json_object"}
        return httpx.Response(200, json={"choices": [{"message": {"content": '{"citations":["c1"]}'}}]})
    setup(monkeypatch, handler)
    result = TestClient(ai_service.app).post("/v1/answer", json=BODY, headers=HEADERS).json()
    assert result == {"answer": "Leave requests require approval.", "citations": ["c1"], "mode": "groq_llm"}

def test_groq_invalid_citation(monkeypatch):
    setup(monkeypatch, lambda _: httpx.Response(200, json={"choices": [{"message": {"content": '{"citations":["forged"]}'}}]}))
    assert TestClient(ai_service.app).post("/v1/answer", json=BODY, headers=HEADERS).json()["mode"] == "extractive"

def test_groq_rate_limit(monkeypatch):
    setup(monkeypatch, lambda _: httpx.Response(429))
    assert TestClient(ai_service.app).post("/v1/answer", json=BODY, headers=HEADERS).json()["mode"] == "extractive"

def test_missing_key(monkeypatch):
    setup(monkeypatch, lambda _: (_ for _ in ()).throw(AssertionError("Network should not be called")))
    monkeypatch.delenv("GROQ_API_KEY")
    assert TestClient(ai_service.app).post("/v1/answer", json=BODY, headers=HEADERS).json()["mode"] == "extractive"
