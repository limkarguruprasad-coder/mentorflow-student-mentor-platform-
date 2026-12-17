"""MentorFlow API: sessions, mentor discovery, chat, and health checks."""

from contextlib import asynccontextmanager
from datetime import datetime, timezone
from pathlib import Path
from typing import Optional
import os
import sqlite3

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, WebSocket, WebSocketDisconnect
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

load_dotenv(Path(__file__).with_name('.env'))
DB_PATH = os.getenv('DATABASE_PATH', str(Path(__file__).with_name('mentorflow.db')))
FRONTEND_ORIGIN = os.getenv('FRONTEND_ORIGIN', 'http://localhost:5173')

MENTORS = [
    ('m1', 'Maya Chen', 'Senior Full-stack Engineer', 'MC', 'coral', 4.9, 128, 'Today, 6:30 PM', ['Python', 'FastAPI', 'React']),
    ('m2', 'Arjun Mehta', 'Backend & Systems Mentor', 'AM', 'blue', 5.0, 86, 'Tomorrow, 10:00 AM', ['Python', 'PostgreSQL', 'AWS']),
    ('m3', 'Sofia Williams', 'Product-minded Frontend Dev', 'SW', 'gold', 4.8, 104, 'Today, 8:00 PM', ['React', 'TypeScript', 'UX']),
]


def connection() -> sqlite3.Connection:
    db = sqlite3.connect(DB_PATH)
    db.row_factory = sqlite3.Row
    return db


def initialize_database() -> None:
    db = connection()
    db.executescript('''
        CREATE TABLE IF NOT EXISTS mentors (
            id TEXT PRIMARY KEY, name TEXT NOT NULL, role TEXT NOT NULL,
            initials TEXT NOT NULL, color TEXT NOT NULL, rating REAL NOT NULL,
            sessions INTEGER NOT NULL, available TEXT NOT NULL, tags TEXT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS sessions (
            id INTEGER PRIMARY KEY AUTOINCREMENT, mentor_id TEXT NOT NULL,
            student_name TEXT NOT NULL, topic TEXT NOT NULL DEFAULT 'General mentoring',
            status TEXT NOT NULL DEFAULT 'requested', created_at TEXT NOT NULL,
            FOREIGN KEY (mentor_id) REFERENCES mentors(id)
        );
        CREATE TABLE IF NOT EXISTS messages (
            id INTEGER PRIMARY KEY AUTOINCREMENT, session_id INTEGER NOT NULL,
            sender_id TEXT NOT NULL, message TEXT NOT NULL, created_at TEXT NOT NULL,
            FOREIGN KEY (session_id) REFERENCES sessions(id)
        );
    ''')
    if db.execute('SELECT COUNT(*) FROM mentors').fetchone()[0] == 0:
        db.executemany('INSERT INTO mentors VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
                       [(mid, name, role, initials, color, rating, sessions, available, ','.join(tags)) for mid, name, role, initials, color, rating, sessions, available, tags in MENTORS])
    db.commit()
    db.close()


@asynccontextmanager
async def lifespan(_: FastAPI):
    initialize_database()
    yield


app = FastAPI(title='MentorFlow API', version='1.0.0', lifespan=lifespan)
app.add_middleware(CORSMiddleware, allow_origins=[FRONTEND_ORIGIN, 'http://localhost:5173'], allow_credentials=True, allow_methods=['*'], allow_headers=['*'])

FRONTEND_DIST = Path(__file__).resolve().parent.parent / 'frontend' / 'dist'
if FRONTEND_DIST.exists():
    app.mount('/assets', StaticFiles(directory=FRONTEND_DIST / 'assets'), name='assets')

    @app.get('/', include_in_schema=False)
    def frontend_index():
        return FileResponse(FRONTEND_DIST / 'index.html')


class SessionRequest(BaseModel):
    mentor_id: str
    student_name: str = Field(min_length=2, max_length=80)
    topic: str = Field(default='General mentoring', min_length=2, max_length=160)


class MessageRequest(BaseModel):
    sender_id: str = Field(min_length=1, max_length=80)
    message: str = Field(min_length=1, max_length=2000)


def mentor_json(row: sqlite3.Row) -> dict:
    return {**dict(row), 'tags': row['tags'].split(',')}


