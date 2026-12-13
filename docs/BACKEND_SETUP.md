# Backend Setup & Execution Guide

## Prerequisites
- Node.js 18+ (recommended Node 20 LTS)
- npm 9+

## Installation & Configuration
1. Copy `.env.example` to `.env` in the repository root (or inside `backend/`) and configure `JWT_SECRET` and optionally `GEMINI_API_KEY`.
2. Install dependencies:
   ```bash
   cd backend
   npm ci