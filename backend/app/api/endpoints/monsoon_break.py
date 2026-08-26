from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session, joinedload
from app.db.database import get_db
from app.db.models import Village, Prediction
from app.schemas.schemas import MonsoonBreakAnalysis

router = APIRouter()

@router.get("/{location_id}", response_model=MonsoonBreakAnalysis)
def get_monsoon_break_analysis(location_id: int, db: Session = Depends(get_db)):
    village = db.query(Village).options(
        joinedload(Village.predictions)
    ).filter(Village.id == location_id).first()

    if not village:
        raise HTTPException(status_code=404, detail="Village not found")

    pred = village.predictions[-1] if village.predictions else None
    break_prob = pred.break_probability if pred else 0.28
    severity = pred.break_severity if pred else "Low"
    duration = pred.break_duration_days if pred else 0
    start_date = pred.break_start_date if pred else None

    if break_prob >= 0.70:
        status_str = "Break Warning Active"
        impact_en = "Critical reduction in root-zone soil moisture. Rain-dependent crops (Soybean, Cotton) face vegetative moisture stress. Initiate protective irrigation."
        impact_hi = "मिट्टी की नमी में तीव्र गिरावट। सोयाबीन और कपास की फसलों पर प्रभाव संभव। संरक्षित सिंचाई शुरू करें।"
        impact_mr = "मातीतील ओलाव्यात तीव्र घट. सोयाबीन आणि कापूस पिकांवर ताण येण्याची शक्यता. संरक्षित सिंचनाची सोय करा."
        depletion = "High (-4.5% soil moisture per day)"
        reduction_pct = 82
        duration_str = f"{duration}–{duration+2} days"
    elif break_prob >= 0.40:
        status_str = "Break Watch"
        impact_en = "Moderate dry spell possible in mid-monsoon. Monitor soil moisture and prepare mulching."
        impact_hi = "मध्य मानसून में मध्यम सूखा अंतराल संभव। नमी संरक्षण के लिए मल्चिंग तैयार रखें।"
        impact_mr = "मध्य मान्सूनमध्ये मध्यम पावसाचा खंड संभवतो. ओलावा टिकवण्यासाठी आच्छादनाची तयारी ठेवा."
        depletion = "Moderate (-2.5% soil moisture per day)"
        reduction_pct = 55
        duration_str = "3–5 days"
    else:
        status_str = "Low Risk (Normal Monsoon Active)"
        impact_en = "Regular active monsoon spells continue. No immediate moisture stress observed."
        impact_hi = "सक्रिय मानसून जारी रहेगा। नमी का कोई तात्कालिक तनाव नहीं है।"
        impact_mr = "सक्रिय मान्सून सुरू राहील. ओलाव्याचा कोणताही तात्काळ ताण नाही."
        depletion = "Low / Recharging (+1.2% per day)"
        reduction_pct = 15
        duration_str = "0–2 days"

    return MonsoonBreakAnalysis(
        village_id=village.id,
        break_probability_pct=int(break_prob * 100),
        break_status=status_str,
        expected_start_date=start_date,
        expected_duration_days=duration,
        duration_range_str=duration_str,
        rainfall_reduction_pct=reduction_pct,
        severity=severity,
        agricultural_impact=impact_en,
        agricultural_impact_hi=impact_hi,
        agricultural_impact_mr=impact_mr,
        soil_moisture_depletion_rate=depletion
    )
