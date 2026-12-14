# Refined Product Backlog
## Project: AI-Powered Polyglot Translator
**Course:** BM321 / SENG 321 – Software Engineering  
**Team:** Team 25  
**Product Owner:** Hasan Mert Kaya  
**Version:** 3.0 (Sprint 3 MVP Delivery Update)  
**Related Issues:** #23, #30  

---

## 1. Backlog Overview & Sprint 3 Refinement Summary
This document maintains the live Product Backlog for the **AI-Powered Polyglot Translator**. Following Sprint 2 specification baselines, Sprint 3 focused on delivering the **first working Minimum Viable Product (MVP)**, automated unit tests (`≥50%` coverage), and GitHub Actions CI integration. All core MVP User Stories (`US-01`, `US-02`, `US-04`, `US-06`, `US-09`, `US-14`) have been verified and marked **`Done`**.

### Priority & Status Legend
- **Priority:** `Must Have` (Critical for core MVP), `Should Have` (High value, secondary), `Could Have` (Enhancement), `Won't Have` (Out of scope due to zero-budget constraint)
- **Status:** `Done` (Delivered & PO-verified in Sprint 3 MVP), `Planned` (Scheduled for Sprint 4 / Final Release), `Backlog` (Future enhancement), `Excluded` (Out of scope)

---

## 2. Epic Summary

| Epic ID | Epic Name | Related FRs | Total Story Points | Sprint 3 MVP Status | Primary Focus |
| :--- | :--- | :--- | :---: | :---: | :--- |
| **EP-01** | User Authentication & Profile Management | FR1, FR2, FR3 | 10 pts | **Core Done (7/10 pts)** | Registration, password hashing, strict `learner` default role, JWT login |
| **EP-02** | Real-Time Voice Conversation & AI Engine | FR4, FR5, FR6, FR7, FR8, FR15 | 24 pts | **Core Done (11/24 pts)** | Topic/session endpoints, contextual AI translation, React/Vite text UI |
| **EP-03** | Automated Feedback & Progress Analytics | FR10, FR12, FR13, FR14 | 16 pts | **Planned (Sprint 4)** | Grammar/vocabulary evaluation reports, transcript history, analytics |
| **EP-04** | Administrative & Content Management | FR16, FR17, FR18 | 11 pts | **RBAC Done (5/11 pts)** | Privilege escalation protection enforced; full Admin UI in Sprint 4 |
| **EP-05** | Constraint-Excluded Capabilities | FR9, FR11 | 0 pts | **Excluded** | Phoneme-level scoring & acoustic fluency (excluded due to budget) |

---

## 3. Detailed Product Backlog Items

### Epic 1: User Authentication & Profile Management (`EP-01`)

| Story ID | FR Ref | User Story | Acceptance Criteria | Priority | Story Points | Owner | Status |
| :--- | :---: | :--- | :--- | :---: | :---: | :---: | :---: |
| **US-01** | FR1 | As a **learner**, I want to register an account with my email and password so that my learning history is saved. | Duplicate emails/usernames return HTTP `409`; valid registrations hash passwords in MySQL and return HTTP `201` with default `learner` role. | Must Have | 3 pts | M. Yasin H. | **Done** |
| **US-02** | FR2 | As a **learner**, I want to log in securely and maintain an authenticated session so I can access personalized features. | Valid credentials return a signed JWT; invalid credentials return HTTP `401`; protected routes reject missing/expired tokens. | Must Have | 4 pts | M. Yasin H. | **Done** |
| **US-03** | FR3 | As a **learner**, I want to select my target language (out of 12 languages) and proficiency level so the AI adapts to my skill level. | Selected language (12 options) and level (`Beginner`, `Intermediate`, `Advanced`) persist in DB and inject into AI prompts. | Should Have | 3 pts | Hasan Mert K. | Planned |

---

### Epic 2: Real-Time Voice Conversation & AI Engine (`EP-02`)

