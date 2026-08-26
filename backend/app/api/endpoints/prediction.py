from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session, joinedload
from app.db.database import get_db
from app.db.models import Prediction, Village, Block, District, WeatherObservation, Alert, FarmerAdvisory
from app.schemas.schemas import PredictionRead, PredictionRunRequest, FeatureAttribution
from app.ml.engine import prediction_engine
from app.services.advisory_service import advisory_service
from app.services.alert_service import alert_service
import json

router = APIRouter()

@router.get("/map-layers")
def get_map_layers_data(db: Session = Depends(get_db)):
    """Returns spatial predictions and risk metrics for all villages to render Leaflet choropleths."""
    villages = db.query(Village).options(
        joinedload(Village.block).joinedload(Block.district),
        joinedload(Village.predictions),
        joinedload(Village.weather_observations)
    ).all()

    features = []
    for v in villages:
        latest_pred = v.predictions[-1] if v.predictions else None
        latest_obs = v.weather_observations[-1] if v.weather_observations else None

        onset_prob = latest_pred.onset_probability if latest_pred else 0.75
        break_prob = latest_pred.break_probability if latest_pred else 0.20
        conf_level = latest_pred.confidence_level if latest_pred else "High"
        exp_rain = latest_pred.expected_7day_rainfall_mm if latest_pred else 95.0
        rain_anom = latest_pred.rainfall_anomaly_pct if latest_pred else 12.0
        curr_rain = latest_obs.rainfall_mm if latest_obs else 8.0

        features.append({
            "type": "Feature",
            "geometry": {
                "type": "Point",
                "coordinates": [v.longitude, v.latitude]
            },
            "properties": {
                "village_id": v.id,
                "village_name": v.name,
                "village_name_hi": v.name_hi,
                "village_name_mr": v.name_mr,
                "block_name": v.block.name,
                "district_name": v.block.district.name,
                "elevation_m": v.elevation_m,
                "soil_type": v.soil_type,
                "primary_crops": v.primary_crops,
                "onset_probability": onset_prob,
                "onset_probability_pct": int(onset_prob * 100),
                "break_probability": break_prob,
                "break_probability_pct": int(break_prob * 100),
                "break_severity": latest_pred.break_severity if latest_pred else "Low",
                "predicted_onset_window": latest_pred.predicted_onset_window if latest_pred else "12–15 June 2026",
                "confidence_level": conf_level,
                "expected_7day_rainfall_mm": exp_rain,
                "rainfall_anomaly_pct": rain_anom,
                "current_rainfall_mm": curr_rain,
                "normal_onset_str": v.normal_onset_date_str
            }
        })

    return {
        "type": "FeatureCollection",
        "features": features
    }

@router.get("/{location_id}", response_model=PredictionRead)
def get_prediction_for_location(location_id: int, db: Session = Depends(get_db)):
    pred = db.query(Prediction).filter(
        Prediction.village_id == location_id
    ).order_by(Prediction.prediction_date.desc()).first()

    if not pred:
        raise HTTPException(status_code=404, detail="Prediction not found for location")

    village = db.query(Village).options(joinedload(Village.block).joinedload(Block.district)).filter(
        Village.id == location_id
    ).first()

    feature_attrs = []
    if pred.feature_attributions_json:
        raw_list = json.loads(pred.feature_attributions_json)
        feature_attrs = [FeatureAttribution(**item) for item in raw_list]

    return PredictionRead(
        id=pred.id,
        village_id=pred.village_id,
        village_name=village.name if village else "",
        district_name=village.block.district.name if village else "",
        block_name=village.block.name if village else "",
        prediction_date=pred.prediction_date,
        predicted_onset_date=pred.predicted_onset_date,
        predicted_onset_window=pred.predicted_onset_window,
        onset_probability=pred.onset_probability,
        confidence_score=pred.confidence_score,
        confidence_level=pred.confidence_level,
        days_until_onset=pred.days_until_onset,
        difference_from_normal_days=pred.difference_from_normal_days,
        expected_onset_rainfall_mm=pred.expected_onset_rainfall_mm,
        expected_7day_rainfall_mm=pred.expected_7day_rainfall_mm,
        rainfall_anomaly_pct=pred.rainfall_anomaly_pct,
        break_probability=pred.break_probability,
        break_start_date=pred.break_start_date,
        break_duration_days=pred.break_duration_days,
        break_severity=pred.break_severity,
        model_name=pred.model_name,
        is_simulated_demo=pred.is_simulated_demo,
        feature_attributions=feature_attrs
    )

