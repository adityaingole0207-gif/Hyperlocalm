"""
Explainable AI (XAI) Module for Hyperlocal Monsoon Predictions.
Calculates normalized feature contributions and localized human-readable explanations.
"""
from typing import Dict, List, Any
import numpy as np

def compute_feature_attributions(feature_dict: Dict[str, float]) -> List[Dict[str, Any]]:
    """
    Computes explainability factors showing how each meteorological driver
    influences the monsoon onset and break prediction.
    """
    u850 = feature_dict.get("u850_wind_ms", 12.0)
    wind_knots = u850 * 1.94384
    olr = feature_dict.get("olr_wm2", 205.0)
    humidity = feature_dict.get("humidity_pct", 75.0)
    soil_moisture = feature_dict.get("soil_moisture_pct", 35.0)
    rain_3d = feature_dict.get("rain_3d_mm", 15.0)
    pressure = feature_dict.get("surface_pressure_hpa", 1005.0)

    # Calculate contribution weights
    w_u850 = np.clip((u850 - 6.0) / 14.0, -0.4, 0.4)
    w_olr = np.clip((240.0 - olr) / 70.0, -0.35, 0.35)
    w_hum = np.clip((humidity - 60.0) / 35.0, -0.3, 0.3)
    w_rain = np.clip((rain_3d - 5.0) / 30.0, -0.25, 0.25)
    w_soil = np.clip((soil_moisture - 20.0) / 40.0, -0.2, 0.2)
    w_pres = np.clip((1010.0 - pressure) / 12.0, -0.2, 0.2)

    total_abs = abs(w_u850) + abs(w_olr) + abs(w_hum) + abs(w_rain) + abs(w_soil) + abs(w_pres) + 1e-6

    attributions = [
        {
            "feature_name": "Low-level Westerly Wind Surge (850 hPa)",
            "contribution_score": round(float(abs(w_u850) / total_abs), 2),
            "direction": "positive" if w_u850 >= 0 else "negative",
            "description": f"Strong Arabian Sea westerlies at {wind_knots:.1f} knots accelerate onset flow.",
            "description_hi": f"अरब सागर से {wind_knots:.1f} नॉट्स की तेज़ पछुआ हवाएं मानसून के आगमन को गति दे रही हैं।",
            "description_mr": f"अरबी समुद्रातून {wind_knots:.1f} नॉट्सचे जोरदार पश्चिमेकडील वारे मान्सून आगमनाला गती देत आहेत.",
            "measured_value": f"{wind_knots:.1f} knots ({u850:.1f} m/s)",
            "favorable_threshold": ">= 18.0 knots"
        },
        {
            "feature_name": "Deep Convective Cloud Cover (OLR)",
            "contribution_score": round(float(abs(w_olr) / total_abs), 2),
            "direction": "positive" if w_olr >= 0 else "negative",
            "description": f"Outgoing Longwave Radiation at {olr:.0f} W/m² indicates strong convective thunderstorm activity.",
            "description_hi": f"आउटगोइंग लॉन्गवेव रेडिएशन ({olr:.0f} W/m²) गहरे मानसूनी बादलों की सक्रियता दर्शाता है।",
            "description_mr": f"बाहेर पडणारे लहरी किरणोत्सर्जन ({olr:.0f} W/m²) खोल मान्सून ढगांची सक्रियता दर्शवते.",
            "measured_value": f"{olr:.0f} W/m²",
            "favorable_threshold": "<= 200 W/m²"
        },
        {
            "feature_name": "Atmospheric Moisture & Relative Humidity",
            "contribution_score": round(float(abs(w_hum) / total_abs), 2),
            "direction": "positive" if w_hum >= 0 else "negative",
            "description": f"Sustained boundary layer humidity at {humidity:.0f}% maintains cloud build-up.",
            "description_hi": f"हवा में {humidity:.0f}% आर्द्रता मानसूनी बादलों के निर्माण को बनाए रखती है।",
            "description_mr": f"हवेतील {humidity:.0f}% आर्द्रता मान्सून ढग टिकवून ठेवण्यास मदत करते.",
            "measured_value": f"{humidity:.0f}%",
            "favorable_threshold": ">= 75%"
        },
        {
            "feature_name": "Rainfall Persistence (3-day cumulative)",
            "contribution_score": round(float(abs(w_rain) / total_abs), 2),
            "direction": "positive" if w_rain >= 0 else "negative",
            "description": f"Recent 3-day rainfall of {rain_3d:.1f} mm satisfies IMD wetting criteria.",
            "description_hi": f"पिछले 3 दिनों में {rain_3d:.1f} मिमी बारिश आईएमडी के आगमन मानकों को पूरा करती है।",
            "description_mr": f"गेल्या ३ दिवसांत {rain_3d:.1f} मिमी पाऊस आयएमडीच्या निकषांची पूर्तता करतो.",
            "measured_value": f"{rain_3d:.1f} mm",
            "favorable_threshold": ">= 7.5 mm"
        },
        {
            "feature_name": "Soil Moisture Saturation",
            "contribution_score": round(float(abs(w_soil) / total_abs), 2),
            "direction": "positive" if w_soil >= 0 else "negative",
            "description": f"Soil moisture at {soil_moisture:.0f}% indicates good pre-monsoon root-zone charging.",
            "description_hi": f"मिट्टी में {soil_moisture:.0f}% नमी बुवाई की तैयारी के लिए उपयुक्त है।",
            "description_mr": f"मातीतील {soil_moisture:.0f}% ओलावा पेरणीपूर्व जमिनीच्या तयारीसाठी चांगला आहे.",
            "measured_value": f"{soil_moisture:.0f}%",
            "favorable_threshold": ">= 30%"
        }
    ]

    # Sort descending by contribution score
    attributions.sort(key=lambda x: x["contribution_score"], reverse=True)
    return attributions
