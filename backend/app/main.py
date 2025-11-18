from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
import os

# Load environment variables
load_dotenv()

# Import routers
from .routers import explain, talk

# Create FastAPI app
app = FastAPI(
    title="AI Book Assistant API",
    description="Backend for AI Book Assistant with text and voice modes",
    version="1.0.0"
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(explain.router, prefix="/api", tags=["explain"])
app.include_router(talk.router, prefix="/api", tags=["talk"])

@app.get("/")
async def root():
    return {
        "message": "AI Book Assistant API",
        "status": "running",
        "endpoints": {
            "explain": "/api/explain",
            "talk": "/api/talk"
        }
    }

@app.get("/health")
async def health_check():
    return {"status": "healthy"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