| Story ID | FR Ref | User Story | Acceptance Criteria | Priority | Story Points | Owner | Status |
| :--- | :---: | :--- | :--- | :---: | :---: | :---: | :---: |
| **US-04** | FR4 | As a **learner**, I want to browse and select a conversation topic so I can practice realistic real-life scenarios. | `GET /api/v1/topics` and `POST /api/v1/sessions` create active sessions in MySQL and return contextual topic data. | Must Have | 3 pts | M. Yasin H. / Ege Berk G. | **Done** |
| **US-05** | FR5 | As a **learner**, I want my spoken words transcribed into text in real time so I can speak naturally without typing. | Spoken audio in Chrome/Edge converts to text via Web Speech API; clear alert shown if mic permission is denied. | Must Have | 5 pts | Ege Berk G. | Planned |
| **US-06** | FR6, FR8 | As a **learner**, I want the AI partner to translate and generate natural, context-aware responses so the dialogue feels realistic. | `POST /api/v1/translate` returns relevant, context-aware translation/AI replies cleanly and handles validation errors (`400`). | Must Have | 5 pts | M. Yasin H. | **Done** |
| **US-07** | FR7 | As a **learner**, I want to hear the AI's responses spoken aloud so I can improve my listening comprehension. | AI text responses vocalize in the target language accent via browser `speechSynthesis` with replay controls. | Must Have | 3 pts | Ege Berk G. | Planned |
| **US-08** | FR8 | As a **learner**, I want to request an instant translation or reply hint during a conversation when I get stuck. | Clicking hint/translate displays native-language translation or suggested responses inline without breaking session state. | Could Have | 5 pts | Hasan Mert K. | Backlog |
| **US-09** | FR15 | As a **learner**, I want to type my messages manually via the web interface so I can practice without microphone barriers. | React/Vite frontend submits typed text seamlessly to `http://localhost:4499/api/v1` and displays AI responses. | Should Have | 3 pts | Ege Berk G. | **Done** |

---

### Epic 3: Automated Feedback & Progress Analytics (`EP-03`)

| Story ID | FR Ref | User Story | Acceptance Criteria | Priority | Story Points | Owner | Status |
| :--- | :---: | :--- | :--- | :---: | :---: | :---: | :---: |
| **US-10** | FR10 | As a **learner**, I want the system to detect grammar and vocabulary mistakes in my sentences so I learn from my errors. | System identifies grammatical/lexical errors per user turn and persists structured corrections in MySQL. | Must Have | 5 pts | M. Cavit D. | Planned |
| **US-11** | FR12 | As a **learner**, I want a post-session feedback summary screen so I can review all my mistakes after finishing a dialogue. | Ending a session displays highlighted errors, corrected versions, explanations, and overall session accuracy score. | Must Have | 5 pts | M. Cavit D. | Planned |
| **US-12** | FR13 | As a **learner**, I want to view my past conversation transcripts so I can revisit previous dialogues and corrections. | Authenticated users can view a chronological list of past sessions and inspect full dialogue logs and feedback. | Should Have | 3 pts | Furkan Y. | Backlog |
| **US-13** | FR14 | As a **learner**, I want a progress dashboard showing my completed sessions and frequent mistake types so I can track growth. | Dashboard displays total sessions, practiced languages, total turns, and top grammar error patterns. | Could Have | 3 pts | Furkan Y. | Backlog |

---

### Epic 4: Administrative & Content Management (`EP-04`)

| Story ID | FR Ref | User Story | Acceptance Criteria | Priority | Story Points | Owner | Status |
| :--- | :---: | :--- | :--- | :---: | :---: | :---: | :---: |
| **US-14** | FR16, FR17 | As a **system owner**, I want role-based access control enforced so regular users cannot self-assign `admin` privileges. | `/auth/register` strictly enforces `learner` role regardless of payload; verified via Jest/Supertest security tests. | Should Have | 5 pts | M. Yasin H. / Yiğit G. | **Done** |
| **US-15** | FR18 | As an **admin**, I want to add, edit, and delete conversation topics so learners always have fresh practice scenarios. | Admins can create, update, or remove topics with custom AI prompt instructions via Admin Panel. | Should Have | 6 pts | Furkan Y. | Backlog |

---

### Epic 5: Constraint-Excluded Items (`EP-05` – Out of Scope)

| Item ID | FR Ref | Feature Description | Exclusion Rationale | Priority |
| :--- | :---: | :--- | :--- | :---: |
| **EX-01** | FR9 | Phoneme-Level Pronunciation Accuracy Scoring | Excluded due to zero-budget academic constraint; requires paid commercial speech-assessment APIs. | Won't Have |
| **EX-02** | FR11 | Acoustic Fluency & Prosody Analysis | Excluded due to absence of paid raw-audio acoustic processing engines; fluency relies strictly on text. | Won't Have |

---

## 4. Sprint 3 Delivery Summary
- **Completed MVP Story Points:** **23 pts** (`US-01`, `US-02`, `US-04`, `US-06`, `US-09`, `US-14`)
- **Quality & CI Gates Passed:** GitHub Actions CI (`PR #38`), Backend REST API & Security Fix (`PR #37`), React/Vite Frontend (`PR #39`), Unit Test Coverage **>50%** (89.36% statement coverage; 12/12 tests passing).
