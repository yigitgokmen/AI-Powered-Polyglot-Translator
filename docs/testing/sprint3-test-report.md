# Sprint 3 – QA Test Report

**Project:** AI-Powered Polyglot Translator  
**Role:** Quality Assurance  
**Date:** December 14, 2026

## 1. Test Environment

- Testing framework: Jest
- API testing library: Supertest
- Environment: Node.js
- Test file: `backend/tests/api.test.ts`
- Command: `npm test -- --coverage`

## 2. Test Coverage

A total of 12 automated test cases were executed.

| Metric | Result |
|---|---:|
| Tests passed | 12/12 |
| Tests failed | 0 |
| Statement coverage | 89.36% |
| Branch coverage | 70.52% |
| Function coverage | 97.61% |
| Line coverage | 90.58% |

## 3. Tested Areas

- API health check and unknown routes
- User registration and login
- Duplicate registration and invalid credentials
- Translation input validation
- Topic management and role-based access control
- Conversation session creation
- Message exchange and grammar feedback
- Session ownership and authorization
- Invalid topic IDs and non-existent sessions
- Empty message validation

## 4. Integration and End-to-End Test Scenarios

The API tests use Supertest to send HTTP requests to the application and verify API responses.

The following main user journey is documented as an end-to-end test scenario:

1. Register a new user.
2. Log in with valid credentials.
3. Select a conversation topic.
4. Create a conversation session.
5. Send a message.
6. Receive a response and grammar feedback.

This scenario is documented for end-to-end testing. It was not executed as a separate automated browser-based E2E test during this sprint.

## 5. Defect Tracking

All 12 automated tests passed successfully during the test execution.

No test failures or defects were identified in the executed test suite.

## 6. CI Integration

Automated tests were integrated into the CI pipeline with the DevOps team.

The GitHub Actions build-and-test check completed successfully for the Sprint 3 pull request.

## 7. Test Results

- Total tests: 12
- Passed: 12
- Failed: 0
- Statement coverage: 89.36%

The overall statement coverage exceeded the required 50% target.

## 8. Conclusion

The automated API tests verify important MVP functionality, input validation, error handling, and authorization rules.

Integration testing was performed through API-level tests. The main user journey was documented as an end-to-end test scenario for future testing.

The Sprint 3 testing target of at least 50% code coverage was achieved.
