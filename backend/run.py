#!/usr/bin/env python
"""Entry point for Uvicorn to launch the FastAPI app."""
import sys
import os

# Add backend directory to Python path so imports work
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

if __name__ == "__main__":
    import uvicorn
    # Support both local development and production (Render) deployment
    host = os.getenv("HOST", "0.0.0.0")  # 0.0.0.0 for production compatibility
    port = int(os.getenv("PORT", "8000"))  # Render provides PORT env var
    
    uvicorn.run("app.main:app", host=host, port=port, reload=False)
