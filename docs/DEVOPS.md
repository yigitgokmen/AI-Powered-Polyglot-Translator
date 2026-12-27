# DevOps, Deployment & Environment Specification

## 1. System Architecture & Runtime Layers
The **AI-Powered Polyglot Translator** runs across four core components designed for a zero-budget academic setup:
- **Frontend:** React 19 + Vite 6 + TypeScript single-page application (SPA), served by `nginx:alpine` in Docker (host port `5173` → container port `80`). Client-side routing uses `try_files $uri $uri/ /index.html;` in `frontend/nginx.conf`.
- **Backend API:** Node.js 20 + Express + TypeScript REST API exposed at `http://localhost:4499/api/v1` (documented in `openapi.yaml`). Runs as non-root user `node` in a multi-stage `node:20-alpine` image.
- **Database:** MySQL 8.0 (`mysql:8.0`) mapped to host port `3307` (`3307:3306`) to avoid conflicts with local MySQL/XAMPP installations. Automatically initializes all 5 tables (`users`, `topics`, `conversation_sessions`, `messages`, `grammar_feedback`) from `database/schema.sql` via `/docker-entrypoint-initdb.d/01-schema.sql` with a persistent `mysql_data` volume.
- **External AI Service:** Google Gemini API (`gemini-2.0-flash`) called over HTTPS from the backend (`backend/src/services/geminiService.ts`).

> **Note on Current Data Layer:** The MySQL schema is provisioned automatically inside Docker, while the current MVP backend persists runtime data via `InMemoryStore` (`backend/src/repositories/store.ts`) for fast, isolated testing and CI runs.

## 2. Environment Configuration & Secret Management
To prevent credential leaks in the repository:
- All sensitive values (`GEMINI_API_KEY`, `JWT_SECRET`, `DB_PASSWORD`, etc.) must be stored only in a local `.env` file.
- `.env`, `.env.local`, `.env.*.local`, `node_modules/`, `dist/`, and `coverage/` remain excluded via `.gitignore` (and `.dockerignore` inside `backend/` and `frontend/`).
- `.env.example` provides safe placeholder values and development defaults for onboarding.
- Never commit live API keys or personal passwords to any branch.

## 3. Operational & Security Standards
- **AI Quota & Fault Handling:** When `GEMINI_API_KEY` is omitted, left as placeholder, or an external API request fails/times out, `geminiService.ts` falls back automatically to built-in responses (`provider: "fallback"`) without crashing the Node.js process.
- **Authentication & Password Hashing:** Passwords are never stored in plain text. `backend/src/services/authService.ts` hashes passwords using Node.js `crypto.scryptSync` with a random 16-byte salt and verifies them using `crypto.timingSafeEqual`. Protected endpoints validate 24-hour JWT bearer tokens.
- **Startup Ordering & Health Checks:** Docker Compose enforces ordered startup via `depends_on` with `condition: service_healthy`:
  1. `db` (`polyglot-db`): verified via `mysqladmin ping`.
  2. `backend` (`polyglot-backend`): waits for `db` to be healthy, then verified via BusyBox `wget` against `[http://127.0.0.1:4499/api/v1/health](http://127.0.0.1:4499/api/v1/health)`.
  3. `frontend` (`polyglot-frontend`): waits for `backend` to be healthy before starting Nginx.
- **Browser Compatibility:** Web Speech API features (when used) target Chromium-based desktop browsers (Google Chrome / Microsoft Edge) with microphone permission.

## 4. Git-Flow & Quality Gate Rules
- **`main` branch:** Protected release branch. Updated only through reviewed Pull Requests from `develop`.
- **`develop` branch:** Protected integration branch where all Sprint and Final deliverables merge.
- **Feature / Docs branches:** Each task is linked to a GitHub Issue on a dedicated branch (`feature/*`, `docs/*`) and merged into `develop` after CI passes and at least **1 approving peer review**.
- **Commit History Integrity:** Pull Requests use **Create a merge commit** (no squash/rebase or force-push) so individual contributions remain fully auditable.
- **Release Tagging:** Each completed milestone is frozen on `main` using annotated tags (`sprint-1`, `sprint-2`, `sprint-3`, and the final release tag).

## 5. Continuous Integration (CI) Pipeline
The project uses **GitHub Actions** (`.github/workflows/ci.yml`) on every `push` and `pull_request` targeting `develop` and `main`.

### Current Backend Pipeline Stages (`build-and-test`)
1. **Checkout & Setup:** Checks out the repository and configures Node.js `20` with npm cache (`backend/package-lock.json`).
2. **Dependency Installation:** Installs locked packages cleanly (`npm ci`).
3. **Build Verification:** Compiles TypeScript (`npm run build`).
4. **Automated Tests & Coverage:** Runs Jest + Supertest (`npm test -- --coverage`) enforcing the **>= 50%** coverage threshold (Sprint 3 result: 12/12 passing, 89.36% statement coverage).

All workflow runs, logs, and summaries are publicly visible under the **Actions** tab of the repository.

## 6. Containerization & Single-Command Deployment (Issue #45)
The Docker setup (tracked in Issue #45 / `feature/docker-compose`) starts the entire platform with a single command:

```bash
docker compose up --build
```

| Service | Container Name | Image / Build | Port Mapping | Health Check |
| :--- | :--- | :--- | :--- | :--- |
| `db` | `polyglot-db` | `mysql:8.0` | `3307:3306` | `mysqladmin ping` |
| `backend` | `polyglot-backend` | Multi-stage `backend/Dockerfile` (`node:20-alpine`) | `4499:4499` | `wget` `/api/v1/health` |
| `frontend` | `polyglot-frontend` | Multi-stage `frontend/Dockerfile` (`nginx:alpine`) | `5173:80` | Starts after `backend` healthy |

Useful lifecycle commands:
- Detached start: `docker compose up -d --build`
- Check status: `docker compose ps`
- Inspect logs: `docker compose logs -f`
- Stop containers: `docker compose down` (add `-v` to reset the MySQL volume)