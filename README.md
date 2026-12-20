# Collaborative To-Do List — Full-Stack Application (Week 7 & Week 8)

A full-stack task management application featuring an Express 5 + SQLite REST API with HMAC-SHA256 JWT authentication (`/backend`) and a React 19 + Vite client interface (`/frontend`).

## Requirements

- **Node.js** 22.13 or newer (uses built-in `node:sqlite` and `node:crypto`)
- **npm**

## Environment Setup & Database Initialization

1. Navigate to `/backend` and copy `.env.example` to `.env`:
   ```powershell
   cd backend
   Copy-Item .env.example .env
   ```
2. Configure the environment variables in `backend/.env`:
   - `PORT=3000` — HTTP port for the Express API
   - `DATABASE_PATH=./data/tasks.sqlite` — Local SQLite database file path (created automatically on startup with `users` and `tasks` tables)
   - `CORS_ORIGINS=http://localhost:5173,http://127.0.0.1:5173` — Allowed frontend origins
   - `JWT_SECRET=...` — Secret key used to sign and verify Bearer tokens

## Running the Application

### 1. Start the Backend API
```powershell
cd backend
npm install
npm start
```
Verify readiness at `GET http://localhost:3000/health`.

### 2. Start the Frontend Client
Open a second terminal in `WEEK8`:
```powershell
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173` in your browser, create an account on the Sign Up tab, and manage tasks on the protected dashboard.
