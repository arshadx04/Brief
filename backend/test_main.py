import json
from types import SimpleNamespace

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



def test_source_evidence_validation_accepts_exact_quotes():
    result = main.AnalysisResult(
        original_request="Build a website with a contact page.",
        confirmed=[{"text": "Contact page", "evidence": "contact page"}],
        brief={"deliverables": [{"item": "Contact page", "source": "contact page"}]},
    )
    main.validate_source_evidence(result, result.original_request)


def test_source_evidence_validation_rejects_invented_quote():
    result = main.AnalysisResult(
        original_request="Build a website.",
        confirmed=[{"text": "Online store", "evidence": "online store"}],
        brief={},
    )
    try:
        main.validate_source_evidence(result, result.original_request)
    except main.HTTPException as exc:
        assert exc.status_code == 502
        assert "does not match" in exc.detail
    else:
        raise AssertionError("Invented evidence should be rejected")



def _fake_openai_response(payload):
    completion = SimpleNamespace(
        choices=[SimpleNamespace(message=SimpleNamespace(content=json.dumps(payload)))]
    )
    completions = SimpleNamespace(create=lambda **kwargs: completion)
    return SimpleNamespace(chat=SimpleNamespace(completions=completions))


def _valid_analysis_payload():
    return {
        "original_request": "model supplied text is replaced",
        "confirmed": [
            {
                "text": "A contact page is requested",
                "evidence": "contact page",
                "note": "",
            }
        ],
        "unclear": [],
        "missing": [
            {
                "decision": "Delivery date",
                "why_it_matters": "The schedule is not specified.",
                "status": "To be confirmed",
            }
        ],
        "vague_terms": [],
        "brief": {
            "title": "Business website",
            "summary": "A website with a contact page.",
            "confirmed_scope": ["A contact page"],
            "deliverables": [
                {"item": "Contact page", "source": "contact page", "done": False}
            ],
            "responsibilities": "To be confirmed",
            "deadline": "To be confirmed",
            "definition_of_done": "To be confirmed",
        },
        "questions": [
            {
                "question": "When should the website be delivered?",
                "priority": "High",
                "relates_to": "Delivery date",
            }
        ],
    }


def test_analyze_returns_validated_source_grounded_result(monkeypatch):
    source = "Please build a business website with a contact page."
    monkeypatch.setenv("OPENAI_API_KEY", "test-key")
    monkeypatch.setattr(
        main, "OpenAI", lambda **kwargs: _fake_openai_response(_valid_analysis_payload())
    )

    response = client.post("/api/analyze", json={"request_text": source})

    assert response.status_code == 200
    body = response.json()
    assert body["original_request"] == source
    assert body["confirmed"][0]["evidence"] == "contact page"
    assert body["missing"][0]["status"] == "To be confirmed"
    assert body["brief"]["deadline"] == "To be confirmed"


def test_analyze_rejects_ai_evidence_not_in_source(monkeypatch):
    monkeypatch.setenv("OPENAI_API_KEY", "test-key")
    payload = _valid_analysis_payload()
    payload["confirmed"][0]["evidence"] = "online store"
    monkeypatch.setattr(
        main, "OpenAI", lambda **kwargs: _fake_openai_response(payload)
    )

    response = client.post(
        "/api/analyze",
        json={"request_text": "Please build a business website with a contact page."},
    )

    assert response.status_code == 502
    assert "does not match" in response.json()["detail"]
