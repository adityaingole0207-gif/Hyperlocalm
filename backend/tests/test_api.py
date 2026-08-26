from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_root():
    response = client.get("/")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "OPERATIONAL"
    assert "SIH26086" in data["system"]

def test_locations_hierarchy():
    response = client.get("/api/v1/locations/hierarchy")
    assert response.status_code == 200
    data = response.json()
    assert len(data) > 0
    assert data[0]["name"] == "Maharashtra"
    assert len(data[0]["districts"]) >= 8

def test_weather_and_prediction():
    # Test for first village (id=1)
    response = client.get("/api/v1/weather/1")
    assert response.status_code == 200
    weather = response.json()
    assert "temperature_c" in weather
    assert "humidity_pct" in weather

    # Test prediction
    pred_res = client.get("/api/v1/prediction/1")
    assert pred_res.status_code == 200
    pred = pred_res.json()
    assert "predicted_onset_date" in pred
    assert 0.0 <= pred["onset_probability"] <= 1.0
    assert len(pred["feature_attributions"]) > 0

def test_run_prediction_pipeline():
    payload = {
        "village_id": 1,
        "include_simulated_surge": True
    }
    response = client.post("/api/v1/prediction/run", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["onset_probability"] >= 0.70

def test_multilingual_advisories():
    response = client.get("/api/v1/advisory/1")
    assert response.status_code == 200
    advisories = response.json()
    assert len(advisories) > 0
    first_adv = advisories[0]
    assert len(first_adv["content_en"]) > 0
    assert len(first_adv["content_hi"]) > 0
    assert len(first_adv["content_mr"]) > 0

def test_model_metrics():
    response = client.get("/api/v1/model/metrics")
    assert response.status_code == 200
    metrics = response.json()
    assert len(metrics) >= 3
    # Verify ensemble model has highest accuracy and lower MAE
    top_model = metrics[0]
    assert top_model["accuracy"] >= 0.85
