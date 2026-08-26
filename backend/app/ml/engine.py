"""
End-to-End ML Prediction Engine for Hyperlocal Monsoon Intelligence.
Coordinates feature extraction, inference, calibration, and explainability.
"""
from typing import Dict, Any, List, Optional
import datetime
import json
from app.ml.features import extract_meteorological_features
from app.ml.models import ensemble_model
from app.ml.explainability import compute_feature_attributions

def doy_to_date_string(doy: int, year: int = 2026) -> str:
    """Converts Day of Year integer to formatted date string like '12 June'."""
    clamped_doy = int(np_clip(doy, 1, 365))
    dt = datetime.date(year, 1, 1) + datetime.timedelta(days=clamped_doy - 1)
    return dt.strftime("%d %B")

def np_clip(val: float, low: float, high: float) -> float:
    return max(low, min(high, val))

class PredictionEngine:
    @staticmethod
    def run_prediction_pipeline(
        village_id: int,
        village_name: str,
        district_name: str,
        block_name: str,
        latitude: float,
        longitude: float,
        elevation_m: float,
        normal_onset_doy: int,
        normal_onset_str: str,
        obs_rainfall: float,
        obs_temp: float,
        obs_humidity: float,
        obs_u850: float,
        obs_v850: float,
        obs_pressure: float,
        obs_olr: float,
        obs_soil_moisture: float,
        rainfall_history: Optional[List[float]] = None,
        custom_overrides: Optional[Dict[str, float]] = None
    ) -> Dict[str, Any]:
        """
        Runs the full 5-stage ML pipeline for a given village/block location.
        """
        # Apply any live user overrides if passed from the interactive simulation UI
        if custom_overrides:
            if "custom_u850" in custom_overrides and custom_overrides["custom_u850"] is not None:
                obs_u850 = custom_overrides["custom_u850"]
            if "custom_olr" in custom_overrides and custom_overrides["custom_olr"] is not None:
                obs_olr = custom_overrides["custom_olr"]
            if "custom_humidity" in custom_overrides and custom_overrides["custom_humidity"] is not None:
                obs_humidity = custom_overrides["custom_humidity"]

        today_doy = datetime.date.today().timetuple().tm_yday
        # If running outside monsoon prep season (e.g. late summer), default reference to DOY 158 (~June 7)
        effective_doy = 158 if (today_doy < 120 or today_doy > 270) else today_doy

        # 1. Feature Engineering
        rain_hist = rainfall_history or [obs_rainfall * 0.8, obs_rainfall * 0.9, obs_rainfall]
        features = extract_meteorological_features(
            rainfall_history=rain_hist,
            temp_c=obs_temp,
            humidity_pct=obs_humidity,
            u850_ms=obs_u850,
            v850_ms=obs_v850,
            pressure_hpa=obs_pressure,
            olr_wm2=obs_olr,
            soil_moisture_pct=obs_soil_moisture,
            day_of_year=effective_doy,
            latitude=latitude,
            elevation_m=elevation_m
        )

        # 2. Ensemble ML Model Inference
        raw_output = ensemble_model.predict(features)

        # 3. Spatial & Climatological Calibration
        predicted_doy = int(round(raw_output["predicted_doy"]))
        predicted_date_str = doy_to_date_string(predicted_doy)
        
        # Calculate onset window (e.g., 12–15 June)
        window_start_dt = datetime.date(2026, 1, 1) + datetime.timedelta(days=predicted_doy - 2)
        window_end_dt = datetime.date(2026, 1, 1) + datetime.timedelta(days=predicted_doy + 1)
        onset_window_str = f"{window_start_dt.strftime('%d')}–{window_end_dt.strftime('%d %B %Y')}"

        diff_from_normal = predicted_doy - normal_onset_doy
        days_until_onset = max(1, predicted_doy - effective_doy)

        # 4. Monsoon Break Analysis
        break_prob = raw_output["break_probability"]
        break_start_date = None
        break_duration = 0
        break_severity = "Low"
        
        if break_prob >= 0.50:
            break_doy = predicted_doy + 25  # Mid-July break spell
            break_start_date = doy_to_date_string(break_doy)
            break_duration = 5 if break_prob < 0.70 else 7
            break_severity = "Warning" if break_prob < 0.70 else "Critical"

        # 5. Explainable AI Feature Attributions
        attributions = compute_feature_attributions(features)

        return {
            "village_id": village_id,
            "village_name": village_name,
            "district_name": district_name,
            "block_name": block_name,
            "prediction_date": datetime.datetime.utcnow(),
            "predicted_onset_date": predicted_date_str,
            "predicted_onset_window": onset_window_str,
            "onset_probability": round(raw_output["onset_probability"], 2),
            "confidence_score": raw_output["confidence_score"],
            "confidence_level": raw_output["confidence_level"],
            "days_until_onset": days_until_onset,
            "difference_from_normal_days": diff_from_normal,
            "expected_onset_rainfall_mm": raw_output["expected_onset_rain_mm"],
            "expected_7day_rainfall_mm": raw_output["expected_7day_rain_mm"],
            "rainfall_anomaly_pct": round(float((raw_output["expected_7day_rain_mm"] - 85.0) / 85.0 * 100.0), 1),
            "break_probability": round(break_prob, 2),
            "break_start_date": break_start_date,
            "break_duration_days": break_duration,
            "break_severity": break_severity,
            "model_name": "MoES Hyperlocal Ensemble (Random Forest + Gradient Boosting + IMD Heuristics)",
            "is_simulated_demo": True,
            "feature_attributions": attributions
        }

prediction_engine = PredictionEngine()
