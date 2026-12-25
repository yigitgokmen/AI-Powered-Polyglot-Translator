# SonarQube Cloud Static Code Analysis Report

**Project:** AI-Powered Polyglot Translator (BM321 / SENG 321)  
**Analysis Platform:** SonarQube Cloud (`yigitgokmen_AI-Powered-Polyglot-Translator`)  
**Analyzed Branch:** `develop`  
**Analysis Date:** December 25, 2026  
**Live Dashboard:** [SonarQube Cloud Overview](https://sonarcloud.io/project/overview?id=yigitgokmen_AI-Powered-Polyglot-Translator)

---

## 1. Configuration Overview

Static code analysis is integrated into the repository via **SonarQube Cloud** and automated through **GitHub Actions**. Both backend and frontend TypeScript source directories are included in the scan, while build outputs, dependencies, and test files are excluded from source metrics.

### 1.1 Project Properties (`sonar-project.properties`)

```properties
sonar.projectKey=yigitgokmen_AI-Powered-Polyglot-Translator
sonar.organization=yigitgokmen

sonar.sources=backend/src,frontend/src
sonar.tests=backend/tests
sonar.test.inclusions=**/*.test.ts,**/*.spec.ts
sonar.exclusions=**/node_modules/**,**/dist/**,**/coverage/**,**/*.test.ts,**/*.spec.ts

sonar.javascript.lcov.reportPaths=backend/coverage/lcov.info
```

### 1.2 Automated CI Workflow (`.github/workflows/sonarqube.yml`)

The workflow triggers automatically on pushes to `main` and `develop`, on pull requests, and via manual dispatch (`workflow_dispatch`). Execution steps:

1. Checks out the repository with full Git history (`fetch-depth: 0`) for accurate blame and new-code tracking.
2. Sets up Node.js 20 and installs backend dependencies (`npm ci`).
3. Runs the Jest test suite with LCOV coverage generation (`npm test -- --coverage --coverageReporters=lcov --coverageReporters=text`).
4. Executes `SonarSource/sonarqube-scan-action@v4` using `SONAR_TOKEN` and `GITHUB_TOKEN` secrets to upload source code and coverage reports to SonarQube Cloud.

### 1.3 Execution Instructions

* **Automatic Execution:** Open a pull request or push commits to `develop` / `main`. The **SonarQube Cloud Analysis** GitHub Actions workflow runs automatically and posts a Quality Gate summary comment on pull requests.
* **Manual Re-run:** Navigate to **GitHub → Actions → SonarQube Cloud Analysis**, select a run (or click **Run workflow** on `main`), and trigger **Re-run all jobs**.
* **Viewing Results:** Visit the public [SonarQube Cloud Dashboard](https://sonarcloud.io/project/overview?id=yigitgokmen_AI-Powered-Polyglot-Translator) (no login required for public repository metrics).

---

## 2. Quality Gate & Overall Metrics

The project uses SonarQube Cloud's default **Sonar way** Quality Gate. All conditions passed on the latest `develop` scan.

| Metric | Value | Status / Rating |
| :--- | :--- | :--- |
| **Quality Gate** | All conditions passed | **Passed** |
| **Lines of Code** | 3.1k | — |
| **Open Issues (Total)** | 2 | — |
| **Security Issues** | 2 (1 Medium, 1 Low) | **Rating: C** |
| **Reliability Issues (Bugs)** | 0 | **Rating: A** |
| **Maintainability Issues (Code Smells)** | 0 | **Rating: A** |
| **Maintainability Technical Debt** | 0 min (0.0% debt ratio) | **Rating: A** |
| **Code Duplications** | 0.0% | **Clean** |
| **Overall Test Coverage** | 41.6% | Backend unit tests included |
| **Cyclomatic Complexity** | 349 | — |
| **Cognitive Complexity** | 187 | — |

---

## 3. Summary of Findings

### 3.1 Security Vulnerabilities (2 Open)

| Severity | Rule ID | File & Line | Description | Estimated Effort |
| :--- | :--- | :--- | :--- | :--- |
| **Medium** | `typescript:S5122` | `backend/src/app.ts:7` | Cross-Origin Resource Sharing (CORS) policy is permissive (`app.use(cors())`) and should be restricted to trusted origins. | 4h |
| **Low** | `typescript:S5689` | `backend/src/app.ts:5` | Express implicitly discloses version information via the `X-Powered-By` response header by default. | 5min |

### 3.2 Reliability, Maintainability & Duplication

* **Bugs / Reliability:** Zero open reliability issues were detected across `backend/src` and `frontend/src`.
* **Code Smells / Maintainability:** Zero maintainability issues and `0.0%` technical debt ratio (Rating **A**).
* **Code Duplication:** `0.0%` duplicated lines across the analyzed 3.1k lines of code.
* **Test Coverage Note:** Backend statement coverage exceeds the project threshold, while frontend components currently do not have unit test coverage reported via LCOV, resulting in a combined repository coverage of **41.6%**.

*(Note: Five legacy issues from an earlier unscoped scan involving `ui-prototype.html` and `.github/workflows/ci.yml` were marked as resolved once analysis scope was properly configured to `backend/src` and `frontend/src`.)*