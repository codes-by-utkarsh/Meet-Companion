# Meet Companion - AI Meeting Assistant

Meet Companion is a production-grade AI Meeting Assistant Chrome Extension that automatically captures meeting audio from your browser, transcribes it in real-time using Whisper, and generates AI-powered meeting notes, action items, and summaries using GPT-4o.

## Features
- **Smart Meeting Detection**: Detects Google Meet, Zoom, Teams, and Vimeo.
- **Audio Capture**: Captures browser tab audio securely using Chrome `tabCapture` API via an offscreen document.
- **Real-Time Transcription**: Streaming audio to a FastAPI backend running Faster-Whisper.
- **AI Summarization**: Generates TL;DR, Action Items, Decisions, and Risks via GPT-4o.
- **Floating UI**: Live transcript overlay inside your meeting tab.
- **Privacy-First**: No plaintext secrets. Self-hostable architecture.

---

## 🏗 Architecture Diagram

```mermaid
graph TD
    A[Browser Tab Meeting] -->|Tab Audio| B(Chrome Extension)
    B -->|Content Script| C(Floating UI / Transcript)
    B -->|Background Script| D(Offscreen Document)
    D -->|MediaRecorder webm chunks| E(FastAPI WebSocket)
    E --> F[Faster-Whisper Transcription]
    F -->|Live Text| E
    E -->|Transcript Update| B
    E --> G[Post-Meeting Summarization]
    G --> H[GPT-4o LLM]
    H --> I[PostgreSQL Database]
```

## 🛠 Tech Stack
**Frontend (Extension):** React, TypeScript, Vite, TailwindCSS, Framer Motion, CRXJS.
**Backend:** Python, FastAPI, WebSockets, Faster-Whisper, OpenAI (GPT-4o), PostgreSQL, Redis.
**Deployment:** Docker, Docker Compose.

---

## 🚀 Installation & Setup

### 1. Environment Variables
Create a `.env` file in the `backend/` directory:
```env
# backend/.env
OPENAI_API_KEY=sk-your_openai_api_key
POSTGRES_USER=meet_user
POSTGRES_PASSWORD=meet_password
POSTGRES_DB=meet_companion
REDIS_URL=redis://redis:6379
```

### 2. Run the Backend (Docker)
Ensure you have Docker and Docker Compose installed.
```bash
docker-compose up -d --build
```
This will start:
- FastAPI Backend on `http://localhost:8000`
- PostgreSQL on port `5432`
- Redis on port `6379`

### 3. Build the Chrome Extension
```bash
cd extension
npm install
npm run build
```

### 4. Load the Extension in Chrome
1. Open Chrome and go to `chrome://extensions/`
2. Enable **Developer mode** in the top right.
3. Click **Load unpacked**.
4. Select the `extension/dist` folder.

---

## 📂 Database Schema (PostgreSQL)

```sql
CREATE TABLE meetings (
    id UUID PRIMARY KEY,
    title VARCHAR(255),
    start_time TIMESTAMP,
    end_time TIMESTAMP,
    raw_transcript TEXT
);

CREATE TABLE meeting_summaries (
    id UUID PRIMARY KEY,
    meeting_id UUID REFERENCES meetings(id),
    summary TEXT,
    action_items JSONB,
    decisions JSONB,
    risks JSONB,
    follow_ups JSONB,
    timeline JSONB,
    keywords JSONB
);
```

---

## 📡 API Documentation
FastAPI automatically generates interactive API documentation.
Once the backend is running, visit:
- **Swagger UI:** `http://localhost:8000/docs`
- **ReDoc:** `http://localhost:8000/redoc`

**WebSocket Endpoint:**
`ws://localhost:8000/ws/audio` - Accepts raw audio/webm chunks and returns JSON `{ "type": "transcript", "text": "..." }`.

---

## 🌍 Production Deployment Guide
1. **Infrastructure**: Deploy the Docker containers on a VPS (e.g., AWS EC2, DigitalOcean Droplet).
2. **Reverse Proxy**: Setup Nginx or Traefik in front of FastAPI to handle SSL/HTTPS.
3. **WSS Protocol**: Ensure your reverse proxy is configured to upgrade HTTP connections to WebSockets (`wss://`).
4. **GPU Acceleration**: If self-hosting Whisper, ensure the server has an NVIDIA GPU and modify the Dockerfile to use `nvidia/cuda` base image.

---

## 📦 Chrome Web Store Packaging Instructions
1. Run `npm run build` in the `extension/` directory.
2. Zip the contents of the `dist/` directory (not the directory itself, but the files inside it).
3. Go to the [Chrome Developer Dashboard](https://chrome.google.com/webstore/devconsole/).
4. Click **New Item** and upload the `.zip` file.
5. Fill out the store listing details, upload screenshots, and provide a privacy policy URL.
6. Submit for review!

---

## 🧠 Example Summarization Prompt used in Backend
```text
Analyze the following meeting transcript and provide a structured JSON output.
SCHEMA:
{
  "meeting_title": "",
  "participants": [],
  "summary": "",
  "action_items": [],
  "decisions": [],
  ...
}
```