@app.get('/health')
def health() -> dict:
    return {'status': 'ok', 'service': 'mentorflow-api'}


@app.get('/api/mentors')
def list_mentors(search: Optional[str] = None) -> list[dict]:
    db = connection()
    rows = db.execute('SELECT * FROM mentors ORDER BY rating DESC').fetchall()
    db.close()
    result = [mentor_json(row) for row in rows]
    if search:
        needle = search.lower()
        result = [item for item in result if needle in f"{item['name']} {item['role']} {' '.join(item['tags'])}".lower()]
    return result


@app.get('/api/mentors/{mentor_id}')
def get_mentor(mentor_id: str) -> dict:
    db = connection()
    row = db.execute('SELECT * FROM mentors WHERE id = ?', (mentor_id,)).fetchone()
    db.close()
    if not row:
        raise HTTPException(404, 'Mentor not found')
    return mentor_json(row)


@app.post('/api/sessions', status_code=201)
def create_session(payload: SessionRequest) -> dict:
    db = connection()
    if not db.execute('SELECT id FROM mentors WHERE id = ?', (payload.mentor_id,)).fetchone():
        db.close()
        raise HTTPException(404, 'Mentor not found')
    created_at = datetime.now(timezone.utc).isoformat()
    cursor = db.execute('INSERT INTO sessions (mentor_id, student_name, topic, created_at) VALUES (?, ?, ?, ?)', (payload.mentor_id, payload.student_name, payload.topic, created_at))
    db.commit()
    session_id = cursor.lastrowid
    row = db.execute('SELECT * FROM sessions WHERE id = ?', (session_id,)).fetchone()
    db.close()
    return dict(row)


@app.get('/api/sessions')
def list_sessions(student_name: str = 'Bhakti Kumar') -> list[dict]:
    db = connection()
    rows = db.execute('''SELECT sessions.*, mentors.name AS mentor_name, mentors.initials, mentors.color
                         FROM sessions JOIN mentors ON mentors.id = sessions.mentor_id
                         WHERE student_name = ? ORDER BY created_at DESC''', (student_name,)).fetchall()
    db.close()
    return [dict(row) for row in rows]


@app.get('/api/sessions/{session_id}/messages')
def list_messages(session_id: int) -> list[dict]:
    db = connection()
    rows = db.execute('SELECT * FROM messages WHERE session_id = ? ORDER BY created_at', (session_id,)).fetchall()
    db.close()
    return [dict(row) for row in rows]


@app.post('/api/sessions/{session_id}/messages', status_code=201)
def create_message(session_id: int, payload: MessageRequest) -> dict:
    db = connection()
    if not db.execute('SELECT id FROM sessions WHERE id = ?', (session_id,)).fetchone():
        db.close()
        raise HTTPException(404, 'Session not found')
    created_at = datetime.now(timezone.utc).isoformat()
    cursor = db.execute('INSERT INTO messages (session_id, sender_id, message, created_at) VALUES (?, ?, ?, ?)', (session_id, payload.sender_id, payload.message, created_at))
    db.commit()
    row = db.execute('SELECT * FROM messages WHERE id = ?', (cursor.lastrowid,)).fetchone()
    db.close()
    return dict(row)


class ConnectionManager:
    def __init__(self):
        self.rooms: dict[int, list[WebSocket]] = {}

    async def connect(self, session_id: int, websocket: WebSocket):
        await websocket.accept()
        self.rooms.setdefault(session_id, []).append(websocket)

    def disconnect(self, session_id: int, websocket: WebSocket):
        if session_id in self.rooms and websocket in self.rooms[session_id]:
            self.rooms[session_id].remove(websocket)

    async def broadcast(self, session_id: int, payload: dict):
        for socket in self.rooms.get(session_id, []):
            await socket.send_json(payload)


manager = ConnectionManager()


@app.websocket('/ws/sessions/{session_id}')
async def session_socket(websocket: WebSocket, session_id: int):
    await manager.connect(session_id, websocket)
    try:
        while True:
            payload = await websocket.receive_json()
            if not payload.get('message') or not payload.get('sender_id'):
                continue
            saved = create_message(session_id, MessageRequest(sender_id=payload['sender_id'], message=payload['message']))
            await manager.broadcast(session_id, saved)
    except WebSocketDisconnect:
        manager.disconnect(session_id, websocket)
