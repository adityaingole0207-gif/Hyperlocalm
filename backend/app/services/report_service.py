"""
Meteorological & Disaster Preparedness Report Generator.
Generates structured JSON, CSV, and summary reports for local government authorities.
"""
from typing import Dict, Any
import datetime

class ReportService:
    @staticmethod
    def generate_officer_bulletin(
        village_name: str,
        district_name: str,
        block_name: str,
        prediction: Dict[str, Any],
        alerts: list
    ) -> Dict[str, Any]:
        return {
            "report_id": f"MOES-SIH26086-{datetime.datetime.utcnow().strftime('%Y%m%d%H%M%S')}",
            "title": f"Hyperlocal Monsoon Onset & Preparedness Bulletin: {block_name}, {district_name}",
            "issuing_authority": "Ministry of Earth Sciences / IMD AI-Hyperlocal Cell",
            "generation_time": datetime.datetime.utcnow().isoformat(),
            "location": {
                "village": village_name,
                "block": block_name,
                "district": district_name,
                "state": "Maharashtra"
            },
            "monsoon_onset_forecast": {
                "predicted_window": prediction.get("predicted_onset_window", "12–15 June 2026"),
                "onset_probability": f"{int(prediction.get('onset_probability', 0.84)*100)}%",
                "confidence_level": prediction.get("confidence_level", "High"),
                "expected_onset_rainfall": f"{prediction.get('expected_onset_rainfall_mm', 95.0)} mm",
                "days_until_onset": prediction.get("days_until_onset", 5)
            },
            "monsoon_break_risk": {
                "break_probability": f"{int(prediction.get('break_probability', 0.25)*100)}%",
                "severity": prediction.get("break_severity", "Low"),
                "start_date": prediction.get("break_start_date") or "No active break expected in 10-day window"
            },
            "active_alerts_count": len(alerts),
            "preparedness_recommendations": [
                "1. Direct local agricultural officers (Krishi Sahayaks) to disseminate sowing advisories.",
                "2. Clear municipal and rural drainage choke points prior to projected onset window.",
                "3. Ensure seed banks and fertilizer distribution centers have adequate buffer stock.",
                "4. Monitor local reservoir inflow gauges as 72h onset rain may exceed 80 mm."
            ]
        }

report_service = ReportService()
