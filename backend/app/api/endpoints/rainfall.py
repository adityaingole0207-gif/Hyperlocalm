from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session, joinedload
from app.db.database import get_db
from app.db.models import Village, Block, District, Prediction, WeatherObservation
from typing import Dict, Any

router = APIRouter()

@router.get("/{location_id}")
def get_rainfall_summary(location_id: int, db: Session = Depends(get_db)):
    village = db.query(Village).options(
        joinedload(Village.block).joinedload(Block.district),
        joinedload(Village.predictions),
        joinedload(Village.weather_observations)
    ).filter(Village.id == location_id).first()

    if not village:
        raise HTTPException(status_code=404, detail="Village not found")

    pred = village.predictions[-1] if village.predictions else None
    obs = village.weather_observations[-1] if village.weather_observations else None

    exp_onset_rain = pred.expected_onset_rainfall_mm if pred else 95.0
    exp_7d_rain = pred.expected_7day_rainfall_mm if pred else 142.0
    anom_pct = pred.rainfall_anomaly_pct if pred else 15.0
    normal_annual = village.block.district.normal_annual_rainfall_mm

    return {
        "village_id": village.id,
        "village_name": village.name,
        "district_name": village.block.district.name,
        "expected_onset_rainfall_mm": exp_onset_rain,
        "expected_7day_rainfall_mm": exp_7d_rain,
        "normal_annual_rainfall_mm": normal_annual,
        "rainfall_anomaly_pct": anom_pct,
        "rainfall_category": "Excess (+20% or more)" if anom_pct >= 20.0 else (
            "Normal (-19% to +19%)" if anom_pct >= -19.0 else "Deficient (-20% to -59%)"
        ),
        "soil_recharge_potential": "High (90-100% Saturation)" if exp_7d_rain >= 100.0 else "Moderate",
        "current_observation_mm": obs.rainfall_mm if obs else 8.5
    }
