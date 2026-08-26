import os

class Settings:
    PROJECT_NAME: str = "Hyperlocal Monsoon Onset & Break Prediction System"
    API_V1_STR: str = "/api/v1"
    SECRET_KEY: str = os.getenv("SECRET_KEY", "sih2026-super-secret-meteorological-intelligence-key-moes")
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7  # 7 days
    
    # SQLite default database (zero-configuration out of the box), PostgreSQL/PostGIS compatible
    DATABASE_URL: str = os.getenv("DATABASE_URL", "sqlite:///./monsoon_hyperlocal.db")
    
    DEMO_MODE: bool = True
    SIMULATION_REGION: str = "Maharashtra, India"
    DEFAULT_STATE: str = "Maharashtra"

settings = Settings()
