# Sprint 3 – QA Test Report

**Project:** AI-Powered Polyglot Translator  
**Role:** Quality Assurance  
**Date:** December 14, 2026

## 1. Test Environment

- Testing framework: Jest
- API testing library: Supertest
- Environment: Node.js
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

## 4. Test Results

All 12 automated tests passed successfully.

The overall statement coverage reached 89.36%, exceeding the required 50% coverage target.

No test failures were reported during execution.

## 5. Conclusion

The automated API tests verify important MVP functionality, input validation, error handling, and authorization rules.

The Sprint 3 testing target of at least 50% code coverage was achieved.
