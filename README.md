# M&S Hiring Platform

Full-stack starter architecture for a niche hiring portal focused on Marketing and Sales roles.

## Stack

- Frontend: React + Vite
- Backend: Node.js + Express
- Database: MongoDB
- Auth: JWT

## Backend

Backend source lives in `backend/`.

- `src/config`: environment and database connection
- `src/controllers`: request handlers
- `src/services`: business logic
- `src/repositories`: MongoDB data access
- `src/routes`: REST endpoints
- `src/middlewares`: auth, errors, and not-found handling

Copy `backend/.env.example` to `backend/.env`, set `MONGODB_URI`, and ensure MongoDB is running before testing auth and jobs endpoints.

The backend now retries MongoDB connections on incoming API requests, so if the server starts before MongoDB is ready it can recover automatically without a restart. Optional timeout settings are available through `MONGODB_SERVER_SELECTION_TIMEOUT_MS` and `MONGODB_CONNECT_TIMEOUT_MS`.

Useful backend commands:

- `npm --prefix backend test`
- `npm --prefix backend run seed`
- `npm --prefix backend run seed:reset`

## Frontend

Frontend source lives in `frontend/`.

- React app with route-based pages
- Auth context for login/register state
- Role-aware dashboard routes
- Shared API helper targeting the Express backend

## API endpoints

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `GET /api/jobs`
- `POST /api/jobs`
- `GET /api/admin/overview`
