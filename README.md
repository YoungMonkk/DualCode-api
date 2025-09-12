# DualCode – Installation & Run Guide

Bridge AYUSH NAMASTE terms to ICD‑11 and return FHIR Condition resources.

## Prerequisites
- Node.js 18+
- npm

## 1) Backend (Express + Prisma + SQLite)
Path: `backend/`

1. Configure environment
```bash
cd backend
cp .env.example .env
```

2. Install dependencies
```bash
npm install
```

3. Set up database
```bash
# Generate Prisma client
npx prisma generate

# Apply migrations (creates prisma/dev.db)
npx prisma migrate dev --name init

# Seed mock NAMASTE terms and mappings
npx prisma db seed
```

4. Run the server
```bash
npm run dev
# Server: http://localhost:4000
# Health: GET http://localhost:4000/health -> { "status": "ok" }
```

API Endpoints
- `GET /terms` → returns seeded NAMASTE terms
- `POST /map-diagnosis` → body `{ "term": "Prameha" }` returns a FHIR Condition (WHO ICD‑11 with fallback)

Notes
- SQLite DB file: `backend/prisma/dev.db`
- WHO ICD‑11 credentials are prefilled in `.env.example`; override in `.env` if needed
- If WHO API is unreachable, the service uses local mock ICD mappings

## 2) Frontend (Next.js + Tailwind)
Path: `frontend/`

1. Configure backend URL (optional; defaults to http://localhost:4000)
```bash
cd ../frontend
echo 'NEXT_PUBLIC_BACKEND_URL="http://localhost:4000"' > .env.local
```

2. Install dependencies
```bash
npm install
```

3. Run the app
```bash
npm run dev
# App: http://localhost:3000
```

Usage
- Open the app, select a NAMASTE term, click "Map Diagnosis"
- View a human‑readable summary and the full FHIR Condition JSON
