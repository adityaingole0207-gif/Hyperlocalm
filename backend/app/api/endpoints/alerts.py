from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from app.db.database import get_db
from app.db.models import Alert, Village
from app.schemas.schemas import AlertRead, AlertCreate
from app.services.alert_service import alert_service
from typing import List, Optional

router = APIRouter()

@router.get("", response_model=List[AlertRead])
def get_all_alerts(level: Optional[str] = None, db: Session = Depends(get_db)):
    query = db.query(Alert).filter(Alert.is_active == True)
    if level:
        query = query.filter(Alert.level == level)
    return query.order_by(Alert.created_at.desc()).all()

@router.get("/{location_id}", response_model=List[AlertRead])
def get_alerts_for_location(location_id: int, db: Session = Depends(get_db)):
    village = db.query(Village).filter(Village.id == location_id).first()
    if not village:
        raise HTTPException(status_code=404, detail="Village not found")

    alerts = db.query(Alert).filter(
        (Alert.village_id == location_id) | (Alert.district_id == village.block.district_id),
        Alert.is_active == True
    ).order_by(Alert.created_at.desc()).all()

    return alerts

@router.post("/create", response_model=AlertRead)
def create_custom_alert(payload: AlertCreate, db: Session = Depends(get_db)):
    alert_obj = Alert(
        village_id=payload.village_id,
        district_id=payload.district_id,
        level=payload.level,
        category=payload.category,
        title=payload.title,
        title_hi=payload.title_hi or payload.title,
        title_mr=payload.title_mr or payload.title,
        message=payload.message,
        message_hi=payload.message_hi or payload.message,
        message_mr=payload.message_mr or payload.message,
        is_active=True
    )
    db.add(alert_obj)
    db.commit()
    db.refresh(alert_obj)
    return alert_obj

@router.post("/{alert_id}/dispatch")
def dispatch_alert_to_sms(alert_id: int, channel: str = Query("SMS"), db: Session = Depends(get_db)):
    alert = db.query(Alert).filter(Alert.id == alert_id).first()
    if not alert:
        raise HTTPException(status_code=404, detail="Alert not found")
    
    return alert_service.simulate_dispatch_notification(alert_id=alert.id, channel=channel)
