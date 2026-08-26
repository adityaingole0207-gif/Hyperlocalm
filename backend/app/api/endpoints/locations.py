from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session, joinedload
from typing import List, Optional
from app.db.database import get_db
from app.db.models import State, District, Block, Village
from app.schemas.schemas import StateRead, DistrictRead, BlockRead, VillageRead

router = APIRouter()

@router.get("/states", response_model=List[StateRead])
def get_states(db: Session = Depends(get_db)):
    return db.query(State).all()

@router.get("/districts", response_model=List[DistrictRead])
def get_districts(state_id: Optional[int] = None, db: Session = Depends(get_db)):
    query = db.query(District).options(joinedload(District.blocks).joinedload(Block.villages))
    if state_id:
        query = query.filter(District.state_id == state_id)
    return query.all()

@router.get("/blocks", response_model=List[BlockRead])
def get_blocks(district_id: Optional[int] = None, db: Session = Depends(get_db)):
    query = db.query(Block).options(joinedload(Block.villages))
    if district_id:
        query = query.filter(Block.district_id == district_id)
    return query.all()

@router.get("/villages", response_model=List[VillageRead])
def get_villages(block_id: Optional[int] = None, db: Session = Depends(get_db)):
    query = db.query(Village)
    if block_id:
        query = query.filter(Village.block_id == block_id)
    return query.all()

@router.get("/hierarchy")
def get_location_hierarchy(db: Session = Depends(get_db)):
    """Returns the full hierarchical geographical dataset for client-side drill-down."""
    states = db.query(State).options(
        joinedload(State.districts).joinedload(District.blocks).joinedload(Block.villages)
    ).all()
    
    result = []
    for state in states:
        s_dict = {
            "id": state.id,
            "name": state.name,
            "code": state.code,
            "latitude": state.latitude,
            "longitude": state.longitude,
            "districts": []
        }
        for dist in state.districts:
            d_dict = {
                "id": dist.id,
                "name": dist.name,
                "code": dist.code,
                "latitude": dist.latitude,
                "longitude": dist.longitude,
                "normal_annual_rainfall_mm": dist.normal_annual_rainfall_mm,
                "normal_onset_date_str": dist.normal_onset_date_str,
                "blocks": []
            }
            for blk in dist.blocks:
                b_dict = {
                    "id": blk.id,
                    "name": blk.name,
                    "latitude": blk.latitude,
                    "longitude": blk.longitude,
                    "elevation_m": blk.elevation_m,
                    "normal_onset_date_str": blk.normal_onset_date_str,
                    "villages": []
                }
                for vil in blk.villages:
                    v_dict = {
                        "id": vil.id,
                        "name": vil.name,
                        "name_hi": vil.name_hi,
                        "name_mr": vil.name_mr,
                        "pincode": vil.pincode,
                        "latitude": vil.latitude,
                        "longitude": vil.longitude,
                        "elevation_m": vil.elevation_m,
                        "soil_type": vil.soil_type,
                        "primary_crops": vil.primary_crops,
                        "normal_onset_date_str": vil.normal_onset_date_str
                    }
                    b_dict["villages"].append(v_dict)
                d_dict["blocks"].append(b_dict)
            s_dict["districts"].append(d_dict)
        result.append(s_dict)
    return result

@router.get("/village/{village_id}", response_model=VillageRead)
def get_village_by_id(village_id: int, db: Session = Depends(get_db)):
    village = db.query(Village).filter(Village.id == village_id).first()
    if not village:
        raise HTTPException(status_code=404, detail="Village not found")
    return village

@router.get("/search")
def search_locations(q: str = Query(..., min_length=2), db: Session = Depends(get_db)):
    """Fast search for districts, blocks, or villages matching user query."""
    villages = db.query(Village).options(joinedload(Village.block).joinedload(Block.district)).filter(
        (Village.name.ilike(f"%{q}%")) |
        (Village.name_hi.ilike(f"%{q}%")) |
        (Village.name_mr.ilike(f"%{q}%")) |
        (Village.pincode.ilike(f"%{q}%"))
    ).limit(15).all()

    results = []
    for v in villages:
        results.append({
            "village_id": v.id,
            "village_name": v.name,
            "village_name_hi": v.name_hi,
            "village_name_mr": v.name_mr,
            "pincode": v.pincode,
            "block_id": v.block.id,
            "block_name": v.block.name,
            "district_id": v.block.district.id,
            "district_name": v.block.district.name,
            "latitude": v.latitude,
            "longitude": v.longitude
        })
    return results
