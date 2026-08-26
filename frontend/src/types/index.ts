export type RoleType = 'FARMER' | 'OFFICER' | 'ADMIN';
export type LanguageType = 'en' | 'hi' | 'mr';

export interface Village {
  id: number;
  block_id: number;
  name: string;
  name_hi?: string;
  name_mr?: string;
  pincode?: string;
  latitude: number;
  longitude: number;
  elevation_m: number;
  soil_type: string;
  primary_crops: string;
  normal_onset_date_str: string;
}

export interface Block {
  id: number;
  district_id: number;
  name: string;
  latitude: number;
  longitude: number;
  elevation_m: number;
  normal_onset_date_str: string;
  villages: Village[];
}

export interface District {
  id: number;
  state_id: number;
  name: string;
  code?: string;
  latitude: number;
  longitude: number;
  normal_annual_rainfall_mm: number;
  normal_onset_date_str: string;
  blocks: Block[];
}

export interface StateLocation {
  id: number;
  name: string;
  code: string;
  latitude: number;
  longitude: number;
  districts: District[];
}

export interface WeatherObservation {
  id: number;
  village_id: number;
  timestamp: string;
  rainfall_mm: number;
  temperature_c: number;
  humidity_pct: number;
  wind_speed_kmh: number;
  wind_direction_deg: number;
  u850_wind_ms: number;
  v850_wind_ms: number;
  surface_pressure_hpa: number;
  olr_wm2: number;
  soil_moisture_pct: number;
  cloud_cover_pct: number;
}

export interface WeatherForecastDay {
  date_str: string;
  day_name: string;
  expected_rainfall_mm: number;
  rainfall_probability_pct: number;
  temp_max_c: number;
  temp_min_c: number;
  humidity_pct: number;
  wind_speed_kmh: number;
  condition: string;
  icon_code: string;
}

export interface FeatureAttribution {
  feature_name: string;
  contribution_score: number;
  direction: 'positive' | 'negative';
  description: string;
  description_hi?: string;
  description_mr?: string;
  measured_value: string;
  favorable_threshold: string;
}

export interface PredictionData {
  id: number;
  village_id: number;
  village_name: string;
  district_name: string;
  block_name: string;
  prediction_date: string;
  predicted_onset_date: string;
  predicted_onset_window: string;
  onset_probability: number;
  confidence_score: number;
  confidence_level: string;
  days_until_onset: number;
  difference_from_normal_days: number;
  expected_onset_rainfall_mm: number;
  expected_7day_rainfall_mm: number;
  rainfall_anomaly_pct: number;
  break_probability: number;
  break_start_date?: string;
  break_duration_days: number;
  break_severity: string;
  model_name: string;
  is_simulated_demo: boolean;
  feature_attributions: FeatureAttribution[];
}

export interface AlertItem {
  id: number;
  village_id?: number;
  district_id?: number;
  level: 'Normal' | 'Watch' | 'Warning' | 'Critical';
  category: string;
  title: string;
  title_hi?: string;
  title_mr?: string;
  message: string;
  message_hi?: string;
  message_mr?: string;
  effective_from: string;
  is_active: boolean;
}

export interface FarmerAdvisoryItem {
  id: number;
  village_id: number;
  crop_name: string;
  stage: string;
  advisory_type: string;
  title_en: string;
  title_hi: string;
  title_mr: string;
  content_en: string;
  content_hi: string;
  content_mr: string;
  action_item_en?: string;
  action_item_hi?: string;
  action_item_mr?: string;
  priority: string;
  created_at: string;
}

export interface HistoricalRecord {
  year: number;
  official_onset_date: string;
  predicted_onset_date: string;
  normal_onset_date: string;
  deviation_days: number;
  season_rainfall_mm: number;
  normal_rainfall_mm: number;
  rainfall_anomaly_pct: number;
  monsoon_break_count: number;
  total_break_days: number;
  prediction_error_days: number;
}

export interface ModelMetricItem {
  id: number;
  model_name: string;
  accuracy: number;
  precision: number;
  recall: number;
  f1_score: number;
  mae_days: number;
  rmse_days: number;
  brier_score: number;
  roc_auc: number;
  evaluated_samples: number;
}

export interface MapFeatureProperties {
  village_id: number;
  village_name: string;
  village_name_hi?: string;
  village_name_mr?: string;
  block_name: string;
  district_name: string;
  elevation_m: number;
  soil_type: string;
  primary_crops: string;
  onset_probability: number;
  onset_probability_pct: number;
  break_probability: number;
  break_probability_pct: number;
  break_severity: string;
  predicted_onset_window: string;
  confidence_level: string;
  expected_7day_rainfall_mm: number;
  rainfall_anomaly_pct: number;
  current_rainfall_mm: number;
  normal_onset_str: string;
}
