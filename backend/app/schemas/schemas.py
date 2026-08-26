from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field
from datetime import datetime

# Location Schemas
class VillageBase(BaseModel):
    id: int
    name: str
    name_hi: Optional[str] = None
    name_mr: Optional[str] = None
    pincode: Optional[str] = None
    latitude: float
    longitude: float
    elevation_m: float
    soil_type: str
    primary_crops: str
    normal_onset_date_str: str

class VillageRead(VillageBase):
    block_id: int
    class Config:
        from_attributes = True

class BlockRead(BaseModel):
    id: int
    district_id: int
    name: str
    latitude: float
    longitude: float
    elevation_m: float
    normal_onset_date_str: str
    villages: List[VillageRead] = []
    class Config:
        from_attributes = True

class DistrictRead(BaseModel):
    id: int
    state_id: int
    name: str
    code: Optional[str] = None
    latitude: float
    longitude: float
    normal_annual_rainfall_mm: float
    normal_onset_date_str: str
    blocks: List[BlockRead] = []
    class Config:
        from_attributes = True

class StateRead(BaseModel):
    id: int
    name: str
    code: str
    latitude: float
    longitude: float
    districts: List[DistrictRead] = []
    class Config:
        from_attributes = True

# Weather Schemas
class WeatherObservationRead(BaseModel):
    id: int
    village_id: int
    timestamp: datetime
    rainfall_mm: float
    temperature_c: float
    humidity_pct: float
    wind_speed_kmh: float
    wind_direction_deg: float
    u850_wind_ms: float
    v850_wind_ms: float
    surface_pressure_hpa: float
    olr_wm2: float
    soil_moisture_pct: float
    cloud_cover_pct: float
    class Config:
        from_attributes = True

class WeatherForecastDay(BaseModel):
    date_str: str
    day_name: str
    expected_rainfall_mm: float
    rainfall_probability_pct: int
    temp_max_c: float
    temp_min_c: float
    humidity_pct: int
    wind_speed_kmh: float
    condition: str
    icon_code: str

# Feature Attribution / Explainability
class FeatureAttribution(BaseModel):
    feature_name: str
    contribution_score: float  # e.g., 0.28 = +28%
    direction: str  # positive, negative
    description: str
    description_hi: Optional[str] = None
    description_mr: Optional[str] = None
    measured_value: str
    favorable_threshold: str

# Prediction Schemas
class PredictionRead(BaseModel):
    id: int
    village_id: int
    village_name: str
    district_name: str
    block_name: str
    prediction_date: datetime
    predicted_onset_date: str
    predicted_onset_window: str
    onset_probability: float
    confidence_score: float
    confidence_level: str
    days_until_onset: int
    difference_from_normal_days: int
    expected_onset_rainfall_mm: float
    expected_7day_rainfall_mm: float
    rainfall_anomaly_pct: float
    break_probability: float
    break_start_date: Optional[str] = None
    break_duration_days: int
    break_severity: str
    model_name: str
    is_simulated_demo: bool
    feature_attributions: List[FeatureAttribution] = []
    class Config:
        from_attributes = True

class PredictionRunRequest(BaseModel):
    village_id: int
    include_simulated_surge: Optional[bool] = False
    custom_u850: Optional[float] = None
    custom_olr: Optional[float] = None
    custom_humidity: Optional[float] = None

# Onset Details
class OnsetCurvePoint(BaseModel):
    date_str: str
    day_of_year: int
    cumulative_probability_pct: float
    rainfall_threshold_met: bool
    wind_threshold_met: bool
    olr_threshold_met: bool

class MonsoonOnsetAnalysis(BaseModel):
    village_id: int
    current_onset_status: str  # Pre-Onset, Onset Imminent, Onset Declared, Break Active
    predicted_onset_date: str
    predicted_onset_window: str
    days_until_onset: int
    onset_probability_pct: int
    confidence_score_pct: int
    confidence_level: str
    historical_average_date: str
    difference_days_text: str  # e.g. "2 days earlier than normal"
    onset_signals: Dict[str, Dict[str, Any]]
    probability_curve: List[OnsetCurvePoint]

# Monsoon Break Details
class MonsoonBreakAnalysis(BaseModel):
    village_id: int
    break_probability_pct: int
    break_status: str  # "Low Risk", "Watch", "Break Alert Active"
    expected_start_date: Optional[str]
    expected_duration_days: int
    duration_range_str: str  # e.g. "4–6 days"
    rainfall_reduction_pct: int
    severity: str  # "Normal", "Minor", "Moderate", "Severe"
    agricultural_impact: str
    agricultural_impact_hi: Optional[str]
    agricultural_impact_mr: Optional[str]
    soil_moisture_depletion_rate: str

# Alerts Schemas
class AlertBase(BaseModel):
    village_id: Optional[int] = None
    district_id: Optional[int] = None
    level: str  # Normal, Watch, Warning, Critical
    category: str
    title: str
    title_hi: Optional[str] = None
    title_mr: Optional[str] = None
    message: str
    message_hi: Optional[str] = None
    message_mr: Optional[str] = None

class AlertCreate(AlertBase):
    pass

class AlertRead(AlertBase):
    id: int
    effective_from: datetime
    is_active: bool
    created_at: datetime
    class Config:
        from_attributes = True

# Farmer Advisory Schemas
class AdvisoryRead(BaseModel):
    id: int
    village_id: int
    crop_name: str
    stage: str
    advisory_type: str
    title_en: str
    title_hi: str
    title_mr: str
    content_en: str
    content_hi: str
    content_mr: str
    action_item_en: Optional[str]
    action_item_hi: Optional[str]
    action_item_mr: Optional[str]
    priority: str
    created_at: datetime
    class Config:
        from_attributes = True

# Historical Analytics Schemas
class HistoricalComparisonRecord(BaseModel):
    year: int
    official_onset_date: str
    predicted_onset_date: str
    normal_onset_date: str
    deviation_days: int
    season_rainfall_mm: float
    normal_rainfall_mm: float
    rainfall_anomaly_pct: float
    monsoon_break_count: int
    total_break_days: int
    prediction_error_days: int

# Model Metric Schemas
class ModelMetricRead(BaseModel):
    id: int
    model_name: str
    accuracy: float
    precision: float
    recall: float
    f1_score: float
    mae_days: float
    rmse_days: float
    brier_score: float
    roc_auc: float
    evaluated_samples: int
    evaluated_at: datetime
    class Config:
        from_attributes = True

# Auth Schemas
class UserCreate(BaseModel):
    email: str
    password: str
    full_name: str
    role: Optional[str] = "FARMER"
    phone: Optional[str] = None
    preferred_language: Optional[str] = "en"
    assigned_village_id: Optional[int] = None

class UserLogin(BaseModel):
    email: str
    password: str

class UserRead(BaseModel):
    id: int
    email: str
    full_name: str
    role: str
    phone: Optional[str]
    preferred_language: str
    assigned_village_id: Optional[int]
    is_active: bool
    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str
    user: UserRead
