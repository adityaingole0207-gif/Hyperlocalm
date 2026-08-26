from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.db.database import get_db
from app.db.models import WeatherObservation, Village, Block, District
from app.schemas.schemas import WeatherObservationRead, WeatherForecastDay
from app.services.weather_service import weather_service
from typing import List, Dict, Any

router = APIRouter()

@router.get("/{location_id}", response_model=WeatherObservationRead)
def get_current_weather(location_id: int, db: Session = Depends(get_db)):
    obs = db.query(WeatherObservation).filter(
        WeatherObservation.village_id == location_id
    ).order_by(WeatherObservation.timestamp.desc()).first()

    if not obs:
        raise HTTPException(status_code=404, detail="Weather observation not found for location")
    return obs

@router.get("/{location_id}/forecast", response_model=List[WeatherForecastDay])
def get_14day_forecast(location_id: int, db: Session = Depends(get_db)):
    village = db.query(Village).filter(Village.id == location_id).first()
    if not village:
        raise HTTPException(status_code=404, detail="Village not found")
    
    obs = db.query(WeatherObservation).filter(
        WeatherObservation.village_id == location_id
    ).order_by(WeatherObservation.timestamp.desc()).first()

    base_temp = obs.temperature_c if obs else 31.0
    base_hum = obs.humidity_pct if obs else 76.0

    forecast_data = weather_service.generate_14day_forecast(
        base_temp=base_temp,
        base_humidity=base_hum,
        onset_doy=village.normal_onset_day_of_year
    )
    return forecast_data
