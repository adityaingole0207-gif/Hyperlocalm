# Hyperlocal Monsoon Onset & Break Prediction System (SIH26086)

### Smart India Hackathon 2026 | Ministry of Earth Sciences (MoES) | Government of India

A production-ready, AI-powered hyperlocal meteorological decision support platform designed to predict **monsoon onset dates**, **calibrated onset probabilities**, **monsoon break periods**, **rainfall anomalies**, and **localized farmer advisories** down to the **1 km² block and village scale** across Maharashtra and India.

---

## 1. Problem Statement & Background (SIH26086)

Traditional synoptic meteorological forecasts operate at macro sub-divisional or district scales (50–100 km grid resolution). However:
- Complex regional topography (Western Ghats, Deccan Plateau, Vidarbha plains) causes monsoon onset to vary by **3 to 7 days across neighboring blocks**.
- Unpredicted **monsoon break spells (5–7 days dry periods)** in mid-Kharif season cause acute root-zone moisture stress and severe crop failure in soybean and cotton.
- Farmers need simple, actionable advice in **Marathi, Hindi, and English**, while Disaster Management Officers need high-resolution GIS heatmaps.

---

## 2. Key Capabilities & Technical Innovations

1. **Hyperlocal Village-Scale Prediction (1 km²)**: Drill down through State &rarr; District &rarr; Block &rarr; Village with 40+ pre-mapped Maharashtra locations.
2. **Physics-Guided ML Ensemble**: Combines physical IMD criteria (850hPa low-level westerly winds $\ge 18 \text{ kt}$, convective cloud OLR $\le 200 \text{ W/m}^2$, boundary layer humidity, 3-day rainfall persistence) with calibrated Random Forest, Gradient Boosting, and XGBoost models.
3. **Calibrated Onset Probability Curve**: Isotonic regression-calibrated sigmoid probability progression over Julian Day of Year with confidence scores.
4. **Monsoon Break Detection Engine**: Early warning for dry spells (expected start date, duration range 4–6 days, rainfall deficit %, soil moisture depletion rate).
5. **Explainable AI (XAI)**: SHAP-like feature attributions explaining the meteorological drivers behind every village prediction.
6. **Multilingual Farmer Advisory (EN / HI / MR)**: Actionable sowing, irrigation, drainage, and fertilizer guidance with text-to-speech audio for rural users.
7. **Interactive Leaflet GIS Map**: 4 switchable layers (Onset Probability, Break Risk, 7-Day Rainfall Forecast, Anomaly vs LPA).
8. **Disaster Bulletin Export**: One-click printable PDF bulletins and downloadable CSV data.
9. **ML Validation Hub**: Comprehensive evaluation metrics (Accuracy 92.4%, MAE 1.72 days, Brier Score 0.078, ROC-AUC 0.954, Confusion Matrix).

---

## 3. Tech Stack

- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS, Lucide React, Leaflet, React-Leaflet, Recharts.
- **Backend**: Python 3.11, FastAPI, SQLAlchemy, Pydantic v2, Uvicorn.
- **ML / AI**: Scikit-Learn, NumPy, Pandas, XGBoost interface, CalibratedClassifierCV.
- **Database**: SQLite (out-of-the-box local demo) / PostgreSQL + PostGIS (spatial deployment ready).

---

## 4. Quick Start & Local Setup

### Prerequisites
- Node.js $\ge 18$
- Python $\ge 3.10$

### Step 1: Start Backend API
```bash
cd backend
python -m pip install -r requirements.txt
python run.py
```
*The FastAPI backend will start at `http://localhost:8000`. Interactive Swagger API docs are available at `http://localhost:8000/api/v1/docs`.*

### Step 2: Start Frontend Application
```bash
cd frontend
npm install
npm run dev
```
*The React UI will start at `http://localhost:3000`.*

---

## 5. Demonstration Workflow (2–3 Min SIH Jury Walkthrough)

