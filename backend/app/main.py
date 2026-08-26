"""
FastAPI Main Application Entrypoint for SIH26086:
Hyperlocal Monsoon Onset & Break Prediction System (Block/Village Scale)
Ministry of Earth Sciences (MoES)
"""
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import time

from app.core.config import settings
from app.db.database import Base, engine, SessionLocal
from app.db.seed_data import seed_database

# Endpoints
from app.api.endpoints import (
    locations, weather, prediction, onset,
    monsoon_break, rainfall, historical,
    alerts, advisory, model, reports, auth
)

# Initialize Database tables
Base.metadata.create_all(bind=engine)

# Seed database on startup
db_session = SessionLocal()
try:
    seed_database(db_session)
finally:
    db_session.close()

app = FastAPI(
    title=settings.PROJECT_NAME,
    description="AI-powered hyperlocal monsoon onset, break, rainfall, and agricultural intelligence system under Ministry of Earth Sciences (MoES).",
    version="1.0.0",
    openapi_url=f"{settings.API_V1_STR}/openapi.json",
    docs_url=f"{settings.API_V1_STR}/docs",
    redoc_url=f"{settings.API_V1_STR}/redoc"
)

# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Request Timing Middleware
@app.middleware("http")
async def add_process_time_header(request: Request, call_next):
    start_time = time.time()
    response = await call_next(request)
    process_time = time.time() - start_time
    response.headers["X-Process-Time-Sec"] = f"{process_time:.4f}"
    return response

# Router Inclusions
api_prefix = settings.API_V1_STR

app.include_router(locations.router, prefix=f"{api_prefix}/locations", tags=["Locations (State/District/Block/Village)"])
app.include_router(weather.router, prefix=f"{api_prefix}/weather", tags=["Live Weather & 14-Day Forecast"])
app.include_router(prediction.router, prefix=f"{api_prefix}/prediction", tags=["Hyperlocal AI Prediction Pipeline"])
app.include_router(onset.router, prefix=f"{api_prefix}/onset", tags=["Monsoon Onset Analysis & Signals"])
app.include_router(monsoon_break.router, prefix=f"{api_prefix}/monsoon-break", tags=["Monsoon Break & Dry Spell Risk"])
app.include_router(rainfall.router, prefix=f"{api_prefix}/rainfall", tags=["Rainfall Forecast & Anomaly"])
app.include_router(historical.router, prefix=f"{api_prefix}/historical", tags=["10-Year Historical Climatology"])
app.include_router(alerts.router, prefix=f"{api_prefix}/alerts", tags=["Early Warning Alerts"])
app.include_router(advisory.router, prefix=f"{api_prefix}/advisory", tags=["Multilingual Farmer Advisories"])
app.include_router(model.router, prefix=f"{api_prefix}/model", tags=["ML Model Benchmarks & Metrics"])
app.include_router(reports.router, prefix=f"{api_prefix}/reports", tags=["Reports & CSV Export"])
app.include_router(auth.router, prefix=f"{api_prefix}/auth", tags=["Authentication & Roles"])

@app.get("/")
def root():
    return {
        "system": "SIH26086 Hyperlocal Monsoon Onset & Break Prediction System",
        "ministry": "Ministry of Earth Sciences (MoES), Government of India",
        "status": "OPERATIONAL",
        "demo_mode": settings.DEMO_MODE,
        "api_docs": f"{settings.API_V1_STR}/docs"
    }

@app.get("/health")
def health_check():
    return {
        "status": "HEALTHY",
        "timestamp": time.time(),
        "database": "CONNECTED",
        "ml_pipeline": "READY"
    }