@router.post("/run", response_model=PredictionRead)
def run_prediction_endpoint(payload: PredictionRunRequest, db: Session = Depends(get_db)):
    """Triggers the full ML inference pipeline with live or simulated overrides."""
    village = db.query(Village).options(joinedload(Village.block).joinedload(Block.district)).filter(
        Village.id == payload.village_id
    ).first()

    if not village:
        raise HTTPException(status_code=404, detail="Village not found")

    obs = db.query(WeatherObservation).filter(
        WeatherObservation.village_id == village.id
    ).order_by(WeatherObservation.timestamp.desc()).first()

    rainfall = obs.rainfall_mm if obs else 10.0
    temp = obs.temperature_c if obs else 31.0
    humidity = obs.humidity_pct if obs else 78.0
    u850 = obs.u850_wind_ms if obs else 12.0
    v850 = obs.v850_wind_ms if obs else 4.0
    pressure = obs.surface_pressure_hpa if obs else 1005.0
    olr = obs.olr_wm2 if obs else 200.0
    soil_moisture = obs.soil_moisture_pct if obs else 35.0

    if payload.include_simulated_surge:
        u850 = 17.5  # Strong westerly surge
        olr = 182.0  # Deep convection
        humidity = 88.0
        rainfall = 24.0

    custom_dict = {}
    if payload.custom_u850 is not None:
        custom_dict["custom_u850"] = payload.custom_u850
    if payload.custom_olr is not None:
        custom_dict["custom_olr"] = payload.custom_olr
    if payload.custom_humidity is not None:
        custom_dict["custom_humidity"] = payload.custom_humidity

    pred_dict = prediction_engine.run_prediction_pipeline(
        village_id=village.id,
        village_name=village.name,
        district_name=village.block.district.name,
        block_name=village.block.name,
        latitude=village.latitude,
        longitude=village.longitude,
        elevation_m=village.elevation_m,
        normal_onset_doy=village.normal_onset_day_of_year,
        normal_onset_str=village.normal_onset_date_str,
        obs_rainfall=rainfall,
        obs_temp=temp,
        obs_humidity=humidity,
        obs_u850=u850,
        obs_v850=v850,
        obs_pressure=pressure,
        obs_olr=olr,
        obs_soil_moisture=soil_moisture,
        custom_overrides=custom_dict
    )

    # Save to database
    pred_obj = Prediction(
        village_id=village.id,
        predicted_onset_date=pred_dict["predicted_onset_date"],
        predicted_onset_window=pred_dict["predicted_onset_window"],
        onset_probability=pred_dict["onset_probability"],
        confidence_score=pred_dict["confidence_score"],
        confidence_level=pred_dict["confidence_level"],
        days_until_onset=pred_dict["days_until_onset"],
        difference_from_normal_days=pred_dict["difference_from_normal_days"],
        expected_onset_rainfall_mm=pred_dict["expected_onset_rainfall_mm"],
        expected_7day_rainfall_mm=pred_dict["expected_7day_rainfall_mm"],
        rainfall_anomaly_pct=pred_dict["rainfall_anomaly_pct"],
        break_probability=pred_dict["break_probability"],
        break_start_date=pred_dict["break_start_date"],
        break_duration_days=pred_dict["break_duration_days"],
        break_severity=pred_dict["break_severity"],
        model_name=pred_dict["model_name"],
        is_simulated_demo=True,
        feature_attributions_json=json.dumps(pred_dict["feature_attributions"])
    )
    db.add(pred_obj)
    db.commit()
    db.refresh(pred_obj)

    feature_attrs = [FeatureAttribution(**item) for item in pred_dict["feature_attributions"]]

    return PredictionRead(
        id=pred_obj.id,
        village_id=village.id,
        village_name=village.name,
        district_name=village.block.district.name,
        block_name=village.block.name,
        prediction_date=pred_obj.prediction_date,
        predicted_onset_date=pred_obj.predicted_onset_date,
        predicted_onset_window=pred_obj.predicted_onset_window,
        onset_probability=pred_obj.onset_probability,
        confidence_score=pred_obj.confidence_score,
        confidence_level=pred_obj.confidence_level,
        days_until_onset=pred_obj.days_until_onset,
        difference_from_normal_days=pred_obj.difference_from_normal_days,
        expected_onset_rainfall_mm=pred_obj.expected_onset_rainfall_mm,
        expected_7day_rainfall_mm=pred_obj.expected_7day_rainfall_mm,
        rainfall_anomaly_pct=pred_obj.rainfall_anomaly_pct,
        break_probability=pred_obj.break_probability,
        break_start_date=pred_obj.break_start_date,
        break_duration_days=pred_obj.break_duration_days,
        break_severity=pred_obj.break_severity,
        model_name=pred_obj.model_name,
        is_simulated_demo=True,
        feature_attributions=feature_attrs
    )
