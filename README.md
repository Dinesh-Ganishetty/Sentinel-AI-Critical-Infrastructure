# Sentinel AI — Autonomous AI for Critical Infrastructure

A production-style, full-stack SOC/NOC platform that continuously monitors critical
infrastructure (hospitals, airports, factories, banks, power plants, water supply,
data centers), detects anomalies in real time, predicts failures, prioritizes alerts,
and generates intelligent recommendations.

> Humans can't investigate thousands of daily alerts. Sentinel AI does it autonomously.

## Tech Stack

**Frontend:** React 19 · TypeScript · Tailwind CSS · Framer Motion · Lucide Icons ·
Chart.js (react-chartjs-2) · React Router
**Backend:** Node.js · Express (JWT auth, RBAC, validation, error handling, SSE)
**Data:** MongoDB-shaped in-memory store (drop-in for Mongoose models)
**Auth:** JWT (HMAC-signed) · Role-Based Access (Admin / Operator / Viewer)

## Architecture

```
client/  → React SPA (this Vite app, in src/)
server/  → Express REST API + SSE  (server/index.js, server/seed.js)
shared/  → domain types           (src/lib/types.ts)
```

The frontend ships with a **built-in AI simulator + live data store** (`src/lib/`)
so every page works with realistic mock data even without the backend running —
ideal for static hosting. When the Express backend is running it exposes the same
data model over a real REST API.

### AI Simulator (`src/lib/simulator.ts`)
Generates anomalies, predicts failures, scores severity, computes AI confidence,
prioritizes alerts, and produces recommendations. The live store
(`src/lib/store.ts`) ticks values every few seconds and streams updates to React
via `useSyncExternalStore`.

## Pages

Landing · Login / Register / Forgot Password (JWT, protected routes) ·
Dashboard (6 stat cards, 6 charts, 4 widgets) · Infrastructure (CRUD) ·
Live Monitoring (real-time telemetry) · Threat Detection (search / filter /
pagination) · Predictive Analytics · AI Recommendation Engine · Notifications ·
Reports (PDF + CSV export) · Settings (profile, alerts, AI sensitivity, API keys,
users).

## Backend API

| Method | Endpoint | Notes |
| ------ | -------- | ----- |
| POST | `/api/auth/register` · `/api/auth/login` | Returns JWT + user |
| GET/POST/PUT/DELETE | `/api/infrastructure` | RBAC: create/edit = Operator+, delete = Admin |
| GET/POST/PUT/DELETE | `/api/alerts` | |
| GET/POST | `/api/reports` | |
| GET | `/api/recommendations` · `/api/notifications` | |
| GET | `/api/users` | Admin only |
| GET | `/api/stats` | Dashboard KPIs |
| GET | `/api/stream` | Live SSE alert stream |

**Collections:** `users`, `infrastructure`, `alerts`, `recommendations`,
`reports`, `notifications`.
**Seed:** 10 infrastructures · 100 alerts · 50 recommendations · 20 users.

## Run

```bash
# Frontend (dev)
npm run dev

# Backend (REST + SSE on :4000)
node server/index.js

# Production: build the SPA, backend serves it + the API
npm run build && node server/index.js
```

## Demo Login
Any credentials work. Pick a role (Admin / Operator / Viewer) at sign-in to
explore role-based access — e.g. only Admin/Operator can open **Reports**, and
only Admin can delete infrastructure or view **Users**.
