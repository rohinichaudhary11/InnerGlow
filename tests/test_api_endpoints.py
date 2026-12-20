"""Contract tests for public and authenticated FastAPI routes."""

from fastapi.testclient import TestClient

from src.api.main import app


def test_public_health_and_prediction_contract():
    with TestClient(app) as client:
        health = client.get("/healthcheck")
        assert health.status_code == 200
        assert health.json()["model_loaded"] is True

        prediction = client.post("/predict", json={"text": "I feel excited and happy today"})
        assert prediction.status_code == 200
        body = prediction.json()
        assert body["emotion"] == "joy"
        assert 0 <= body["confidence"] <= 1
        assert body["recommendation"]


def test_prediction_rejects_short_or_invalid_batch_inputs():
    with TestClient(app) as client:
        assert client.post("/predict", json={"text": "  "}).status_code == 422
        assert client.post("/predict", json={"text": "hi"}).status_code == 422
        assert client.post("/predict/batch", json=[]).status_code == 400
        assert client.post("/predict/batch", json=["ok"]).status_code == 400
        assert client.post("/predict/batch", json=["I feel calm today"]).status_code == 200


def test_private_wellness_routes_require_authentication():
    with TestClient(app) as client:
        assert client.get("/api/mood-log").status_code == 401
        assert client.post("/api/journal", json={"content": "A private reflection"}).status_code == 401
        assert client.get("/api/emotion-analysis").status_code == 401
        assert client.post("/api/chat", json={"message": "I feel worried today"}).status_code == 401
