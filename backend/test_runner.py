import sys
import os

# Ensure backend root is in sys.path
sys.path.insert(0, os.path.abspath(os.path.dirname(__file__)))

from fastapi.testclient import TestClient
from app.main import app

def run_all_tests():
    print("==================================================")
    print("SIH26086: Running Automated Verification Test Suite")
    print("==================================================")

    client = TestClient(app)

    # 1. Health & Root
    print("\n[1/7] Testing Root & Health Check Endpoints...")
    res = client.get("/")
    assert res.status_code == 200, f"Root failed: {res.status_code}"
    print(f"  -> System: {res.json()['system']}")
    print(f"  -> Status: {res.json()['status']}")

    health = client.get("/health")
    assert health.status_code == 200, f"Health failed: {health.status_code}"
    print(f"  -> Health: {health.json()['status']}")

    # 2. Location Hierarchy
    print("\n[2/7] Testing Location Hierarchy & Spatial Queries...")
    loc_res = client.get("/api/v1/locations/hierarchy")
    assert loc_res.status_code == 200, f"Locations failed: {loc_res.status_code}"
    locs = loc_res.json()
    assert len(locs) > 0
    state = locs[0]
    print(f"  -> State: {state['name']} ({state['code']})")
    print(f"  -> Districts loaded: {len(state['districts'])}")
    total_blocks = sum(len(d['blocks']) for d in state['districts'])
    total_villages = sum(len(b['villages']) for d in state['districts'] for b in d['blocks'])
    print(f"  -> Total Blocks: {total_blocks} | Total Villages: {total_villages}")

    # 3. Weather & 14-Day Forecast
    print("\n[3/7] Testing Weather Observations & 14-Day Hyperlocal Forecast...")
    w_res = client.get("/api/v1/weather/1")
    assert w_res.status_code == 200, f"Weather failed: {w_res.status_code}"
    w = w_res.json()
    print(f"  -> Temp: {w['temperature_c']}°C, Humidity: {w['humidity_pct']}%, U850 Westerlies: {(w['u850_wind_ms']*1.94384):.1f} kt")
    print(f"  -> Convective OLR: {w['olr_wm2']} W/m², Soil Moisture: {w['soil_moisture_pct']}%")

    fc_res = client.get("/api/v1/weather/1/forecast")
    assert fc_res.status_code == 200, f"Forecast failed: {fc_res.status_code}"
    print(f"  -> 14-Day Daily Forecast Days: {len(fc_res.json())}")

    # 4. AI Prediction Pipeline & Explainability
    print("\n[4/7] Testing AI Prediction Inference & XAI Module...")
    p_res = client.get("/api/v1/prediction/1")
    assert p_res.status_code == 200, f"Prediction failed: {p_res.status_code}"
    pred = p_res.json()
    print(f"  -> Village: {pred['village_name']} ({pred['block_name']}, {pred['district_name']})")
    print(f"  -> Predicted Onset Window: {pred['predicted_onset_window']} (Peak: {pred['predicted_onset_date']})")
    print(f"  -> Onset Probability: {int(pred['onset_probability']*100)}% | Confidence: {pred['confidence_level']}")
    print(f"  -> Expected 72h Onset Rain: {pred['expected_onset_rainfall_mm']} mm (+{pred['rainfall_anomaly_pct']}% vs Normal)")
    print(f"  -> Monsoon Break Probability: {int(pred['break_probability']*100)}% ({pred['break_severity']})")
    print(f"  -> Top XAI Driver: {pred['feature_attributions'][0]['feature_name']} ({int(pred['feature_attributions'][0]['contribution_score']*100)}% contribution)")

    # 5. Interactive Run Prediction with Surge
    print("\n[5/7] Testing Interactive 'Run AI Prediction' with Simulated Surge...")
    run_res = client.post("/api/v1/prediction/run", json={"village_id": 1, "include_simulated_surge": True})
    assert run_res.status_code == 200, f"Run prediction failed: {run_res.status_code}"
    surge_pred = run_res.json()
    print(f"  -> Post-Surge Probability: {int(surge_pred['onset_probability']*100)}% (Expected Rain: {surge_pred['expected_onset_rainfall_mm']} mm)")

    # 6. Multilingual Farmer Advisories & Alerts
    print("\n[6/7] Testing Multilingual Rural Advisories (EN, HI, MR) & Early Warning Alerts...")
    adv_res = client.get("/api/v1/advisory/1")
    assert adv_res.status_code == 200, f"Advisories failed: {adv_res.status_code}"
    advs = adv_res.json()
    assert len(advs) > 0
    print(f"  -> English Advisory: {advs[0]['title_en']}")
    print(f"  -> Hindi Advisory: {advs[0]['title_hi']}")
    print(f"  -> Marathi Advisory: {advs[0]['title_mr']}")

    alert_res = client.get("/api/v1/alerts/1")
    assert alert_res.status_code == 200, f"Alerts failed: {alert_res.status_code}"
    alerts = alert_res.json()
    print(f"  -> Active Alerts: {len(alerts)} (Top Level: {alerts[0]['level']})")

    # 7. Model Benchmarks & Leaderboard
    print("\n[7/7] Testing Model Performance Metrics & Benchmarks...")
    m_res = client.get("/api/v1/model/metrics")
    assert m_res.status_code == 200, f"Metrics failed: {m_res.status_code}"
    metrics = m_res.json()
    top = metrics[0]
    print(f"  -> Top Model: {top['model_name']}")
    print(f"  -> Accuracy: {(top['accuracy']*100):.1f}% | Precision: {(top['precision']*100):.1f}% | Recall: {(top['recall']*100):.1f}% | F1: {(top['f1_score']*100):.1f}%")
    print(f"  -> MAE: {top['mae_days']} Days | Brier Score: {top['brier_score']} | ROC-AUC: {top['roc_auc']}")

    print("\n==================================================")
    print("ALL VERIFICATION TESTS PASSED SUCCESSFULLY! (7/7)")
    print("==================================================")

if __name__ == "__main__":
    run_all_tests()
