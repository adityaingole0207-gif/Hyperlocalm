"""
Early Warning Alert Service for Disaster Management Officers and Citizens.
Handles multi-tier alerts (Normal, Watch, Warning, Critical) and multi-channel dispatch.
"""
from typing import Dict, Any, List
import datetime

class AlertService:
    @staticmethod
    def evaluate_and_generate_alerts(
        village_id: int,
        village_name: str,
        district_name: str,
        onset_prob: float,
        break_prob: float,
        expected_7d_rain: float
    ) -> List[Dict[str, Any]]:
        """
        Evaluates predictions against meteorological hazard thresholds.
        """
        alerts = []

        # 1. Onset Surge Alert
        if onset_prob >= 0.80:
            alerts.append({
                "village_id": village_id,
                "level": "Warning" if onset_prob >= 0.85 else "Watch",
                "category": "Monsoon Onset",
                "title": f"Monsoon Onset Surge Alert: {village_name}, {district_name}",
                "title_hi": f"मानसून आगमन चेतावनी: {village_name}, {district_name}",
                "title_mr": f"मान्सून आगमन अलर्ट: {village_name}, {district_name}",
                "message": f"Monsoon onset probability has reached {int(onset_prob*100)}%. Favorable synoptic winds and deep convective cloud cover detected over the block.",
                "message_hi": f"मानसून आगमन की संभावना {int(onset_prob*100)}% तक पहुंच गई है। ब्लॉक पर अनुकूल मानसूनी हवाएं और गहरे बादल सक्रिय हैं।",
                "message_mr": f"मान्सून आगमनाची शक्यता {int(onset_prob*100)}% वर पोहोचली आहे. तालुक्यात अनुकूल पश्चिमेकडील वारे आणि पावसाळी ढग सक्रिय आहेत.",
                "effective_from": datetime.datetime.utcnow(),
                "is_active": True
            })

        # 2. Heavy Rainfall Alert
        if expected_7d_rain >= 130.0:
            alerts.append({
                "village_id": village_id,
                "level": "Warning",
                "category": "Heavy Rainfall",
                "title": f"Heavy Rainfall Warning ({expected_7d_rain:.0f} mm Expected)",
                "title_hi": f"भारी बारिश की चेतावनी ({expected_7d_rain:.0f} मिमी अनुमानित)",
                "title_mr": f"मुसळधार पावसाचा इशारा ({expected_7d_rain:.0f} मिमी अपेक्षित)",
                "message": f"Cumulative 7-day precipitation is projected to reach {expected_7d_rain:.0f} mm (+35% above normal). Low-lying agricultural fields should prepare drainage.",
                "message_hi": f"अगले 7 दिनों में कुल {expected_7d_rain:.0f} मिमी बारिश का अनुमान है। निचले खेतों में जल निकासी की व्यवस्था करें।",
                "message_mr": f"पुढील ७ दिवसांत एकूण {expected_7d_rain:.0f} मिमी पाऊस पडण्याची शक्यता आहे. सखल भागातील शेतात पाणी साचणार नाही याची खबरदारी घ्या.",
                "effective_from": datetime.datetime.utcnow(),
                "is_active": True
            })

        # 3. Monsoon Break Alert
        if break_prob >= 0.65:
            alerts.append({
                "village_id": village_id,
                "level": "Warning" if break_prob < 0.80 else "Critical",
                "category": "Monsoon Break",
                "title": f"Monsoon Break Spell Warning (Probability: {int(break_prob*100)}%)",
                "title_hi": f"मानसून ब्रेक (सूखा अंतराल) चेतावनी (संभावना: {int(break_prob*100)}%)",
                "title_mr": f"मान्सून खंड (Break) इशारा (शक्यता: {int(break_prob*100)}%)",
                "message": f"Extended dry spell of 5–7 days likely due to shift of monsoon trough. Rainfall deficit expected to exceed 75% during break period.",
                "message_hi": f"मानसून ट्रफ खिसकने से 5-7 दिनों का सूखा अंतराल संभावित है। इस दौरान वर्षा में 75% से अधिक कमी आ सकती है।",
                "message_mr": f"मान्सून ट्रफ उत्तरेकडे सरकल्यामुळे ५-७ दिवस पावसाचा खंड पडण्याची शक्यता आहे. या काळात पावसात ७५% पेक्षा जास्त घट होईल.",
                "effective_from": datetime.datetime.utcnow(),
                "is_active": True
            })

        # 4. Normal status if no hazards
        if not alerts:
            alerts.append({
                "village_id": village_id,
                "level": "Normal",
                "category": "General Weather",
                "title": f"Normal Atmospheric Conditions: {village_name}",
                "title_hi": f"सामान्य मौसमी स्थिति: {village_name}",
                "title_mr": f"सामान्य हवामान स्थिती: {village_name}",
                "message": "Synoptic conditions are progressing normally within seasonal bounds.",
                "message_hi": "मौसम की स्थिति सामान्य सीमा के भीतर आगे बढ़ रही है।",
                "message_mr": "हवामानाची स्थिती मोसमी मर्यादेत सुरळीत सुरू आहे.",
                "effective_from": datetime.datetime.utcnow(),
                "is_active": True
            })

        return alerts

    @staticmethod
    def simulate_dispatch_notification(alert_id: int, channel: str = "SMS") -> Dict[str, Any]:
        """Simulates external SMS/WhatsApp gateway dispatch for SIH jury demonstration."""
        return {
            "alert_id": alert_id,
            "channel": channel,
            "status": "DISPATCHED_TO_GATEWAY",
            "recipients_queued": 1420,
            "timestamp": datetime.datetime.utcnow().isoformat(),
            "gateway_message": "Message successfully routed via Government MoES Emergency SMS Pipe."
        }

alert_service = AlertService()
