import datetime
from sqlalchemy import (
    Column, Integer, String, Float, Boolean, DateTime, Date,
    ForeignKey, Text, Index
)
from sqlalchemy.orm import relationship
from app.db.database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), unique=True, index=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    full_name = Column(String(255), nullable=False)
    role = Column(String(50), default="FARMER", index=True)  # FARMER, OFFICER, ADMIN
    phone = Column(String(20), nullable=True)
    preferred_language = Column(String(10), default="en")  # en, hi, mr
    assigned_village_id = Column(Integer, nullable=True)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

class State(Base):
    __tablename__ = "states"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), unique=True, nullable=False)
    code = Column(String(10), unique=True, nullable=False)
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    
    districts = relationship("District", back_populates="state", cascade="all, delete-orphan")

class District(Base):
    __tablename__ = "districts"

    id = Column(Integer, primary_key=True, index=True)
    state_id = Column(Integer, ForeignKey("states.id"), nullable=False, index=True)
    name = Column(String(100), nullable=False, index=True)
    code = Column(String(20), nullable=True)
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    normal_annual_rainfall_mm = Column(Float, default=1100.0)
    normal_onset_day_of_year = Column(Integer, default=161)  # June 10
    normal_onset_date_str = Column(String(50), default="10 June")
    
    state = relationship("State", back_populates="districts")
    blocks = relationship("Block", back_populates="district", cascade="all, delete-orphan")

class Block(Base):
    __tablename__ = "blocks"

    id = Column(Integer, primary_key=True, index=True)
    district_id = Column(Integer, ForeignKey("districts.id"), nullable=False, index=True)
    name = Column(String(100), nullable=False, index=True)
    code = Column(String(20), nullable=True)
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    elevation_m = Column(Float, default=560.0)
    normal_onset_day_of_year = Column(Integer, default=162)
    normal_onset_date_str = Column(String(50), default="11 June")
    
    district = relationship("District", back_populates="blocks")
    villages = relationship("Village", back_populates="block", cascade="all, delete-orphan")

class Village(Base):
    __tablename__ = "villages"

    id = Column(Integer, primary_key=True, index=True)
    block_id = Column(Integer, ForeignKey("blocks.id"), nullable=False, index=True)
    name = Column(String(100), nullable=False, index=True)
    name_hi = Column(String(100), nullable=True)
    name_mr = Column(String(100), nullable=True)
    pincode = Column(String(10), nullable=True, index=True)
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    elevation_m = Column(Float, default=550.0)
    soil_type = Column(String(50), default="Black Cotton (Regur)")
    primary_crops = Column(String(200), default="Soybean, Cotton, Sugarcane, Onion")
    normal_onset_date_str = Column(String(50), default="12 June")
    normal_onset_day_of_year = Column(Integer, default=163)

    block = relationship("Block", back_populates="villages")
    weather_observations = relationship("WeatherObservation", back_populates="village", cascade="all, delete-orphan")
    predictions = relationship("Prediction", back_populates="village", cascade="all, delete-orphan")
    alerts = relationship("Alert", back_populates="village", cascade="all, delete-orphan")
    advisories = relationship("FarmerAdvisory", back_populates="village", cascade="all, delete-orphan")

# Indexes for fast spatial/location queries
Index("idx_village_lat_lon", Village.latitude, Village.longitude)
Index("idx_district_lat_lon", District.latitude, District.longitude)

class WeatherObservation(Base):
    __tablename__ = "weather_observations"

    id = Column(Integer, primary_key=True, index=True)
    village_id = Column(Integer, ForeignKey("villages.id"), nullable=False, index=True)
    timestamp = Column(DateTime, nullable=False, index=True)
    rainfall_mm = Column(Float, default=0.0)
    temperature_c = Column(Float, nullable=False)
    humidity_pct = Column(Float, nullable=False)
    wind_speed_kmh = Column(Float, nullable=False)
    wind_direction_deg = Column(Float, default=240.0)  # 240 = WSW monsoon wind
    u850_wind_ms = Column(Float, default=12.5)  # 850 hPa Zonal Westerly wind
    v850_wind_ms = Column(Float, default=4.2)   # 850 hPa Meridional wind
    surface_pressure_hpa = Column(Float, default=1006.0)
    olr_wm2 = Column(Float, default=210.0)  # Outgoing Longwave Radiation (<200 = deep convection)
    soil_moisture_pct = Column(Float, default=32.0)
    cloud_cover_pct = Column(Float, default=65.0)

    village = relationship("Village", back_populates="weather_observations")

Index("idx_weather_village_time", WeatherObservation.village_id, WeatherObservation.timestamp)

class HistoricalRainfall(Base):
    __tablename__ = "historical_rainfall"

    id = Column(Integer, primary_key=True, index=True)
    village_id = Column(Integer, ForeignKey("villages.id"), nullable=False, index=True)
    year = Column(Integer, nullable=False, index=True)
    month = Column(Integer, nullable=False)
    day = Column(Integer, nullable=False)
    rainfall_mm = Column(Float, default=0.0)
    normal_mm = Column(Float, default=0.0)
    cumulative_season_mm = Column(Float, default=0.0)
    anomaly_pct = Column(Float, default=0.0)

