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
