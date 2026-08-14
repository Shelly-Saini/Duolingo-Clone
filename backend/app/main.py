from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import APP_TITLE, APP_VERSION, CORS_ORIGINS
from app.database import engine, Base
import app.models  # Ensures all ORM models are registered with Base.metadata
from app.routers import courses, lessons, users, auth
from app.seed import seed_database

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Initialize SQLite tables on startup if they don't exist
    Base.metadata.create_all(bind=engine)
    # Seed database with course data on startup
    seed_database()
    yield

app = FastAPI(
    title=APP_TITLE,
    version=APP_VERSION,
    lifespan=lifespan,
)

# Enable CORS for configured frontend origins
app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register API Routers
app.include_router(auth.router)
app.include_router(courses.router)
app.include_router(lessons.router)
app.include_router(users.router)

@app.get("/", tags=["System"])
def read_root():
    return {
        "status": "online",
        "message": "Welcome to Duolingo Clone API",
        "version": APP_VERSION,
    }

@app.get("/api/health", tags=["System"])
def health_check():
    return {"status": "healthy"}
