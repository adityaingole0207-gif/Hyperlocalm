from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from app.db.database import get_db
from app.db.models import FarmerAdvisory, Village
from app.schemas.schemas import AdvisoryRead
from typing import List, Optional

router = APIRouter()

@router.get("/{location_id}", response_model=List[AdvisoryRead])
def get_farmer_advisories(
    location_id: int,
    crop_name: Optional[str] = None,
    advisory_type: Optional[str] = None,
    db: Session = Depends(get_db)
):
    village = db.query(Village).filter(Village.id == location_id).first()
    if not village:
        raise HTTPException(status_code=404, detail="Village not found")

    query = db.query(FarmerAdvisory).filter(FarmerAdvisory.village_id == location_id)
    if crop_name:
        query = query.filter(FarmerAdvisory.crop_name.ilike(f"%{crop_name}%"))
    if advisory_type:
        query = query.filter(FarmerAdvisory.advisory_type == advisory_type)

    advisories = query.order_by(FarmerAdvisory.id.asc()).all()
    return advisories
