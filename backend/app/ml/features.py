"""
Feature Engineering Module for Hyperlocal Monsoon Onset and Break Prediction.
Implements IMD (India Meteorological Department) standard physical criteria
combined with ML spatio-temporal feature representations.
"""
from typing import Dict, Any, List
import numpy as np

def calculate_dew_point(temp_c: float, humidity_pct: float) -> float:
    """Magnus-Tetens formula approximation for dew point temperature."""
    a = 17.27
    b = 237.7
    alpha = ((a * temp_c) / (b + temp_c)) + np.log(max(humidity_pct, 1.0) / 100.0)
    return (b * alpha) / (a - alpha)

def extract_meteorological_features(
    rainfall_history: List[float],
    temp_c: float,
    humidity_pct: float,
    u850_ms: float,
    v850_ms: float,
    pressure_hpa: float,
    olr_wm2: float,
    soil_moisture_pct: float,
    day_of_year: int,
    latitude: float,
    elevation_m: float
) -> Dict[str, float]:
    """
    Extracts high-dimensional meteorological vector for ML Onset & Break detection.
    """
    # 1. Low-level Westerly Wind Kinetic Energy (U850 >= 15-20 knots / 7.7-10.3 m/s)
    wind_850_speed_ms = np.sqrt(u850_ms**2 + v850_ms**2)
    wind_850_speed_knots = wind_850_speed_ms * 1.94384
    westerly_surge_index = max(0.0, (u850_ms - 5.0) / 15.0)
    
    # 2. Cumulative Rainfall (3-day and 5-day persistence)
    rain_1d = rainfall_history[-1] if rainfall_history else 0.0
    rain_3d = sum(rainfall_history[-3:]) if len(rainfall_history) >= 3 else rain_1d * 3
    rain_5d = sum(rainfall_history[-5:]) if len(rainfall_history) >= 5 else rain_1d * 5
    
    # 3. IMD Criteria Compliance Score
    # IMD standard: >= 2.5mm for 2 consecutive days, U850 >= 15-20 knots, OLR <= 200 W/m2
    imd_rain_flag = 1.0 if rain_3d >= 7.5 else (0.5 if rain_1d >= 2.5 else 0.0)
    imd_wind_flag = 1.0 if wind_850_speed_knots >= 18.0 else (0.5 if wind_850_speed_knots >= 12.0 else 0.0)
    imd_olr_flag = 1.0 if olr_wm2 <= 200.0 else (0.5 if olr_wm2 <= 220.0 else 0.0)
    
    # 4. Thermodynamic Stability & Convective Potential
    dew_point = calculate_dew_point(temp_c, humidity_pct)
    dew_point_depression = max(0.0, temp_c - dew_point)
    moisture_flux_proxy = (humidity_pct / 100.0) * max(0.0, u850_ms)
    
    # 5. Soil Moisture Saturation Rate
    soil_saturation_rate = soil_moisture_pct / 100.0
    
    # 6. Pressure Anomaly (Monsoon trough deepening indicator)
    pressure_deficit_hpa = max(0.0, 1013.25 - pressure_hpa)
    
    # 7. Climatological Julian Day Delta (Maharashtra onset peak ~ June 8-15, DOY 159-166)
    climatology_center_doy = 162.0
    doy_distance = abs(day_of_year - climatology_center_doy)
    doy_decay_weight = np.exp(-0.5 * (doy_distance / 12.0)**2)

    return {
        "u850_wind_ms": float(u850_ms),
        "v850_wind_ms": float(v850_ms),
        "wind_850_speed_knots": float(wind_850_speed_knots),
        "westerly_surge_index": float(westerly_surge_index),
        "rain_1d_mm": float(rain_1d),
        "rain_3d_mm": float(rain_3d),
        "rain_5d_mm": float(rain_5d),
        "olr_wm2": float(olr_wm2),
        "humidity_pct": float(humidity_pct),
        "temperature_c": float(temp_c),
        "dew_point_c": float(dew_point),
        "dew_point_depression": float(dew_point_depression),
        "moisture_flux_proxy": float(moisture_flux_proxy),
        "soil_moisture_pct": float(soil_moisture_pct),
        "soil_saturation_rate": float(soil_saturation_rate),
        "surface_pressure_hpa": float(pressure_hpa),
        "pressure_deficit_hpa": float(pressure_deficit_hpa),
        "imd_rain_flag": float(imd_rain_flag),
        "imd_wind_flag": float(imd_wind_flag),
        "imd_olr_flag": float(imd_olr_flag),
        "day_of_year": float(day_of_year),
        "doy_decay_weight": float(doy_decay_weight),
        "elevation_m": float(elevation_m),
        "latitude": float(latitude)
    }
