# Pronunciation Coach - Application Plan

## Overview

A web application that helps users practice pronunciation by displaying sentences and recording their speech. Built with FastAPI (backend) and React + Vite (frontend) with hot-reload capabilities for development.

## Architecture Diagram

```mermaid
flowchart TB
    subgraph Frontend [React + Vite Frontend]
        UI[User Interface]
        SentenceDisplay[Sentence Display Component]
        RecordButton[Record Button Component]
        AudioHandler[Audio Recording Handler]
    end
    
    subgraph Backend [FastAPI Backend]
        API[REST API Endpoints]
        Upload[Upload Endpoint]
        Static[Static File Server]
    end
    
    subgraph Storage [Local Storage]
        Recordings[Recordings Directory]
    end
    
    UI --> SentenceDisplay
    UI --> RecordButton
    RecordButton --> AudioHandler
    AudioHandler --> |POST /api/recordings| Upload
    Upload --> |Save WAV| Recordings
    Frontend --> |Development Proxy| Backend
```

## Project Structure

```
Pronounciation-Mentor/
├── backend/
│   ├── main.py              # FastAPI application entry point
│   ├── api/
│   │   ├── __init__.py
│   │   └── recordings.py    # Recording upload endpoints
│   ├── models/
│   │   ├── __init__.py
│   │   └── recording.py     # Pydantic models
│   ├── services/
│   │   ├── __init__.py
│   │   └── storage.py       # File storage service
│   ├── requirements.txt     # Python dependencies
│   └── recordings/          # Directory for saved recordings
├── frontend/
│   ├── src/
│   │   ├── App.jsx          # Main React component
│   │   ├── App.css          # Main styles
│   │   ├── components/
│   │   │   ├── SentenceDisplay.jsx    # Shows current sentence
│   │   │   ├── RecordButton.jsx       # Hold-to-record button
│   │   │   └── MicrophonePermission.jsx # Mic access handler
│   │   ├── hooks/
│   │   │   └── useAudioRecorder.js    # Audio recording logic
│   │   ├── data/
│   │   │   └── sentences.js           # Hardcoded sentences
│   │   └── main.jsx         # React entry point
│   ├── index.html
│   ├── package.json
│   └── vite.config.js       # Vite configuration with proxy
└── plans/
    └── pronunciation-coach-plan.md
```

## Backend Implementation

### FastAPI Application Entry Point

**File:** `backend/main.py`

```python
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
import uvicorn

app = FastAPI(title="Pronunciation Coach API")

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

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
```

### API Endpoints

**File:** `backend/api/recordings.py`

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/recordings` | POST | Upload a new recording |
| `/api/recordings` | GET | List all recordings |
| `/api/recordings/{filename}` | GET | Get recording metadata |

### Recording Upload Flow

```mermaid
sequenceDiagram
    participant User
    participant Frontend
    participant Backend
    participant FileSystem
    
    User->>Frontend: Hold record button
    Frontend->>Frontend: Request mic permission
    Frontend->>Frontend: Record audio as WAV
    User->>Frontend: Release button
    Frontend->>Backend: POST /api/recordings with WAV file
    Backend->>FileSystem: Save WAV to recordings/
    Backend->>Frontend: Return success with filename
    Frontend->>User: Show success message
```

## Frontend Implementation

### Vite Configuration

**File:** `frontend/vite.config.js`

```javascript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:8000',
        changeOrigin: true,
      },
      '/recordings': {
        target: 'http://localhost:8000',
        changeOrigin: true,
      },
    },
  },
})
```

### Component Architecture

```mermaid
flowchart TB
    App[App.jsx]
    MP[MicrophonePermission.jsx]
    SD[SentenceDisplay.jsx]
    RB[RecordButton.jsx]
    AR[useAudioRecorder Hook]
    
    App --> MP
    App --> SD
    App --> RB
    RB --> AR
    MP --> |Permission Status| AR
    SD --> |Current Sentence| App
```

### Audio Recording Hook

The `useAudioRecorder` hook will handle:
1. Requesting microphone permission
2. Creating MediaRecorder instance
3. Managing recording state - idle, recording, processing
4. Converting recorded chunks to WAV format
5. Uploading to backend API

### Sentences Data

**File:** `frontend/src/data/sentences.js`

Sample sentences for pronunciation practice:
- "The quick brown fox jumps over the lazy dog."
- "How much wood would a woodchuck chuck if a woodchuck could chuck wood?"
- "She sells seashells by the seashore."
- "Peter Piper picked a peck of pickled peppers."
- "I scream, you scream, we all scream for ice cream."

## Development Setup

### Prerequisites
- Python 3.10+
- Node.js 18+
- npm or yarn

### Backend Setup

```bash
cd backend
python -m venv venv
# Windows
venv\Scripts\activate
# Linux/Mac
source venv/bin/activate
pip install -r requirements.txt
python main.py  # Runs with uvicorn reload
```

### Frontend Setup

```bash
cd frontend
npm install
npm run dev  # Runs Vite dev server with hot reload
```

### Running Both Servers

For development, run both servers simultaneously:
1. Terminal 1: Backend on port 8000 with auto-reload
2. Terminal 2: Frontend on port 5173 with hot module replacement

## Dependencies

### Backend - requirements.txt

```
fastapi>=0.100.0
uvicorn[standard]>=0.23.0
python-multipart>=0.0.6
aiofiles>=23.0.0
```

### Frontend - package.json dependencies

```json
{
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0"
  },
  "devDependencies": {
    "@vitejs/plugin-react": "^4.0.0",
    "vite": "^4.4.0"
  }
}
```

## Audio Recording Technical Details

### WAV Format Conversion

The frontend will use the MediaRecorder API to capture audio, then convert the WebM/Blob format to WAV before sending to the backend. This involves:

1. Capturing audio chunks during recording
2. Combining chunks into a single Blob
3. Converting to WAV using AudioContext and OfflineAudioContext
4. Creating a File object for upload

### Recording Metadata

Each recording will be saved with:
- Unique filename: `recording_{timestamp}_{sentence_id}.wav`
- Original sentence text
- Recording timestamp
- Duration in seconds

## File Storage Strategy

### Local Storage Structure

```
backend/recordings/
├── 2024-03-20/
│   ├── recording_101_1.wav
│   ├── recording_102_2.wav
│   └── metadata.json
└── 2024-03-21/
    └── ...
```

Recordings are organized by date for easier management and cleanup.

## Next Steps for Implementation

1. **Phase 1: Project Setup**
   - Create project directory structure
   - Initialize backend with FastAPI and uvicorn
   - Initialize frontend with Vite and React
   - Configure development proxy

2. **Phase 2: Backend Development**
   - Implement recording upload endpoint
   - Set up local file storage
   - Add CORS and static file serving

3. **Phase 3: Frontend Development**
   - Create React components
   - Implement audio recording hook
   - Add microphone permission handling
   - Style the UI

4. **Phase 4: Integration**
   - Connect frontend to backend API
   - Test full recording flow
   - Handle error states

## Security Considerations

- File size limits for uploads - max 10MB per recording
- Allowed file types - only audio/wav MIME type
- Rate limiting on upload endpoint
- Sanitize filename inputs
