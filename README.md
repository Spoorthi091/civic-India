# CIVICGUARD AI — Agentix Labs

*Detect the Mistake. Educate the Citizen. Build a Responsible India.*

CIVICGUARD AI is an ethical civic-safety and awareness platform developed by **Agentix Labs**. It combines assistive helmet-detection computer vision with human-in-the-loop verification, consent-based citizen alerts, verified Indian road & civic rules, and multilingual civic education (English, हिन्दी, తెలుగు).

## Key Safeguards
- **No facial recognition** — camera frames are never used to biometrically identify individuals.
- **Human verification required** — AI predictions remain pending until reviewed by an authorized human reviewer.
- **No automated fines** — educational alerts only; official enforcement requires authorized government procedures.
- **Clearly labelled simulation** — when no external YOLO `.pt` model (`HELMET_MODEL_PATH`) is configured, `DEMO_MODE=1` returns clearly labelled simulated detections.

## Architecture
- **Frontend:** React 18, Vite 5, Tailwind CSS 3, Lucide Icons, Recharts (`http://localhost:5173`)
- **Backend:** FastAPI, SQLAlchemy, PyJWT, Pydantic (`http://localhost:8000`, Swagger at `http://localhost:8000/docs`)
- **Database:** SQLite (`civicguard.db`) for local development; PostgreSQL supported via `DATABASE_URL`
- **AI Modules:** `ai/helmet_detection/detector.py` (YOLO + OpenCV interface with `DEMO_MODE` fallback), `ai/civic_assistant/knowledge.py` (EN/HI/TE assistant)

## Quick Start (Local Development)

### 1. Backend
```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe seed.py
.\.venv\Scripts\uvicorn.exe app.main:app --host 127.0.0.1 --port 8000
```

### 2. Frontend
```powershell
cd frontend
npm install
npm run dev -- --port 5173
```

### 3. Tests
```powershell
.\backend\.venv\Scripts\python.exe -m pytest tests/backend -v
```

## Demo Accounts (Seeded by `seed.py`)
- **Admin:** `admin@civicguard.in` / `Admin@12345`
- **Reviewer:** `reviewer@civicguard.in` / `Reviewer@12345`
- **Citizen (Consented):** `citizen@civicguard.in` / `Citizen@12345`

© Agentix Labs. Educational information only; not an official legal notice.
