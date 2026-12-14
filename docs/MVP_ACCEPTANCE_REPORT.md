# Sprint 3 – MVP Scope Definition & User Acceptance Report
## Project: AI-Powered Polyglot Translator
**Course:** BM321 / SENG 321 – Software Engineering  
**Team:** Team 25  
**Document Owner:** Hasan Mert Kaya (Product Owner)  
**Version:** 3.0 (Sprint 3 MVP Delivery)  
**Related Issue:** #30  

---

## 1. Executive Summary & MVP Scope Definition
This document defines the final Minimum Viable Product (MVP) scope for **Sprint 3** and records the Product Owner (PO) acceptance verification against the implemented backend (`backend/`), relational database (`database/schema.sql`), frontend (`frontend/`), and automated CI pipeline (`.github/workflows/`).

### 1.1 In-Scope MVP Core Capabilities (Delivered in Sprint 3)
To deliver a functional, end-to-end working product within the Sprint 3 deadline while honoring zero-budget constraints, the MVP prioritizes core authentication, AI-powered contextual translation/dialogue, topic management, and session persistence:
- **User Registration & Authentication (`FR1`, `FR2`):** Secure registration with SHA-256 password hashing, strict default `learner` role assignment (preventing privilege escalation), and JWT-based login.
- **Contextual AI Translation & Dialogue (`FR6`, `FR8`, `FR15`):** Real-time contextual translation and conversational practice powered by the Google Gemini API (with graceful fallback/error handling).
- **Topic & Session Orchestration (`FR4`, `FR13`):** Listing curated practice topics (`GET /api/v1/topics`) and creating/managing practice sessions (`POST /api/v1/sessions`).
- **Interactive Frontend SPA (`React + Vite + TypeScript`):** User-facing interface connecting directly to the REST API (`/api/v1`) for authentication, translation, and practice sessions.
- **Automated Quality & CI Verification:** GitHub Actions CI pipeline running TypeScript build checks and automated Jest + Supertest unit tests exceeding the ≥50% code coverage threshold (89.36% statement coverage; 12/12 tests passing).

### 1.2 Deferred & Excluded Items (Post-MVP / Out of Scope)
- **Deferred to Post-MVP Enhancements:** Advanced analytics dashboard visualizations (`FR14`), full admin CRUD UI screens (`FR17`, `FR18`), and multi-turn historical transcript filtering (`FR13` extended views).
- **Explicitly Excluded (Constraint-Driven):** Phoneme-level pronunciation scoring (`FR9`) and raw acoustic/prosodic fluency analysis (`FR11`), excluded due to zero-budget academic constraints prohibiting paid commercial speech-assessment APIs.

---

## 2. MVP User Stories & Acceptance Criteria Matrix

| Story ID | FR Ref | User Story | Defined Acceptance Criteria | Verification Method | PO Status |
| :--- | :---: | :--- | :--- | :--- | :---: |
| **US-01** | FR1 | As a **learner**, I want to register an account with email and password so my learning activity can be tracked. | - `POST /api/v1/auth/register` validates required fields.<br>- Passwords are hashed before storage.<br>- Role is strictly enforced as `learner` regardless of request payload.<br>- Duplicate accounts return HTTP `409`. | Automated Supertest (`auth` suite) & API payload check | **Accepted (Done)** |
| **US-02** | FR2 | As a **learner**, I want to log in with my credentials and receive a session token to access protected endpoints. | - `POST /api/v1/auth/login` verifies credentials.<br>- Valid login returns signed JWT token (HTTP `200`).<br>- Invalid password/user returns HTTP `401`. | Automated Supertest (`auth` suite) & Frontend Login flow | **Accepted (Done)** |
| **US-04** | FR4 | As a **learner**, I want to retrieve available conversation topics and start a practice session. | - `GET /api/v1/topics` returns structured topic list.<br>- `POST /api/v1/sessions` initializes a valid practice session for authenticated users. | Endpoint verification & Frontend Topic/Session view | **Accepted (Done)** |
| **US-06** | FR6, FR8 | As a **learner**, I want to translate phrases and receive context-aware AI responses across supported languages. | - `POST /api/v1/translate` accepts source/target language and text.<br>- Returns contextual translation/AI response cleanly.<br>- Gracefully handles missing fields (HTTP `400`). | Automated Supertest (`translate` suite) & UI test | **Accepted (Done)** |
| **US-09** | FR15 | As a **learner**, I want to input text directly through the web interface so I can practice without microphone hardware barriers. | - React/Vite frontend renders clean input controls.<br>- Submitting text communicates with `http://localhost:4499/api/v1` via CORS-enabled endpoints. | Frontend build (`npm run build`) & E2E walkthrough | **Accepted (Done)** |
| **US-14** | FR16 | As a **system owner**, I want role-based access enforcement so regular users cannot self-assign `admin` privileges. | - Registration payload containing `"role": "admin"` is ignored/overridden to `"learner"`.<br>- Unit test explicitly verifies privilege escalation prevention. | Security regression test in Jest + Supertest | **Accepted (Done)** |

---

## 3. End-to-End (E2E) Acceptance Test Scenarios

### Scenario AT-01: System Health & Database Readiness
- **Precondition:** MySQL schema (`database/schema.sql`) initialized; backend server running on port `4499`.
- **Action:** Send `GET /api/v1/health`.
- **Expected Result:** HTTP `200 OK` with JSON status confirmation.
- **Actual Result:** Passed (verified in CI pipeline and local test suite).

### Scenario AT-02: Secure Learner Registration & Privilege Escalation Prevention
- **Precondition:** New user email not yet in `users` table.
- **Action:** Send `POST /api/v1/auth/register` with `username`, `email`, `password`, and injected `"role": "admin"`.
- **Expected Result:** Account created with `role = "learner"`; password stored as cryptographic hash.
- **Actual Result:** Passed (verified by security fix in PR #37 and unit tests).

### Scenario AT-03: Authentication & Contextual Translation Flow
- **Precondition:** Registered learner account exists.
- **Action:** Authenticate via `POST /api/v1/auth/login` to obtain JWT, then submit translation request to `POST /api/v1/translate` via Frontend UI.
- **Expected Result:** JWT issued; translation response displayed in the React interface without CORS or runtime errors.
- **Actual Result:** Passed.

---

## 4. Product Owner Sign-Off
All core Sprint 3 MVP deliverables—working backend API, React/Vite frontend, automated unit test suite (>50% coverage; 89.36% statement coverage, 12/12 tests passing), and GitHub Actions CI pipeline—have been reviewed against `docs/SRS.md` and `docs/PRODUCT_BACKLOG.md` and are **approved for Sprint 3 Release**.
