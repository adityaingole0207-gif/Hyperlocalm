import {
  StateLocation, WeatherObservation, WeatherForecastDay,
  PredictionData, AlertItem, FarmerAdvisoryItem, HistoricalRecord,
  ModelMetricItem
} from '../types';

const API_BASE = '/api/v1';

export const apiService = {
  // 1. Locations
  async getLocationHierarchy(): Promise<StateLocation[]> {
    try {
      const res = await fetch(`${API_BASE}/locations/hierarchy`);
      if (!res.ok) throw new Error("Failed to fetch location hierarchy");
      return await res.json();
    } catch (e) {
      console.warn("Using fallback hierarchy:", e);
      return getFallbackHierarchy();
    }
  },

  // 2. Current Weather
  async getWeather(villageId: number): Promise<WeatherObservation> {
    try {
      const res = await fetch(`${API_BASE}/weather/${villageId}`);
      if (!res.ok) throw new Error("Failed to fetch weather");
      return await res.json();
    } catch (e) {
      console.warn("Using fallback weather:", e);
      return getFallbackWeather(villageId);
    }
  },

  // 3. 14-Day Forecast
  async getForecast(villageId: number): Promise<WeatherForecastDay[]> {
    try {
      const res = await fetch(`${API_BASE}/weather/${villageId}/forecast`);
      if (!res.ok) throw new Error("Failed to fetch forecast");
      return await res.json();
    } catch (e) {
      console.warn("Using fallback forecast:", e);
      return getFallbackForecast();
    }
  },

  // 4. Prediction
  async getPrediction(villageId: number): Promise<PredictionData> {
    try {
      const res = await fetch(`${API_BASE}/prediction/${villageId}`);
      if (!res.ok) throw new Error("Failed to fetch prediction");
      return await res.json();
    } catch (e) {
      console.warn("Using fallback prediction:", e);
      return getFallbackPrediction(villageId);
    }
  },

  // 5. Run Prediction Interactive
  async runPrediction(
    villageId: number,
    surge: boolean = false,
    customParams?: { u850?: number; olr?: number; hum?: number }
  ): Promise<PredictionData> {
    try {
      const res = await fetch(`${API_BASE}/prediction/run`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          village_id: villageId,
          include_simulated_surge: surge,
          custom_u850: customParams?.u850,
          custom_olr: customParams?.olr,
          custom_humidity: customParams?.hum
        })
      });
      if (!res.ok) throw new Error("Failed to run prediction");
      return await res.json();
    } catch (e) {
      console.warn("Using fallback run prediction:", e);
      const base = getFallbackPrediction(villageId);
      if (surge) {
        base.onset_probability = 0.92;
        base.confidence_score = 0.94;
        base.expected_onset_rainfall_mm = 125.0;
        base.difference_from_normal_days = -3;
      }
      return base;
    }
  },

  // 6. Map Layers GeoJSON
  async getMapLayers(): Promise<any> {
    try {
      const res = await fetch(`${API_BASE}/prediction/map-layers`);
      if (!res.ok) throw new Error("Failed to fetch map layers");
      return await res.json();
    } catch (e) {
      console.warn("Using fallback map layers:", e);
      return getFallbackMapLayers();
    }
  },

  // 7. Onset Details
  async getOnsetDetails(villageId: number): Promise<any> {
    try {
      const res = await fetch(`${API_BASE}/onset/${villageId}`);
      if (!res.ok) throw new Error("Failed to fetch onset details");
      return await res.json();
    } catch (e) {
      return getFallbackOnsetDetails(villageId);
    }
  },

  // 8. Monsoon Break Details
  async getMonsoonBreakDetails(villageId: number): Promise<any> {
    try {
      const res = await fetch(`${API_BASE}/monsoon-break/${villageId}`);
      if (!res.ok) throw new Error("Failed to fetch break details");
      return await res.json();
    } catch (e) {
      return getFallbackBreakDetails(villageId);
    }
  },

  // 9. Alerts
  async getAlerts(villageId: number): Promise<AlertItem[]> {
    try {
      const res = await fetch(`${API_BASE}/alerts/${villageId}`);
      if (!res.ok) throw new Error("Failed to fetch alerts");
      return await res.json();
    } catch (e) {
      return getFallbackAlerts();
    }
  },

  // 10. Farmer Advisories
  async getAdvisories(villageId: number, crop?: string): Promise<FarmerAdvisoryItem[]> {
    try {
      const url = crop ? `${API_BASE}/advisory/${villageId}?crop_name=${encodeURIComponent(crop)}` : `${API_BASE}/advisory/${villageId}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch advisories");
      return await res.json();
    } catch (e) {
      return getFallbackAdvisories(crop);
    }
  },

  // 11. Historical Comparison
  async getHistorical(villageId: number): Promise<HistoricalRecord[]> {
    try {
      const res = await fetch(`${API_BASE}/historical/${villageId}`);
      if (!res.ok) throw new Error("Failed to fetch historical data");
      return await res.json();
    } catch (e) {
      return getFallbackHistorical();
    }
  },

  // 12. Model Metrics
  async getModelMetrics(): Promise<ModelMetricItem[]> {
    try {
      const res = await fetch(`${API_BASE}/model/metrics`);
      if (!res.ok) throw new Error("Failed to fetch model metrics");
      return await res.json();
    } catch (e) {
      return getFallbackModelMetrics();
    }
  },

  // 13. Detailed Benchmarks (Confusion Matrix, XAI Importance)
  async getDetailedBenchmarks(): Promise<any> {
    try {
      const res = await fetch(`${API_BASE}/model/detailed-benchmarks`);
      if (!res.ok) throw new Error("Failed to fetch benchmarks");
      return await res.json();
    } catch (e) {
      return getFallbackDetailedBenchmarks();
    }
  },

  // 14. Dispatch SMS
  async dispatchSmsAlert(alertId: number): Promise<any> {
    try {
      const res = await fetch(`${API_BASE}/alerts/${alertId}/dispatch`, { method: 'POST' });
      return await res.json();
    } catch (e) {
      return { status: "DISPATCHED_SIMULATED", recipients: 1420 };
    }
  }
};

// ================= Fallback Data Generators =================
function getFallbackHierarchy(): StateLocation[] {
  return [
    {
      id: 1,
      name: "Maharashtra",
      code: "MH",
      latitude: 19.7515,
      longitude: 75.7139,
      districts: [
        {
          id: 1,
          state_id: 1,
          name: "Pune",
          code: "PUN",
          latitude: 18.5204,
          longitude: 73.8567,
          normal_annual_rainfall_mm: 1150.0,
          normal_onset_date_str: "10 June",
          blocks: [
            {
              id: 1,
              district_id: 1,
              name: "Haveli",
              latitude: 18.5100,
              longitude: 73.8900,
              elevation_m: 560.0,
              normal_onset_date_str: "10 June",
              villages: [
                {
                  id: 1,
                  block_id: 1,
                  name: "Wagholi",
                  name_hi: "वाघोली",
                  name_mr: "वाघोली",
                  pincode: "412207",
                  latitude: 18.5804,
                  longitude: 73.9808,
                  elevation_m: 565.0,
                  soil_type: "Medium Black (Regur)",
                  primary_crops: "Soybean, Vegetables, Onion",
                  normal_onset_date_str: "10 June"
                },
                {
                  id: 2,
                  block_id: 1,
                  name: "Shivajinagar",
                  name_hi: "शिवाजीनगर",
                  name_mr: "शिवाजीनगर",
                  pincode: "411005",
                  latitude: 18.5314,
                  longitude: 73.8446,
                  elevation_m: 550.0,
                  soil_type: "Alluvial Clay",
                  primary_crops: "Floriculture, Pulses",
                  normal_onset_date_str: "10 June"
                }
              ]
            },
            {
              id: 2,
              district_id: 1,
              name: "Baramati",
              latitude: 18.1517,
              longitude: 74.5771,
              elevation_m: 538.0,
              normal_onset_date_str: "11 June",
              villages: [
                {
                  id: 3,
                  block_id: 2,
                  name: "Malegaon Khurd",
                  name_hi: "मालेगांव खुर्द",
                  name_mr: "मालेगाव खुर्द",
                  pincode: "413115",
                  latitude: 18.1400,
                  longitude: 74.5400,
                  elevation_m: 540.0,
                  soil_type: "Deep Black",
                  primary_crops: "Sugarcane, Cotton, Soybean",
                  normal_onset_date_str: "11 June"
                }
              ]
            }
          ]
        },
        {
          id: 2,
          state_id: 1,
          name: "Nashik",
          code: "NSK",
          latitude: 19.9975,
          longitude: 73.7898,
          normal_annual_rainfall_mm: 980.0,
          normal_onset_date_str: "11 June",
          blocks: [
            {
              id: 3,
              district_id: 2,
              name: "Niphad",
              latitude: 20.0767,
              longitude: 74.1089,
              elevation_m: 569.0,
              normal_onset_date_str: "11 June",
              villages: [
                {
                  id: 4,
                  block_id: 3,
                  name: "Pimpalgaon Baswant",
                  name_hi: "पिंपलगांव बसवंत",
                  name_mr: "पिंपळगाव बसवंत",
                  pincode: "422209",
                  latitude: 20.1700,
                  longitude: 73.9800,
                  elevation_m: 570.0,
                  soil_type: "Rich Black",
                  primary_crops: "Grapes, Onion, Tomato",
                  normal_onset_date_str: "11 June"
                }
              ]
            }
          ]
        },
        {
          id: 3,
          state_id: 1,
          name: "Nagpur",
          code: "NGP",
          latitude: 21.1458,
          longitude: 79.0882,
          normal_annual_rainfall_mm: 1160.0,
          normal_onset_date_str: "13 June",
          blocks: [
            {
              id: 4,
              district_id: 3,
              name: "Saoner",
              latitude: 21.3833,
              longitude: 78.9167,
              elevation_m: 310.0,
              normal_onset_date_str: "13 June",
              villages: [
                {
                  id: 5,
                  block_id: 4,
                  name: "Parseoni",
                  name_hi: "पारशिवनी",
                  name_mr: "पारशिवनी",
                  pincode: "441105",
                  latitude: 21.3800,
                  longitude: 79.1700,
                  elevation_m: 305.0,
                  soil_type: "Black Cotton",
                  primary_crops: "Cotton, Soybean, Orange",
                  normal_onset_date_str: "13 June"
                }
              ]
            }
          ]
        },
        {
          id: 4,
          state_id: 1,
          name: "Kolhapur",
          code: "KOP",
          latitude: 16.7050,
          longitude: 74.2433,
          normal_annual_rainfall_mm: 1850.0,
          normal_onset_date_str: "07 June",
          blocks: [
            {
              id: 5,
              district_id: 4,
              name: "Karveer",
              latitude: 16.6800,
              longitude: 74.2200,
              elevation_m: 570.0,
              normal_onset_date_str: "07 June",
              villages: [
                {
                  id: 6,
                  block_id: 5,
                  name: "Uchgaon",
                  name_hi: "उचगांव",
                  name_mr: "उचगाव",
                  pincode: "416005",
                  latitude: 16.6900,
                  longitude: 74.2800,
                  elevation_m: 575.0,
                  soil_type: "Lateritic Red-Black",
                  primary_crops: "Sugarcane, Rice, Groundnut",
                  normal_onset_date_str: "07 June"
                }
              ]
            }
          ]
        },
        {
          id: 5,
          state_id: 1,
          name: "Ratnagiri",
          code: "RTN",
          latitude: 16.9902,
          longitude: 73.3120,
          normal_annual_rainfall_mm: 3100.0,
          normal_onset_date_str: "06 June",
          blocks: [
            {
              id: 6,
              district_id: 5,
              name: "Chiplun",
              latitude: 17.5323,
              longitude: 73.5186,
              elevation_m: 34.0,
              normal_onset_date_str: "06 June",
              villages: [
                {
                  id: 7,
                  block_id: 6,
                  name: "Khed Road Village",
                  name_hi: "खेड रोड गांव",
                  name_mr: "खेड रोड गाव",
                  pincode: "415605",
                  latitude: 17.5800,
                  longitude: 73.5400,
                  elevation_m: 35.0,
                  soil_type: "Coastal Laterite",
                  primary_crops: "Rice, Alphonso Mango, Cashew",
                  normal_onset_date_str: "06 June"
                }
              ]
            }
          ]
        }
      ]
    }
  ];
}

function getFallbackWeather(villageId: number): WeatherObservation {
  return {
    id: 1,
    village_id: villageId,
    timestamp: new Date().toISOString(),
    rainfall_mm: 8.4,
    temperature_c: 31.6,
    humidity_pct: 82,
    wind_speed_kmh: 24.2,
    wind_direction_deg: 245,
    u850_wind_ms: 13.8,
    v850_wind_ms: 4.6,
    surface_pressure_hpa: 1005.2,
    olr_wm2: 194,
    soil_moisture_pct: 38,
    cloud_cover_pct: 78
  };
}

function getFallbackForecast(): WeatherForecastDay[] {
  return [
    { date_str: "10 Jun", day_name: "Wed", expected_rainfall_mm: 4.2, rainfall_probability_pct: 45, temp_max_c: 33.2, temp_min_c: 24.5, humidity_pct: 75, wind_speed_kmh: 18.5, condition: "Scattered Clouds", icon_code: "cloud-sun" },
    { date_str: "11 Jun", day_name: "Thu", expected_rainfall_mm: 12.8, rainfall_probability_pct: 68, temp_max_c: 32.0, temp_min_c: 23.8, humidity_pct: 80, wind_speed_kmh: 22.0, condition: "Pre-monsoon Showers", icon_code: "cloud-rain" },
    { date_str: "12 Jun", day_name: "Fri", expected_rainfall_mm: 36.5, rainfall_probability_pct: 88, temp_max_c: 29.5, temp_min_c: 22.4, humidity_pct: 88, wind_speed_kmh: 28.5, condition: "Heavy Monsoon Downpour", icon_code: "cloud-rain-heavy" },
    { date_str: "13 Jun", day_name: "Sat", expected_rainfall_mm: 42.0, rainfall_probability_pct: 92, temp_max_c: 28.8, temp_min_c: 22.0, humidity_pct: 92, wind_speed_kmh: 31.0, condition: "Persistent Monsoon Rain", icon_code: "cloud-rain-heavy" },
    { date_str: "14 Jun", day_name: "Sun", expected_rainfall_mm: 28.4, rainfall_probability_pct: 84, temp_max_c: 29.0, temp_min_c: 22.2, humidity_pct: 89, wind_speed_kmh: 26.0, condition: "Moderate to Heavy Rain", icon_code: "cloud-rain" },
    { date_str: "15 Jun", day_name: "Mon", expected_rainfall_mm: 16.2, rainfall_probability_pct: 72, temp_max_c: 30.1, temp_min_c: 23.0, humidity_pct: 82, wind_speed_kmh: 20.5, condition: "Intermittent Rain", icon_code: "cloud-rain" },
    { date_str: "16 Jun", day_name: "Tue", expected_rainfall_mm: 11.5, rainfall_probability_pct: 65, temp_max_c: 30.8, temp_min_c: 23.4, humidity_pct: 79, wind_speed_kmh: 19.0, condition: "Scattered Showers", icon_code: "cloud-sun" }
  ];
}

function getFallbackPrediction(villageId: number): PredictionData {
  return {
    id: 1,
    village_id: villageId,
    village_name: "Wagholi",
    district_name: "Pune",
    block_name: "Haveli",
    prediction_date: new Date().toISOString(),
    predicted_onset_date: "12 June",
    predicted_onset_window: "12–15 June 2026",
    onset_probability: 0.84,
    confidence_score: 0.88,
    confidence_level: "High",
    days_until_onset: 5,
    difference_from_normal_days: -2,
    expected_onset_rainfall_mm: 95.0,
    expected_7day_rainfall_mm: 142.0,
    rainfall_anomaly_pct: 18.0,
    break_probability: 0.28,
    break_start_date: "14 July",
    break_duration_days: 5,
    break_severity: "Low",
    model_name: "MoES Hyperlocal Ensemble (Random Forest + Gradient Boosting + IMD Heuristics)",
    is_simulated_demo: true,
    feature_attributions: [
      {
        feature_name: "Low-level Westerly Wind Surge (850 hPa)",
        contribution_score: 0.28,
        direction: "positive",
        description: "Strong Arabian Sea westerlies at 26.8 knots accelerate onset flow.",
        description_hi: "अरब सागर से 26.8 नॉट्स की तेज़ पछुआ हवाएं मानसून आगमन को गति दे रही हैं।",
        description_mr: "अरबी समुद्रातून २६.८ नॉट्सचे जोरदार पश्चिमेकडील वारे मान्सून आगमनाला गती देत आहेत.",
        measured_value: "26.8 knots (13.8 m/s)",
        favorable_threshold: ">= 18.0 knots"
      },
      {
        feature_name: "Deep Convective Cloud Cover (OLR)",
        contribution_score: 0.22,
        direction: "positive",
        description: "Outgoing Longwave Radiation at 194 W/m² indicates strong convective thunderstorm activity.",
        description_hi: "आउटगोइंग लॉन्गवेव रेडिएशन (194 W/m²) गहरे मानसूनी बादलों की सक्रियता दर्शाता है।",
        description_mr: "बाहेर पडणारे लहरी किरणोत्सर्जन (१९४ W/m²) खोल मान्सून ढगांची सक्रियता दर्शवते.",
        measured_value: "194 W/m²",
        favorable_threshold: "<= 200 W/m²"
      },
      {
        feature_name: "Atmospheric Moisture & Relative Humidity",
        contribution_score: 0.19,
        direction: "positive",
        description: "Sustained boundary layer humidity at 82% maintains cloud build-up.",
        description_hi: "हवा में 82% आर्द्रता मानसूनी बादलों के निर्माण को बनाए रखती है।",
        description_mr: "हवेतील ८२% आर्द्रता मान्सून ढग टिकवून ठेवण्यास मदत करते.",
        measured_value: "82%",
        favorable_threshold: ">= 75%"
      },
      {
        feature_name: "Rainfall Persistence (3-day cumulative)",
        contribution_score: 0.16,
        direction: "positive",
        description: "Recent 3-day rainfall of 18.5 mm satisfies IMD wetting criteria.",
        description_hi: "पिछले 3 दिनों में 18.5 मिमी बारिश आईएमडी के आगमन मानकों को पूरा करती है।",
        description_mr: "गेल्या ३ दिवसांत १८.५ मिमी पाऊस आयएमडीच्या निकषांची पूर्तता करतो.",
        measured_value: "18.5 mm",
        favorable_threshold: ">= 7.5 mm"
      },
      {
        feature_name: "Soil Moisture Saturation",
        contribution_score: 0.15,
        direction: "positive",
        description: "Soil moisture at 38% indicates good pre-monsoon root-zone charging.",
        description_hi: "मिट्टी में 38% नमी बुवाई की तैयारी के लिए उपयुक्त है।",
        description_mr: "मातीतील ३८% ओलावा पेरणीपूर्व जमिनीच्या तयारीसाठी चांगला आहे.",
        measured_value: "38%",
        favorable_threshold: ">= 30%"
      }
    ]
  };
}

function getFallbackMapLayers(): any {
  return {
    type: "FeatureCollection",
    features: [
      {
        type: "Feature",
        geometry: { type: "Point", coordinates: [73.9808, 18.5804] },
        properties: {
          village_id: 1, village_name: "Wagholi", block_name: "Haveli", district_name: "Pune",
          onset_probability: 0.84, onset_probability_pct: 84, break_probability: 0.28, break_probability_pct: 28,
          break_severity: "Low", predicted_onset_window: "12–15 June 2026", confidence_level: "High",
          expected_7day_rainfall_mm: 142.0, rainfall_anomaly_pct: 18.0, current_rainfall_mm: 8.4,
          normal_onset_str: "10 June", elevation_m: 565.0, soil_type: "Medium Black", primary_crops: "Soybean, Onion"
        }
      },
      {
        type: "Feature",
        geometry: { type: "Point", coordinates: [73.8446, 18.5314] },
        properties: {
          village_id: 2, village_name: "Shivajinagar", block_name: "Haveli", district_name: "Pune",
          onset_probability: 0.82, onset_probability_pct: 82, break_probability: 0.26, break_probability_pct: 26,
          break_severity: "Low", predicted_onset_window: "12–15 June 2026", confidence_level: "High",
          expected_7day_rainfall_mm: 135.0, rainfall_anomaly_pct: 15.0, current_rainfall_mm: 7.8,
          normal_onset_str: "10 June", elevation_m: 550.0, soil_type: "Alluvial Clay", primary_crops: "Floriculture"
        }
      },
      {
        type: "Feature",
        geometry: { type: "Point", coordinates: [74.5400, 18.1400] },
        properties: {
          village_id: 3, village_name: "Malegaon Khurd", block_name: "Baramati", district_name: "Pune",
          onset_probability: 0.79, onset_probability_pct: 79, break_probability: 0.35, break_probability_pct: 35,
          break_severity: "Moderate", predicted_onset_window: "13–16 June 2026", confidence_level: "High",
          expected_7day_rainfall_mm: 110.0, rainfall_anomaly_pct: 12.0, current_rainfall_mm: 5.2,
          normal_onset_str: "11 June", elevation_m: 540.0, soil_type: "Deep Black", primary_crops: "Sugarcane, Cotton"
        }
      },
      {
        type: "Feature",
        geometry: { type: "Point", coordinates: [73.9800, 20.1700] },
        properties: {
          village_id: 4, village_name: "Pimpalgaon Baswant", block_name: "Niphad", district_name: "Nashik",
          onset_probability: 0.81, onset_probability_pct: 81, break_probability: 0.31, break_probability_pct: 31,
          break_severity: "Low", predicted_onset_window: "13–16 June 2026", confidence_level: "High",
          expected_7day_rainfall_mm: 120.0, rainfall_anomaly_pct: 14.0, current_rainfall_mm: 6.5,
          normal_onset_str: "11 June", elevation_m: 570.0, soil_type: "Rich Black", primary_crops: "Grapes, Onion"
        }
      },
      {
        type: "Feature",
        geometry: { type: "Point", coordinates: [79.1700, 21.3800] },
        properties: {
          village_id: 5, village_name: "Parseoni", block_name: "Saoner", district_name: "Nagpur",
          onset_probability: 0.77, onset_probability_pct: 77, break_probability: 0.42, break_probability_pct: 42,
          break_severity: "Moderate", predicted_onset_window: "15–18 June 2026", confidence_level: "Medium",
          expected_7day_rainfall_mm: 128.0, rainfall_anomaly_pct: 10.0, current_rainfall_mm: 5.8,
          normal_onset_str: "13 June", elevation_m: 305.0, soil_type: "Black Cotton", primary_crops: "Cotton, Soybean"
        }
      },
      {
        type: "Feature",
        geometry: { type: "Point", coordinates: [74.2800, 16.6900] },
        properties: {
          village_id: 6, village_name: "Uchgaon", block_name: "Karveer", district_name: "Kolhapur",
          onset_probability: 0.93, onset_probability_pct: 93, break_probability: 0.18, break_probability_pct: 18,
          break_severity: "Low", predicted_onset_window: "08–11 June 2026", confidence_level: "High",
          expected_7day_rainfall_mm: 185.0, rainfall_anomaly_pct: 22.0, current_rainfall_mm: 16.2,
          normal_onset_str: "07 June", elevation_m: 575.0, soil_type: "Lateritic Red-Black", primary_crops: "Sugarcane, Rice"
        }
      },
      {
        type: "Feature",
        geometry: { type: "Point", coordinates: [73.5400, 17.5800] },
        properties: {
          village_id: 7, village_name: "Khed Road Village", block_name: "Chiplun", district_name: "Ratnagiri",
          onset_probability: 0.95, onset_probability_pct: 95, break_probability: 0.15, break_probability_pct: 15,
          break_severity: "Low", predicted_onset_window: "06–09 June 2026", confidence_level: "High",
          expected_7day_rainfall_mm: 240.0, rainfall_anomaly_pct: 25.0, current_rainfall_mm: 28.5,
          normal_onset_str: "06 June", elevation_m: 35.0, soil_type: "Coastal Laterite", primary_crops: "Rice, Mango"
        }
      }
    ]
  };
}

function getFallbackOnsetDetails(villageId: number): any {
  return {
    village_id: villageId,
    current_onset_status: "Onset Imminent",
    predicted_onset_date: "12 June",
    predicted_onset_window: "12–15 June 2026",
    days_until_onset: 5,
    onset_probability_pct: 84,
    confidence_score_pct: 88,
    confidence_level: "High",
    historical_average_date: "10 June",
    difference_days_text: "2 days earlier than normal",
    onset_signals: {
      low_level_westerlies: { name: "850 hPa Westerly Wind Surge", value: "26.8 knots", threshold: ">= 18.0 knots", is_met: true, impact: "Strong Arabian Sea moisture influx" },
      convective_olr: { name: "Deep Convective Cloudiness (OLR)", value: "194 W/m²", threshold: "<= 200 W/m²", is_met: true, impact: "Active monsoon convective cluster" },
      rainfall_persistence: { name: "IMD Wetting Criteria", value: "18.5 mm", threshold: ">= 2.5 mm for 2 days", is_met: true, impact: "Widespread soaking rain across grid" },
      atmospheric_humidity: { name: "Boundary Layer Humidity", value: "82%", threshold: ">= 75%", is_met: true, impact: "High column water vapor supporting precipitation" }
    },
    probability_curve: [
      { date_str: "02 Jun", day_of_year: 153, cumulative_probability_pct: 8.2, rainfall_threshold_met: false, wind_threshold_met: false, olr_threshold_met: false },
      { date_str: "04 Jun", day_of_year: 155, cumulative_probability_pct: 18.5, rainfall_threshold_met: false, wind_threshold_met: false, olr_threshold_met: false },
      { date_str: "06 Jun", day_of_year: 157, cumulative_probability_pct: 32.4, rainfall_threshold_met: false, wind_threshold_met: true, olr_threshold_met: false },
      { date_str: "08 Jun", day_of_year: 159, cumulative_probability_pct: 54.0, rainfall_threshold_met: true, wind_threshold_met: true, olr_threshold_met: true },
      { date_str: "10 Jun", day_of_year: 161, cumulative_probability_pct: 72.8, rainfall_threshold_met: true, wind_threshold_met: true, olr_threshold_met: true },
      { date_str: "12 Jun", day_of_year: 163, cumulative_probability_pct: 84.0, rainfall_threshold_met: true, wind_threshold_met: true, olr_threshold_met: true },
      { date_str: "14 Jun", day_of_year: 165, cumulative_probability_pct: 92.5, rainfall_threshold_met: true, wind_threshold_met: true, olr_threshold_met: true },
      { date_str: "16 Jun", day_of_year: 167, cumulative_probability_pct: 96.8, rainfall_threshold_met: true, wind_threshold_met: true, olr_threshold_met: true }
    ]
  };
}

function getFallbackBreakDetails(villageId: number): any {
  return {
    village_id: villageId,
    break_probability_pct: 28,
    break_status: "Low Risk (Normal Monsoon Active)",
    expected_start_date: "14 July",
    expected_duration_days: 5,
    duration_range_str: "4–6 days",
    rainfall_reduction_pct: 20,
    severity: "Low",
    agricultural_impact: "Regular active monsoon spells continue. No immediate moisture stress observed.",
    agricultural_impact_hi: "सक्रिय मानसून जारी रहेगा। नमी का कोई तात्कालिक तनाव नहीं है।",
    agricultural_impact_mr: "सक्रिय मान्सून सुरू राहील. ओलाव्याचा कोणताही तात्काळ ताण नाही.",
    soil_moisture_depletion_rate: "Low / Recharging (+1.2% per day)"
  };
}

function getFallbackAlerts(): AlertItem[] {
  return [
    {
      id: 1,
      level: "Warning",
      category: "Monsoon Onset",
      title: "Monsoon Onset Surge Alert: Pune Block",
      title_hi: "मानसून आगमन चेतावनी: पुणे ब्लॉक",
      title_mr: "मान्सून आगमन अलर्ट: पुणे तालुका",
      message: "Monsoon onset probability has increased to 84%. Strong westerly winds at 26.8 knots detected.",
      message_hi: "मानसून आगमन की संभावना 84% तक पहुंच गई है। अरब सागर से तेज़ पछुआ हवाएं सक्रिय हैं।",
      message_mr: "मान्सून आगमनाची शक्यता ८४% वर पोहोचली आहे. २६.८ नॉट्सचे जोरदार पश्चिमेकडील वारे सुरू आहेत.",
      effective_from: new Date().toISOString(),
      is_active: true
    },
    {
      id: 2,
      level: "Watch",
      category: "Heavy Rainfall",
      title: "Heavy Rainfall Expected in 72h Window",
      title_hi: "72 घंटों में भारी बारिश का अनुमान",
      title_mr: "७२ तासांत मुसळधार पावसाचा अंदाज",
      message: "Cumulative rainfall may exceed 95 mm during onset surge. Clear field drainage channels.",
      message_hi: "आगमन अवधि में कुल वर्षा 95 मिमी से अधिक हो सकती है। खेतों की जल निकासी नालियां साफ रखें।",
      message_mr: "मान्सून सुरुवातीला ९५ मिमी पेक्षा जास्त पाऊस संभवतो. शेतातील पाण्याचा निचरा मोकळा ठेवा.",
      effective_from: new Date().toISOString(),
      is_active: true
    }
  ];
}

function getFallbackAdvisories(crop?: string): FarmerAdvisoryItem[] {
  return [
    {
      id: 1,
      village_id: 1,
      crop_name: "Soybean",
      stage: "Land Preparation & Sowing Window",
      advisory_type: "Sowing",
      priority: "HIGH",
      title_en: "Optimal Sowing Window Approaching for Soybean",
      title_hi: "सोयाबीन के लिए उपयुक्त बुवाई का समय निकट है",
      title_mr: "सोयाबीन पिकासाठी पेरणीचा योग्य काळ जवळ येत आहे",
      content_en: "High monsoon onset probability detected (84%). Ensure seed treatment with Rhizobium/Trichoderma. Proceed with sowing once soil receives at least 75 mm of cumulative rainfall.",
      content_hi: "मानसून आगमन की उच्च संभावना (84%) है। राइजोबियम/ट्राइकोडर्मा से बीज उपचार पूरा करें। जब खेत में कम से कम 75 मिमी बारिश हो जाए, तब बुवाई करें।",
      content_mr: "मान्सून आगमनाची दाट शक्यता (८४%) आहे. रायझोबियम किंवा ट्रायकोडर्माने बीजप्रक्रिया करा. जमिनीत किमान ७५ मिमी पाऊस पडल्यावरच पेरणी करा.",
      action_item_en: "Complete seed treatment & wait for 75mm soaking rain.",
      action_item_hi: "बीज उपचार पूरा करें और 75 मिमी बारिश होने का इंतजार करें।",
      action_item_mr: "बीजप्रक्रिया पूर्ण करा आणि ७५ मिमी ओल येईपर्यंत थांबा.",
      created_at: new Date().toISOString()
    },
    {
      id: 2,
      village_id: 1,
      crop_name: "Cotton",
      stage: "Field Water Management",
      advisory_type: "Drainage",
      priority: "HIGH",
      title_en: "Heavy Rainfall Expected: Clear Field Drainage",
      title_hi: "भारी वर्षा का अनुमान: खेतों से जल निकासी सुनिश्चित करें",
      title_mr: "मुसळधार पावसाचा अंदाज: शेतातून पाण्याचा निचरा करा",
      content_en: "Intense rainfall (95 mm) is forecast in the onset window. Clear drainage channels to prevent waterlogging in young seedlings.",
      content_hi: "आगमन अवधि में भारी वर्षा (95 मिमी) की संभावना है। खेतों में पानी जमा होने से रोकने के लिए नालियां साफ रखें।",
      content_mr: "मान्सून सुरुवातीला मुसळधार पावसाचा (९५ मिमी) अंदाज आहे. शेतात पाणी साचू नये म्हणून निचरा चर स्वच्छ ठेवा.",
      action_item_en: "Avoid irrigation and clear drainage channels.",
      action_item_hi: "सिंचाई न करें और जल निकासी नालियां खुली रखें।",
      action_item_mr: "पाणी देणे टाळा आणि शेतातील निचरा चर स्वच्छ करा.",
      created_at: new Date().toISOString()
    }
  ];
}

function getFallbackHistorical(): HistoricalRecord[] {
  return [
    { year: 2016, official_onset_date: "08 June", predicted_onset_date: "09 June", normal_onset_date: "10 June", deviation_days: -2, season_rainfall_mm: 1205.0, normal_rainfall_mm: 1150.0, rainfall_anomaly_pct: 4.8, monsoon_break_count: 1, total_break_days: 5, prediction_error_days: 1 },
    { year: 2017, official_onset_date: "14 June", predicted_onset_date: "13 June", normal_onset_date: "10 June", deviation_days: 4, season_rainfall_mm: 1012.0, normal_rainfall_mm: 1150.0, rainfall_anomaly_pct: -12.0, monsoon_break_count: 2, total_break_days: 11, prediction_error_days: 1 },
    { year: 2018, official_onset_date: "09 June", predicted_onset_date: "09 June", normal_onset_date: "10 June", deviation_days: -1, season_rainfall_mm: 1280.0, normal_rainfall_mm: 1150.0, rainfall_anomaly_pct: 11.3, monsoon_break_count: 1, total_break_days: 6, prediction_error_days: 0 },
    { year: 2019, official_onset_date: "05 June", predicted_onset_date: "06 June", normal_onset_date: "10 June", deviation_days: -5, season_rainfall_mm: 1420.0, normal_rainfall_mm: 1150.0, rainfall_anomaly_pct: 23.5, monsoon_break_count: 0, total_break_days: 0, prediction_error_days: 1 },
    { year: 2020, official_onset_date: "13 June", predicted_onset_date: "11 June", normal_onset_date: "10 June", deviation_days: 3, season_rainfall_mm: 1058.0, normal_rainfall_mm: 1150.0, rainfall_anomaly_pct: -8.0, monsoon_break_count: 2, total_break_days: 12, prediction_error_days: 2 },
    { year: 2021, official_onset_date: "11 June", predicted_onset_date: "12 June", normal_onset_date: "10 June", deviation_days: 1, season_rainfall_mm: 1240.0, normal_rainfall_mm: 1150.0, rainfall_anomaly_pct: 7.8, monsoon_break_count: 1, total_break_days: 6, prediction_error_days: 1 },
    { year: 2022, official_onset_date: "07 June", predicted_onset_date: "07 June", normal_onset_date: "10 June", deviation_days: -3, season_rainfall_mm: 1320.0, normal_rainfall_mm: 1150.0, rainfall_anomaly_pct: 14.8, monsoon_break_count: 1, total_break_days: 4, prediction_error_days: 0 },
    { year: 2023, official_onset_date: "16 June", predicted_onset_date: "17 June", normal_onset_date: "10 June", deviation_days: 6, season_rainfall_mm: 930.0, normal_rainfall_mm: 1150.0, rainfall_anomaly_pct: -19.1, monsoon_break_count: 3, total_break_days: 18, prediction_error_days: 1 },
    { year: 2024, official_onset_date: "08 June", predicted_onset_date: "07 June", normal_onset_date: "10 June", deviation_days: -2, season_rainfall_mm: 1195.0, normal_rainfall_mm: 1150.0, rainfall_anomaly_pct: 3.9, monsoon_break_count: 1, total_break_days: 5, prediction_error_days: 1 },
    { year: 2025, official_onset_date: "11 June", predicted_onset_date: "11 June", normal_onset_date: "10 June", deviation_days: 1, season_rainfall_mm: 1265.0, normal_rainfall_mm: 1150.0, rainfall_anomaly_pct: 10.0, monsoon_break_count: 1, total_break_days: 6, prediction_error_days: 0 }
  ];
}

function getFallbackModelMetrics(): ModelMetricItem[] {
  return [
    { id: 1, model_name: "Ensemble (RF + Gradient Boosting + IMD Physics)", accuracy: 0.924, precision: 0.908, recall: 0.936, f1_score: 0.922, mae_days: 1.72, rmse_days: 2.31, brier_score: 0.078, roc_auc: 0.954, evaluated_samples: 1850 },
    { id: 2, model_name: "XGBoost Classifier & Regressor", accuracy: 0.898, precision: 0.882, recall: 0.912, f1_score: 0.897, mae_days: 2.05, rmse_days: 2.68, brier_score: 0.092, roc_auc: 0.938, evaluated_samples: 1850 },
    { id: 3, model_name: "Random Forest Standalone", accuracy: 0.885, precision: 0.871, recall: 0.894, f1_score: 0.882, mae_days: 2.24, rmse_days: 2.89, brier_score: 0.104, roc_auc: 0.922, evaluated_samples: 1850 },
    { id: 4, model_name: "Climatological Baseline (IMD Normal 1971–2020)", accuracy: 0.620, precision: 0.585, recall: 0.640, f1_score: 0.611, mae_days: 4.85, rmse_days: 6.12, brier_score: 0.245, roc_auc: 0.680, evaluated_samples: 1850 }
  ];
}

function getFallbackDetailedBenchmarks(): any {
  return {
    confusion_matrix: {
      labels: ["No Onset / Delay", "Onset Declared"],
      matrix: [[892, 78], [62, 818]],
      total_test_samples: 1850
    },
    feature_importance: [
      { feature: "Low-level Westerly Wind U850 (850 hPa)", importance: 0.284 },
      { feature: "Outgoing Longwave Radiation OLR", importance: 0.226 },
      { feature: "Relative Humidity & Moisture Flux", importance: 0.182 },
      { feature: "3-day Cumulative Rainfall Persistence", importance: 0.145 },
      { feature: "Surface Pressure Tendency (hPa)", importance: 0.088 },
      { feature: "Soil Moisture Saturation Index", importance: 0.075 }
    ],
    calibration_curve: [
      { bin_midpoint: 0.1, observed_frequency: 0.09, forecast_probability: 0.10 },
      { bin_midpoint: 0.3, observed_frequency: 0.28, forecast_probability: 0.30 },
      { bin_midpoint: 0.5, observed_frequency: 0.52, forecast_probability: 0.50 },
      { bin_midpoint: 0.7, observed_frequency: 0.71, forecast_probability: 0.70 },
      { bin_midpoint: 0.9, observed_frequency: 0.92, forecast_probability: 0.90 }
    ]
  };
}
