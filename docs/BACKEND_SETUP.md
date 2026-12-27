# Backend Setup & Execution Guide

## Prerequisites
- Node.js 18+ (recommended: Node.js 20 LTS)
- npm 9+

## Environment Configuration
1. Copy `.env.example` to `.env` in the repository root (or inside `backend/`). The backend loader reads `backend/.env` first and falls back to the root `.env` (`backend/src/config/env.ts`).
2. Configure the relevant variables:
   - `PORT` (optional, defaults to `4499`)
   - `JWT_SECRET` (set a strong local value; falls back to a development secret if omitted)
   - `GEMINI_API_KEY` (optional — if omitted or left as placeholder, the API automatically runs in built-in fallback mode)
   - `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` (used when connecting to MySQL; see note below)

> **Note on Persistence:** The current backend MVP stores runtime data in an in-memory store (`InMemoryStore` in `backend/src/repositories/store.ts`) seeded with two starter topics (*Ordering at a Cafe* and *Job Interview Basics*). Data resets when the server restarts. MySQL schema initialization (`database/schema.sql`) is ready in Docker for persistent storage integration.

## Installation
```bash
cd backend
npm ci
```

## Running the Backend Locally
- **Development mode** (runs TypeScript directly with `ts-node`):
  ```bash
  npm run dev
  ```
- **Production build and start** (compiles TypeScript to `dist/` and runs JavaScript):
  ```bash
  npm run build
  npm start
  ```

Once running, the API listens at `http://localhost:4499/api/v1`. You can verify it by opening:
- `http://localhost:4499/api/v1/health` → expected response: `{"status":"ok","service":"polyglot-translator-api"}`

## Running Automated Tests & Coverage
```bash
npm test -- --coverage
```

Jest (`backend/jest.config.js`) enforces a minimum **50%** global coverage threshold across statements, branches, functions, and lines.

## Running with Docker (Alternative)
For the full stack (`db`, `backend`, `frontend`) in a single command, see the Docker section in the root `README.md` or run `docker compose up --build` from the repository root (available once PR #45 is merged into `develop`).