# AI-Powered Polyglot Translator

**BM321 / SENG 321 – Software Engineering Term Project (Team 25)**  
An interactive, AI-powered contextual translation and conversational language learning platform built with **Node.js, Express, TypeScript, MySQL, React/Vite, and Google Gemini API**.

---

## Core MVP Capabilities (Sprint 3)
- **User Authentication & Role Security:** Secure registration and JWT login (`POST /api/v1/auth/register`, `POST /api/v1/auth/login`) with strict default `learner` role enforcement.
- **Contextual AI Translation:** Real-time, context-aware translation powered by Google Gemini API (`POST /api/v1/translate`).
- **Topics & Practice Sessions:** Curated conversation topics (`GET /api/v1/topics`) and session management (`POST /api/v1/sessions`).
- **Interactive Web Interface:** Responsive React + Vite + TypeScript frontend connected to the REST API.
- **Automated CI & Testing:** GitHub Actions CI pipeline executing TypeScript builds and Jest + Supertest unit tests exceeding the **≥50% code coverage** threshold (89.36% statement coverage; 12/12 tests passing).

---

## Project Architecture & Repository Structure
```text
├── .github/workflows/   # Automated GitHub Actions CI pipeline
├── backend/             # Node.js + Express + TypeScript REST API & Jest unit tests
├── database/            # MySQL relational database schema (schema.sql)
├── docs/                # Engineering specifications, diagrams, test plans & PO reports
├── frontend/            # React + Vite + TypeScript client application
├── openapi.yaml         # OpenAPI 3.0 REST API specification
└── ui-prototype.html    # Initial interactive UI prototype
```

---

## Running with Docker (Recommended)

### Prerequisites
- Docker Desktop (or Docker Engine with Docker Compose v2)

### Quick Start (Single Command)
1. *(Optional)* Copy the environment template and set your own `JWT_SECRET` and `GEMINI_API_KEY`:
   ```bash
   cp .env.example .env
   ```
   *(If `GEMINI_API_KEY` is omitted or left as placeholder, the API runs in built-in fallback mode so the application still works without an external API key.)*
2. Build and start all services (`db`, `backend`, `frontend`):
   ```bash
   docker compose up --build
   ```
3. Access the application:
   - **Frontend (Web UI):** http://localhost:5173
   - **Backend API Health Check:** http://localhost:4499/api/v1/health
   - **MySQL Database:** `localhost:3307` (container internal: `db:3306`, schema initialized automatically from `database/schema.sql`)

### Useful Commands
```bash
# Run in detached mode
docker compose up -d --build

# View container logs
docker compose logs -f

# Stop services
docker compose down

# Stop services and reset the MySQL volume
docker compose down -v
```