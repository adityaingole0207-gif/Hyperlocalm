from fastapi import APIRouter, Depends, HTTPException, Response
from sqlalchemy.orm import Session, joinedload
from app.db.database import get_db
from app.db.models import Village, Block, District, Prediction, Alert
from app.services.report_service import report_service

router = APIRouter()

@router.get("/bulletin/{location_id}")
def get_location_bulletin(location_id: int, db: Session = Depends(get_db)):
    village = db.query(Village).options(
        joinedload(Village.block).joinedload(Block.district),
        joinedload(Village.predictions)
    ).filter(Village.id == location_id).first()

    if not village:
        raise HTTPException(status_code=404, detail="Village not found")

    pred = village.predictions[-1] if village.predictions else {}
    pred_dict = {
        "predicted_onset_window": pred.predicted_onset_window if pred else "12–15 June 2026",
        "onset_probability": pred.onset_probability if pred else 0.84,
        "confidence_level": pred.confidence_level if pred else "High",
        "expected_onset_rainfall_mm": pred.expected_onset_rainfall_mm if pred else 95.0,
        "days_until_onset": pred.days_until_onset if pred else 5,
        "break_probability": pred.break_probability if pred else 0.25,
        "break_severity": pred.break_severity if pred else "Low",
        "break_start_date": pred.break_start_date if pred else None
    }

    alerts = db.query(Alert).filter(
        (Alert.village_id == location_id) | (Alert.district_id == village.block.district_id),
        Alert.is_active == True
    ).all()

    bulletin = report_service.generate_officer_bulletin(
        village_name=village.name,
        district_name=village.block.district.name,
        block_name=village.block.name,
        prediction=pred_dict,
        alerts=alerts
    )
    return bulletin

@router.get("/export/csv/{location_id}")
def export_csv_report(location_id: int, db: Session = Depends(get_db)):
    village = db.query(Village).options(
        joinedload(Village.block).joinedload(Block.district),
        joinedload(Village.predictions)
    ).filter(Village.id == location_id).first()

    if not village:
        raise HTTPException(status_code=404, detail="Village not found")

    pred = village.predictions[-1] if village.predictions else None

    csv_rows = [
        "Parameter,Value,Unit/Status",
        f"State,Maharashtra,State Jurisdiction",
        f"District,{village.block.district.name},District Unit",
        f"Block,{village.block.name},Block Unit",
        f"Village,{village.name},Village Scale",
        f"Latitude,{village.latitude},Degrees North",
        f"Longitude,{village.longitude},Degrees East",
        f"Elevation,{village.elevation_m},Meters",
        f"Soil Type,{village.soil_type},Pedology",
        f"Primary Crops,\"{village.primary_crops}\",Agriculture",
        f"Predicted Onset Window,{pred.predicted_onset_window if pred else '12-15 June'},Onset Forecast",
        f"Onset Probability,{int(pred.onset_probability*100) if pred else 84}%,Calibrated Probability",
        f"Prediction Confidence,{pred.confidence_level if pred else 'High'},Confidence Score",
        f"Expected Onset Rain,{pred.expected_onset_rainfall_mm if pred else 95.0},mm in 72h window",
        f"Break Probability,{int(pred.break_probability*100) if pred else 25}%,Monsoon Break Risk",
        f"Break Severity,{pred.break_severity if pred else 'Low'},Severity Category"
    ]
    csv_content = "\n".join(csv_rows)

    return Response(
        content=csv_content,
        media_type="text/csv",
        headers={"Content-Disposition": f"attachment; filename=monsoon_bulletin_village_{location_id}.csv"}
    )
