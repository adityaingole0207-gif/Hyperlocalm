from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.db.database import get_db
from app.db.models import Village, MonsoonOnsetRecord, MonsoonBreakRecord, HistoricalRainfall
from app.schemas.schemas import HistoricalComparisonRecord
from typing import List

router = APIRouter()

@router.get("/{location_id}", response_model=List[HistoricalComparisonRecord])
def get_historical_records(location_id: int, db: Session = Depends(get_db)):
    village = db.query(Village).filter(Village.id == location_id).first()
    if not village:
        raise HTTPException(status_code=404, detail="Village not found")

    onset_records = db.query(MonsoonOnsetRecord).filter(
        MonsoonOnsetRecord.village_id == location_id
    ).order_by(MonsoonOnsetRecord.year.asc()).all()

    break_records = db.query(MonsoonBreakRecord).filter(
        MonsoonBreakRecord.village_id == location_id
    ).all()

    rain_records = db.query(HistoricalRainfall).filter(
        HistoricalRainfall.village_id == location_id
    ).all()

    break_map = {}
    for b in break_records:
        if b.year not in break_map:
            break_map[b.year] = {"count": 0, "days": 0}
        break_map[b.year]["count"] += 1
        break_map[b.year]["days"] += b.duration_days

    rain_map = {r.year: r for r in rain_records}

    comparison_list = []
    for ons in onset_records:
        r_info = rain_map.get(ons.year)
        b_info = break_map.get(ons.year, {"count": 0, "days": 0})
        
        season_rain = r_info.rainfall_mm if r_info else 1050.0
        normal_rain = r_info.normal_mm if r_info else 1000.0
        anom = r_info.anomaly_pct if r_info else 5.0
        pred_error = abs(ons.predicted_onset_doy - ons.official_onset_doy)

        import datetime
        pred_dt = datetime.date(ons.year, 1, 1) + datetime.timedelta(days=ons.predicted_onset_doy - 1)
        norm_dt = datetime.date(ons.year, 1, 1) + datetime.timedelta(days=ons.normal_onset_doy - 1)

        comparison_list.append(HistoricalComparisonRecord(
            year=ons.year,
            official_onset_date=ons.official_onset_date,
            predicted_onset_date=pred_dt.strftime("%d %B"),
            normal_onset_date=norm_dt.strftime("%d %B"),
            deviation_days=ons.deviation_days,
            season_rainfall_mm=season_rain,
            normal_rainfall_mm=normal_rain,
            rainfall_anomaly_pct=anom,
            monsoon_break_count=b_info["count"],
            total_break_days=b_info["days"],
            prediction_error_days=pred_error
        ))

    return comparison_list
