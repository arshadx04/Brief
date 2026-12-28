import os

from fastapi.testclient import TestClient

import main


client = TestClient(main.app)


def test_health_endpoint():
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "healthy"}


def test_analyze_rejects_too_short_request():
    response = client.post("/api/analyze", json={"request_text": "short"})
    assert response.status_code == 422


def test_analyze_reports_missing_api_key(monkeypatch):
    monkeypatch.setenv("OPENAI_API_KEY", "")
    response = client.post(
        "/api/analyze",
        json={"request_text": "Build a website for my local business."},
    )
    assert response.status_code == 503
    assert "OPENAI_API_KEY" in response.json()["detail"]


def test_analyze_rejects_missing_request_text():
    response = client.post("/api/analyze", json={})
    assert response.status_code == 422
