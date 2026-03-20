from fastapi import APIRouter, UploadFile, File, Form, HTTPException
from typing import List, Optional
import os
import aiofiles
from datetime import datetime
import json

router = APIRouter()

# Maximum file size: 10MB
MAX_FILE_SIZE = 10 * 1024 * 1024

# Allowed MIME types
ALLOWED_TYPES = ["audio/wav", "audio/wave", "audio/x-wav", "audio/vnd.wave"]


@router.post("/recordings")
async def upload_recording(
    file: UploadFile = File(...),
    sentence_id: int = Form(...),
    sentence_text: str = Form(...)
):
    """
    Upload a recording with metadata.
    """
    # Validate file type
    if file.content_type not in ALLOWED_TYPES:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid file type. Only WAV files are allowed. Got: {file.content_type}"
        )
    
    # Generate filename with timestamp
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    filename = f"recording_{timestamp}_{sentence_id}.wav"
    filepath = os.path.join("recordings", filename)
    
    # Read and validate file size
    content = await file.read()
    if len(content) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=400,
            detail="File too large. Maximum size is 10MB."
        )
    
    # Save the file
    async with aiofiles.open(filepath, "wb") as f:
        await f.write(content)
    
    # Create metadata
    metadata = {
        "filename": filename,
        "sentence_id": sentence_id,
        "sentence_text": sentence_text,
        "uploaded_at": timestamp,
        "file_size": len(content)
    }
    
    # Save metadata to JSON file
    metadata_file = os.path.join("recordings", "metadata.json")
    all_metadata = []
    
    if os.path.exists(metadata_file):
        async with aiofiles.open(metadata_file, "r") as f:
            content = await f.read()
            if content:
                all_metadata = json.loads(content)
    
    all_metadata.append(metadata)
    
    async with aiofiles.open(metadata_file, "w") as f:
        await f.write(json.dumps(all_metadata, indent=2))
    
    return {
        "success": True,
        "filename": filename,
        "message": "Recording uploaded successfully"
    }


@router.get("/recordings")
async def list_recordings():
    """
    List all recordings.
    """
    metadata_file = os.path.join("recordings", "metadata.json")
    
    if not os.path.exists(metadata_file):
        return {"recordings": []}
    
    async with aiofiles.open(metadata_file, "r") as f:
        content = await f.read()
        if not content:
            return {"recordings": []}
        recordings = json.loads(content)
        return {"recordings": recordings}


@router.get("/recordings/{filename}")
async def get_recording_info(filename: str):
    """
    Get metadata for a specific recording.
    """
    metadata_file = os.path.join("recordings", "metadata.json")
    
    if not os.path.exists(metadata_file):
        raise HTTPException(status_code=404, detail="Recording not found")
    
    async with aiofiles.open(metadata_file, "r") as f:
        content = await f.read()
        recordings = json.loads(content) if content else []
        
        for recording in recordings:
            if recording["filename"] == filename:
                return recording
    
    raise HTTPException(status_code=404, detail="Recording not found")
