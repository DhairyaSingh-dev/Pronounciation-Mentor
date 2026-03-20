from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
import os

app = FastAPI(title="Pronunciation Coach API")

# Create recordings directory if it doesn't exist
os.makedirs("recordings", exist_ok=True)

# CORS configuration for development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],  # Vite dev server
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount recordings directory for static file access
app.mount("/recordings", StaticFiles(directory="recordings"), name="recordings")

# Include routers
from api import recordings
app.include_router(recordings.router, prefix="/api")


@app.get("/")
async def root():
    return {"message": "Pronunciation Coach API is running"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