class MonsoonOnsetRecord(Base):
    __tablename__ = "monsoon_onset"

    id = Column(Integer, primary_key=True, index=True)
    village_id = Column(Integer, ForeignKey("villages.id"), nullable=False, index=True)
    year = Column(Integer, nullable=False, index=True)
    official_onset_date = Column(String(50), nullable=False)
    official_onset_doy = Column(Integer, nullable=False)
    predicted_onset_doy = Column(Integer, nullable=False)
    normal_onset_doy = Column(Integer, nullable=False)
    deviation_days = Column(Integer, default=0)
    total_onset_rainfall_3day_mm = Column(Float, default=65.0)

class MonsoonBreakRecord(Base):
    __tablename__ = "monsoon_breaks"

    id = Column(Integer, primary_key=True, index=True)
    village_id = Column(Integer, ForeignKey("villages.id"), nullable=False, index=True)
    year = Column(Integer, nullable=False, index=True)
    start_date = Column(String(50), nullable=False)
    end_date = Column(String(50), nullable=False)
    duration_days = Column(Integer, nullable=False)
    rainfall_deficit_pct = Column(Float, default=85.0)
    severity = Column(String(50), default="Moderate")  # Minor, Moderate, Severe

class Prediction(Base):
    __tablename__ = "predictions"

    id = Column(Integer, primary_key=True, index=True)
    village_id = Column(Integer, ForeignKey("villages.id"), nullable=False, index=True)
    prediction_date = Column(DateTime, default=datetime.datetime.utcnow, index=True)
    
    # Onset Outputs
    predicted_onset_date = Column(String(50), nullable=False)
    predicted_onset_window = Column(String(100), nullable=False)  # e.g., "12–15 June 2026"
    onset_probability = Column(Float, nullable=False)             # 0.0 - 1.0 (e.g. 0.84 = 84%)
    confidence_score = Column(Float, nullable=False)              # 0.0 - 1.0
    confidence_level = Column(String(20), default="High")         # Low, Medium, High
    days_until_onset = Column(Integer, default=5)
    difference_from_normal_days = Column(Integer, default=-2)     # -2 = 2 days earlier
    
    # Expected Rainfall
    expected_onset_rainfall_mm = Column(Float, default=95.0)
    expected_7day_rainfall_mm = Column(Float, default=142.0)
    rainfall_anomaly_pct = Column(Float, default=15.0)
    
    # Break Outputs
    break_probability = Column(Float, default=0.25)
    break_start_date = Column(String(50), nullable=True)
    break_duration_days = Column(Integer, default=0)
    break_severity = Column(String(50), default="Low")
    
    # Technical & Explainability
    model_name = Column(String(100), default="Ensemble (RF + XGBoost + Physics-Guided)")
    is_simulated_demo = Column(Boolean, default=True)
    feature_attributions_json = Column(Text, nullable=True)  # JSON string of SHAP/feature drivers

    village = relationship("Village", back_populates="predictions")

class Alert(Base):
    __tablename__ = "alerts"

    id = Column(Integer, primary_key=True, index=True)
    village_id = Column(Integer, ForeignKey("villages.id"), nullable=True, index=True)
    district_id = Column(Integer, ForeignKey("districts.id"), nullable=True, index=True)
    level = Column(String(20), default="Watch")  # Normal (Green), Watch (Yellow), Warning (Orange), Critical (Red)
    category = Column(String(50), default="Monsoon Onset")  # Onset, Break, Heavy Rain, Dry Spell
    title = Column(String(255), nullable=False)
    title_hi = Column(String(255), nullable=True)
    title_mr = Column(String(255), nullable=True)
    message = Column(Text, nullable=False)
    message_hi = Column(Text, nullable=True)
    message_mr = Column(Text, nullable=True)
    effective_from = Column(DateTime, default=datetime.datetime.utcnow)
    effective_until = Column(DateTime, nullable=True)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    village = relationship("Village", back_populates="alerts")

class FarmerAdvisory(Base):
    __tablename__ = "advisories"

    id = Column(Integer, primary_key=True, index=True)
    village_id = Column(Integer, ForeignKey("villages.id"), nullable=False, index=True)
    crop_name = Column(String(100), default="Soybean")  # Soybean, Cotton, Rice, Sugarcane, Onion, Pulses
    stage = Column(String(100), default="Pre-sowing & Land Preparation")
    advisory_type = Column(String(50), default="Sowing")  # Sowing, Irrigation, Drainage, Fertilizer, Plant Protection
    
    # Multilingual content
    title_en = Column(String(255), nullable=False)
    title_hi = Column(String(255), nullable=False)
    title_mr = Column(String(255), nullable=False)
    
    content_en = Column(Text, nullable=False)
    content_hi = Column(Text, nullable=False)
    content_mr = Column(Text, nullable=False)
    
    action_item_en = Column(String(255), nullable=True)
    action_item_hi = Column(String(255), nullable=True)
    action_item_mr = Column(String(255), nullable=True)
    
    priority = Column(String(20), default="HIGH")  # HIGH, MEDIUM, LOW
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    village = relationship("Village", back_populates="advisories")

class ModelMetric(Base):
    __tablename__ = "model_metrics"

    id = Column(Integer, primary_key=True, index=True)
    model_name = Column(String(100), nullable=False, index=True)
    accuracy = Column(Float, nullable=False)
    precision = Column(Float, nullable=False)
    recall = Column(Float, nullable=False)
    f1_score = Column(Float, nullable=False)
    mae_days = Column(Float, nullable=False)
    rmse_days = Column(Float, nullable=False)
    brier_score = Column(Float, nullable=False)
    roc_auc = Column(Float, nullable=False)
    evaluated_samples = Column(Integer, default=1250)
    evaluated_at = Column(DateTime, default=datetime.datetime.utcnow)
