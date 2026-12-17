# MentorFlow

Full-stack student–mentor platform with a React/Vite frontend, FastAPI backend, SQLite persistence, and WebSocket-ready session chat.

## Run locally

Frontend (Node.js 18+):

```bash
npm install
npm run dev
```

Backend (Python 3.11+):

```bash
python -m venv .venv
# Windows: .venv\\Scripts\\activate
pip install -r backend/requirements.txt
uvicorn backend.main:app --reload --port 8000
```

Frontend: `http://localhost:5173`  
API docs: `http://localhost:8000/docs`

## Features

- Responsive mentor discovery dashboard
- Live mentor search and profile modal
- Persisted session requests and chat messages
- SQLite seed data created automatically
- WebSocket endpoint: `/ws/sessions/{id}`
- Docker deployment with the compiled frontend served by FastAPI

## Docker

```bash
docker build -t mentorflow .
docker run -p 8000:8000 mentorflow
```

Open `http://localhost:8000` after the container starts. See `PROJECT_REPORT.md` for architecture and submission notes.
