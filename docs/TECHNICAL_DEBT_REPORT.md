# Technical Debt Analysis Report

**Project:** AI-Powered Polyglot Translator (BM321 / SENG 321)  
**Data Source:** SonarQube Cloud (`develop` branch scan — December 25, 2026)  
**Live Reference:** [SonarQube Cloud Issues](https://sonarcloud.io/project/issues?id=yigitgokmen_AI-Powered-Polyglot-Translator)

---

## 1. Executive Summary

Based on the SonarQube Cloud static code analysis of the 3.1k-line TypeScript codebase (`backend/src` and `frontend/src`), the project demonstrates strong structural maintainability with **0 maintainability code smells**, **0.0% code duplication**, **0 reliability bugs**, and a **Passed** Quality Gate.

However, the analysis identified **2 open security-related technical debt items** in `backend/src/app.ts` (resulting in a **Security Rating of C**) and highlighted **architectural/testing debt** regarding frontend unit test coverage (combined coverage: **41.6%**) and code complexity hotspots. Total estimated remediation effort for SonarQube-flagged open issues is **4 hours 5 minutes**.

---

## 2. Metrics Overview

| Dimension | Metric | Observed Value | Assessment |
| :--- | :--- | :--- | :--- |
| **Maintainability** | Code Smells / Debt Ratio | 0 issues / 0.0% (Rating **A**) | Very low structural debt |
| **Security** | Open Security Issues | 2 issues (Rating **C**) | Primary remediation target |
| **Reliability** | Open Bugs | 0 issues (Rating **A**) | Stable runtime logic |
| **Duplication** | Duplicated Lines | 0.0% | No copy-paste debt |
| **Complexity** | Cyclomatic / Cognitive | 349 / 187 | Moderate; monitor growth |
| **Testability** | Combined Coverage | 41.6% | Backend well-tested; frontend untested |

---

## 3. Categorized & Prioritized Technical Debt Inventory

### 3.1 SonarQube-Identified Code Issues

| Priority | Category | Severity | Rule & Location | Issue Summary | Remediation Effort |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **P1 (High)** | Security | Medium | `typescript:S5122` (`backend/src/app.ts:7`) | Unconstrained `app.use(cors())` allows requests from any origin (CWE-942). | 4h (Sonar estimate) |
| **P2 (Medium)** | Security | Low | `typescript:S5689` (`backend/src/app.ts:5`) | Express exposes server technology via default `X-Powered-By` header (CWE-200). | 5min |

### 3.2 Broader Engineering & Architectural Debt (Non-Rule Findings)

| Priority | Category | Area | Observation | Estimated Effort |
| :--- | :--- | :--- | :--- | :--- |
| **P2 (Medium)** | Testing Debt | `frontend/src` | Combined coverage is 41.6% because LCOV coverage is only collected for backend Jest tests; frontend React components lack automated unit tests. | 4–6h |
| **P3 (Low)** | Architecture / Persistence | `backend/src` | Current MVP relies on an in-memory store for rapid iteration while MySQL schema (`database/schema.sql`) is provisioned in Docker. | 6–8h |
| **P3 (Low)** | Complexity Management | `backend/src` & `frontend/src` | Total Cyclomatic Complexity (349) and Cognitive Complexity (187) are healthy for 3.1k LOC, but branching logic in route handlers and UI state should remain modular as features grow. | Ongoing |

---

## 4. Detailed Analysis & Remediation Plan

### 4.1 Permissive CORS Policy (`typescript:S5122` — Priority 1)
* **Impact:** Allowing wildcard origins in Express can expose authenticated API endpoints to unauthorized cross-origin requests in production deployments.
* **Recommended Fix:** Configure `cors()` with an explicit allowlist driven by an environment variable (e.g., `CORS_ORIGIN`, defaulting to `http://localhost:5173` for local/Docker development).
* **Effort:** SonarQube estimates **4 hours** (including cross-environment testing across Docker and local setups).

### 4.2 Framework Version Disclosure (`typescript:S5689` — Priority 2)
* **Impact:** Sending `X-Powered-By: Express` provides reconnaissance information to potential attackers.
* **Recommended Fix:** Add `app.disable('x-powered-by');` immediately after initializing Express in `backend/src/app.ts` (or adopt `helmet` middleware).
* **Effort:** **5 minutes** (single-line change; quick win that immediately reduces attack surface).

### 4.3 Duplication & Complexity Assessment
* **Duplication (0.0%):** Shared utilities, modular services, and clean component separation kept code duplication at zero across both backend and frontend.
* **Complexity (Cyclomatic: 349, Cognitive: 187):** Average complexity per file remains low and readable, with no individual functions flagged for exceeding SonarQube's cognitive complexity threshold.

---

## 5. Recommendations for Future Improvements

1. **Harden Express Security Headers & CORS (Immediate):** Restrict `cors()` to trusted origins via environment configuration and disable `x-powered-by` (or integrate `helmet`) to raise the SonarQube Security Rating from **C** to **A**.
2. **Add Frontend Unit Testing & Coverage (Short-Term):** Introduce Vitest + React Testing Library for `frontend/src` and append frontend LCOV output to `sonar.javascript.lcov.reportPaths` to raise overall repository coverage above 75%.
3. **Complete Persistent MySQL Repository Layer (Mid-Term):** Transition from the in-memory store to the Dockerized MySQL database (`database/schema.sql`) using parameterized queries (`mysql2`) to ensure data durability and prevent SQL injection.
4. **Enforce Quality Gate on Pull Requests (Ongoing):** Keep the SonarQube Cloud Quality Gate check enabled as a required status check on `develop` and `main` so future changes maintain 0% duplication and Rating **A** maintainability.