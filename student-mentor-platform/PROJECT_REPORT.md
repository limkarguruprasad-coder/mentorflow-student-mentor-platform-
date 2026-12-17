# MentorFlow — Project Report

## Problem statement

Students often lose momentum because finding a suitable mentor, scheduling a session, and collaborating on the work happen in separate tools. MentorFlow combines those steps into one focused learning space.

## Objectives

1. Help a learner discover a mentor by skill and role.
2. Make a session request simple and traceable.
3. Provide an architecture ready for real-time code, chat, and video collaboration.
4. Keep the first version easy to run and demonstrate.

## Technology choices

- **Frontend:** React + Vite with responsive CSS.
- **Backend:** FastAPI with typed Pydantic request models.
- **Data:** SQLite for a zero-configuration local demo.
- **Real-time:** WebSocket room endpoint for session messages.
- **Deployment:** Multi-stage Docker image; Vite builds the UI and Uvicorn serves the API and compiled frontend.

## Database design

- `mentors`: directory profiles, skills, ratings, and availability.
- `sessions`: mentor requests, student name, topic, status, and timestamp.
- `messages`: chat messages linked to a session.

## User flow

1. The learner selects **Find a mentor**.
2. The directory filters mentors by name, role, or skill.
3. The learner opens a profile and requests a session.
4. The API validates the mentor and persists the request.
5. A session page can connect to `/ws/sessions/{id}` for live chat.

## Future improvements

- Add Supabase Auth/JWT authentication and role-based permissions.
- Add calendar availability and timezone-aware booking.
- Add a shared Monaco editor and WebRTC video room.
- Add PostgreSQL migrations, automated tests, and CI deployment.
