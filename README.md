# Duolingo Web App Clone

A full-stack clone of the Duolingo web application built as an SDE Fullstack assignment.

## Tech Stack

- **Frontend**: Next.js 16 (React 19, TypeScript, Vanilla CSS)
- **Backend**: Python 3.14 + FastAPI + Uvicorn
- **Database**: SQLite with SQLAlchemy ORM & Pydantic v2 schemas

## Project Structure

```
duolingo-clone/
├── frontend/             # Next.js frontend application
│   ├── src/
│   │   └── app/          # App router pages and layouts
│   ├── public/           # Static assets
│   ├── package.json
│   └── tsconfig.json
├── backend/              # FastAPI backend application
│   ├── app/
│   │   ├── main.py       # FastAPI application entrypoint
│   │   ├── config.py     # Backend configuration
│   │   ├── database.py   # SQLite SQLAlchemy engine & session setup
│   │   ├── models/       # SQLAlchemy ORM models
│   │   └── schemas/      # Pydantic validation schemas
│   ├── requirements.txt
│   └── venv/             # Python virtual environment
├── .gitignore
└── README.md
```

## Setup & Running Locally

### Frontend Setup & Start Command

```bash
cd frontend
npm install
npm run dev
```

The frontend runs at: `http://localhost:3000`

### Backend Setup & Start Command

```bash
cd backend
python -m venv venv
# On Windows PowerShell:
.\venv\Scripts\activate
# On Linux/macOS:
source venv/bin/activate

pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

The backend runs at: `http://localhost:8000`

### Backend Health & Root Endpoints

- Root Endpoint: `GET http://localhost:8000/`
- Health Endpoint: `GET http://localhost:8000/api/health`