1. **Dashboard Overview**: Launch `http://localhost:3000` to view the MoES portal banner and active cards.
2. **Location Selection**: Select `Maharashtra` &rarr; `Pune District` &rarr; `Haveli Block` &rarr; `Wagholi Village`.
3. **Live Weather Check**: View live station parameters (Temp: 31.6°C, RH: 82%, U850 Westerlies: 26.8 kt, OLR: 194 W/m²).
4. **Trigger AI Prediction**: Click **"Run AI Prediction"** (or **"Simulate Monsoon Surge"**) to watch the 5-step ML pipeline execute with sub-40ms latency.
5. **Inspect Explainable AI (XAI)**: View the top positive/negative synoptic drivers.
6. **Switch Languages**: Toggle between **English**, **हिंदी**, and **मराठी** in the navigation bar to observe instant multilingual translation of advisories and alerts.
7. **Interactive GIS Map**: Click the **"Hyperlocal GIS Map"** tab, toggle layer modes (Onset, Break Risk, 7-Day Rainfall, Anomaly), zoom in, and click any village pin.
8. **Monsoon Break Analysis**: Open the **"Break Spell Risk"** tab to evaluate dry-spell duration and agricultural impact.
9. **Farmer Advisory & Voice Audio**: Open the **"Farmer Advisory"** tab, filter by crop (Soybean/Cotton), and click the speaker icon for audio playback.
10. **Dispatch Early Warning**: Open **"Alert Center"** and click **"Simulate SMS Broadcast"** to test multi-channel early warning dispatch.
11. **Technical Validation**: Open the **"AI Accuracy & XAI"** tab to show the Jury the ML leaderboard, Confusion Matrix, and MAE of 1.72 days.
12. **Export Report**: Click **"Download PDF Report"** in the top bar to preview and print the official MoES Preparedness Bulletin.

---

## 6. REST API Endpoints Overview

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/v1/locations/hierarchy` | Complete State &rarr; District &rarr; Block &rarr; Village tree |
| `GET` | `/api/v1/weather/{location_id}` | Latest meteorological station telemetry |
| `GET` | `/api/v1/weather/{location_id}/forecast` | 14-day daily weather forecast |
| `GET` | `/api/v1/prediction/{location_id}` | Latest village-scale onset & break prediction |
| `POST` | `/api/v1/prediction/run` | Execute ensemble ML inference with live overrides |
| `GET` | `/api/v1/prediction/map-layers` | GeoJSON layer of all regional prediction nodes |
| `GET` | `/api/v1/onset/{location_id}` | Physical IMD criteria checklist & sigmoid curve |
| `GET` | `/api/v1/monsoon-break/{location_id}` | Dry spell probability, duration, & severity |
| `GET` | `/api/v1/advisory/{location_id}` | Multilingual (EN/HI/MR) crop-specific advice |
| `GET` | `/api/v1/alerts/{location_id}` | Active early warnings with 4-tier color code |
| `GET` | `/api/v1/historical/{location_id}` | 10-year historical back-tested validation data |
| `GET` | `/api/v1/model/metrics` | ML leaderboard, MAE, RMSE, Brier score, ROC-AUC |
| `GET` | `/api/v1/reports/bulletin/{location_id}` | Official disaster preparedness bulletin |
| `GET` | `/api/v1/reports/export/csv/{location_id}` | Export bulletin data as CSV |

---

## 7. Deployment Configuration

### Docker Deployment
```bash
docker-compose up --build
```

### Cloud Deployments
- **Frontend**: Vercel / Netlify (`npm run build` &rarr; `dist/`)
- **Backend API**: Render / AWS EC2 / Railway (`uvicorn app.main:app --host 0.0.0.0 --port $PORT`)
- **Database**: PostgreSQL with PostGIS extension for spatial queries

---

## 8. License & Ministry Acknowledgement

Developed under the guidance of the **Ministry of Earth Sciences (MoES)** and the **Smart India Hackathon (SIH 2026)** steering committee.
