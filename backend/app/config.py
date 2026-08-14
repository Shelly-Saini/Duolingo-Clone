import os
from typing import List

DATABASE_URL: str = os.getenv("DATABASE_URL", "sqlite:///./duolingo.db")
APP_TITLE: str = "Duolingo Clone API"
APP_VERSION: str = "0.1.0"
MAX_HEARTS: int = 5

raw_origins = os.getenv("CORS_ORIGINS", "http://localhost:3000,http://127.0.0.1:3000")
CORS_ORIGINS: List[str] = [origin.strip() for origin in raw_origins.split(",") if origin.strip()]
