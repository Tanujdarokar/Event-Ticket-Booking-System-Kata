# Event Ticket Booking System

## Project Overview

A full-stack event ticket booking system with a Node.js/TypeScript,
Express/Mongoose API and a React/Vite/Tailwind frontend. It provides JWT
authentication, admin event management, event discovery, ticket booking with
atomic seat updates, booking cancellation, and user booking history.

All API routes in the table are implemented. Search currently supports one
filter per request: `name`, `venue`, or `category`. Date-range, price-range,
and combined search filters are not supported in this project snapshot.

| Endpoint | Access | Status | Behavior |
| --- | --- | --- | --- |
| `GET /api/health` | Public | Done | Health check |
| `POST /api/auth/register` | Public | Done | Register a user |
| `POST /api/auth/login` | Public | Done | Authenticate and return a JWT |
| `POST /api/events` | Admin JWT | Done | Create an event |
| `GET /api/events` | JWT | Done | List upcoming events |
| `GET /api/events/search` | JWT | Done | Search by name, venue, or category |
| `PUT /api/events/:id` | Admin JWT | Done | Update an event |
| `DELETE /api/events/:id` | Admin JWT | Done | Delete an event |
| `POST /api/events/:id/add-seats` | Admin JWT | Done | Add event seats |
| `POST /api/events/:id/book` | JWT | Done | Book tickets |
| `GET /api/bookings/me` | JWT | Done | List the authenticated user's bookings |
| `POST /api/bookings/:id/cancel` | JWT | Done | Cancel an eligible booking |

The screenshots below use a local demo API and fictitious data; they are
illustrative UI captures, not evidence of end-to-end integration.

## Setup

### Clean-clone commands

Prerequisites: Git, Node.js 20 or newer, npm, and a running MongoDB server.
From the directory where you want the repository:

```powershell
git clone https://github.com/Tanujdarokar/Event-Ticket-Booking-System-Kata.git
Set-Location Event-Ticket-Booking-System-Kata
```

### Backend

Run these commands from the repository root. The application and tests use
separate MongoDB databases; both are real MongoDB databases, not an in-memory
database.

```powershell
Set-Location .\backend
npm ci
Copy-Item .env.example .env
"TEST_MONGO_URI=mongodb://127.0.0.1:27017/event-ticket-booking-test" | Set-Content .env.test
```

Edit `backend/.env` to set a private `JWT_SECRET` and the application
`MONGO_URI` (for example,
`mongodb://127.0.0.1:27017/event-ticket-booking`). Keep
`TEST_MONGO_URI` pointed at the separate test database. The test runner reads
`backend/.env.test`.

To create or promote an administrator, set credentials only in your local
PowerShell session and run the provisioning command from `backend`:

```powershell
$env:ADMIN_NAME = "Project Admin"
$env:ADMIN_EMAIL = "admin@example.com"
$env:ADMIN_PASSWORD = "choose-a-private-password"
npm run create-admin
Remove-Item Env:ADMIN_NAME, Env:ADMIN_EMAIL, Env:ADMIN_PASSWORD
```

The command creates the account or promotes the matching account in the
application database, replacing its password with the supplied password.
Sign in again after provisioning so the session receives an admin token.

Start the API on port 3000:

```powershell
npm run dev
```

In another terminal, run tests and build:

```powershell
Set-Location .\backend
npx jest --coverage
npm run build
```

### Manual testing

From `backend`, run the seed script against the development database configured
by `MONGO_URI` in `.env`:

```powershell
npm run seed
```

The script refuses to run when `NODE_ENV=production`. It creates or updates
the demo accounts and inserts six demo events only when their `eventCode` is
not already present; existing event records and bookings are left intact.
Override the admin email or password with `SEED_ADMIN_EMAIL` and
`SEED_ADMIN_PASSWORD` in `backend/.env` if needed.

**Development-only demo credentials:**

| Account | Email | Password |
| --- | --- | --- |
| Admin | `admin@example.com` | `Admin@12345` |
| Regular user | `user@example.com` | `User@12345` |

Change these credentials before using any non-development environment.

### Frontend

From the repository root, install dependencies and start Vite:

```powershell
Set-Location .\frontend
npm ci
npm run dev
```

Vite serves the frontend at `http://localhost:5173`. The API client defaults
to `http://localhost:3000/api`; set `VITE_API_URL` in `frontend/.env.local` to
use another API URL. In another terminal, run the tests and production build:

```powershell
Set-Location .\frontend
npx vitest run --coverage
npm run build
```

## Screenshots

Captured locally with demo API responses and fictitious data:

| Page/state | Screenshot |
| --- | --- |
| Login | ![Login](screenshots/login.png) |
| Event dashboard | ![Dashboard](screenshots/dashboard.png) |
| Event search | ![Search](screenshots/search.png) |
| Booking confirmation | ![Booking](screenshots/booking.png) |
| My bookings | ![My bookings](screenshots/my-bookings.png) |
| Admin panel | ![Admin panel](screenshots/admin.png) |

## Test Report

Run date: 2026-12-12. Backend coverage was run with `npx jest --coverage`;
frontend coverage was run with `npx vitest run --coverage`.

**Backend: 19 suites and 88 tests passed.**

| Backend file | Statements | Branches | Functions | Lines |
| --- | ---: | ---: | ---: | ---: |
| **All files** | **86.39%** | **71.64%** | **100%** | **88.63%** |
| `src/app.ts` | 100% | 100% | 100% | 100% |
| `src/bookings/booking-rule-test-helpers.ts` | 100% | 100% | 100% | 100% |
| `src/controllers/auth.controller.ts` | 88.88% | 50% | 100% | 88.88% |
| `src/controllers/booking.controller.ts` | 79.48% | 50% | 100% | 79.48% |
| `src/controllers/event.controller.ts` | 88% | 50% | 100% | 88% |
| `src/errors/app-error.ts` | 100% | 100% | 100% | 100% |
| `src/middleware/auth.middleware.ts` | 100% | 91.66% | 100% | 100% |
| `src/middleware/error.middleware.ts` | 100% | 75% | 100% | 100% |
| `src/models/booking.model.ts` | 100% | 100% | 100% | 100% |
| `src/models/event.model.ts` | 100% | 100% | 100% | 100% |
| `src/models/user.model.ts` | 100% | 100% | 100% | 100% |
| `src/repositories/booking.repository.ts` | 66.15% | 40.62% | 100% | 72.88% |
| `src/repositories/event-search-filter.ts` | 100% | 100% | 100% | 100% |
| `src/repositories/event.repository.ts` | 77.63% | 52.94% | 100% | 86.76% |
| `src/repositories/user.repository.ts` | 80.95% | 50% | 100% | 80.95% |
| `src/routes/auth.routes.ts` | 100% | 100% | 100% | 100% |
| `src/routes/booking.routes.ts` | 100% | 100% | 100% | 100% |
| `src/routes/event.routes.ts` | 100% | 100% | 100% | 100% |
| `src/services/auth.service.ts` | 94.11% | 93.33% | 100% | 94.11% |
| `src/services/booking.service.ts` | 84.21% | 75.86% | 100% | 84.21% |
| `src/services/event.service.ts` | 91.35% | 87.83% | 100% | 91.35% |

**Frontend: 9 test files and 31 tests passed.**

| Frontend file | Statements | Branches | Functions | Lines |
| --- | ---: | ---: | ---: | ---: |
| **All files** | **90.2%** | **84.21%** | **93.2%** | **92.47%** |
| `src/App.tsx` | 100% | 100% | 100% | 100% |
| `src/api/api-client.ts` | 100% | 75% | 100% | 100% |
| `src/api/get-api-error-message.ts` | 83.33% | 80% | 100% | 83.33% |
| `src/auth/AuthContext.tsx` | 78.26% | 62.5% | 80% | 80.95% |
| `src/auth/ProtectedRoute.tsx` | 100% | 100% | 100% | 100% |
| `src/auth/decode-auth-token.ts` | 71.42% | 76.92% | 100% | 83.33% |
| `src/components/AppNavigation.tsx` | 100% | 100% | 100% | 100% |
| `src/components/Toast.tsx` | 100% | 100% | 100% | 100% |
| `src/pages/AdminPanel.tsx` | 85.24% | 61.11% | 85.71% | 87.27% |
| `src/pages/AuthForm.tsx` | 100% | 100% | 100% | 100% |
| `src/pages/BookingCard.tsx` | 100% | 100% | 100% | 100% |
| `src/pages/EventBookingControls.tsx` | 91.66% | 93.33% | 75% | 91.66% |
| `src/pages/EventCard.tsx` | 100% | 100% | 100% | 100% |
| `src/pages/EventFilterPanel.tsx` | 100% | 100% | 100% | 100% |
| `src/pages/EventForm.tsx` | 100% | 100% | 100% | 100% |
| `src/pages/EventSeatsForm.tsx` | 87.5% | 75% | 100% | 100% |
| `src/pages/EventsDashboard.tsx` | 100% | 83.33% | 100% | 100% |
| `src/pages/EventsResults.tsx` | 100% | 100% | 100% | 100% |
| `src/pages/LoginPage.tsx` | 91.66% | 50% | 100% | 91.66% |
| `src/pages/MyBookings.tsx` | 81.81% | 63.63% | 81.81% | 87.09% |
| `src/pages/RegisterPage.tsx` | 100% | 100% | 100% | 100% |
| `src/pages/auth-error.ts` | 83.33% | 80% | 100% | 83.33% |
| `src/pages/auth-validation.ts` | 100% | 100% | 100% | 100% |
| `src/pages/event-form-mappers.ts` | 100% | 100% | 100% | 100% |
| `src/pages/event-status.ts` | 100% | 100% | 100% | 100% |
| `src/types/event-filters.ts` | 100% | 100% | 100% | 100% |

Coverage artifacts are written to each package's ignored `coverage/` folder.

## My AI Usage

**Tools used:** Copilot AI assistance in VS Code, PowerShell, Jest with
ts-jest/Supertest, Vitest with React Testing Library, and a separate real
MongoDB test database.

**How I used them:** AI helped scaffold the backend and frontend, work through
features in RED/GREEN/REFACTOR steps, draft backend and UI tests, investigate
failures, review API and frontend behavior, and update project documentation.
I ran the tests and builds locally and used a temporary read-then-write
mutation to check whether the booking concurrency test detected overbooking.

**Reflection:** AI accelerated repetitive setup and test-writing, but its
outputs needed verification. The original booking concurrency test used
`execFileSync` in the request adapter, which blocked the event loop; its
`Promise.all` requests did not overlap. The test was replaced with fetch
requests against a separate test server, and a read-then-write mutation made
all five users book one ticket each against a two-seat event, confirming that
the test detects the race.
The search endpoint was initially left name-only even though the broader
search requirements called for more filters. Venue and category filters have
since been added, but date-range, price-range, and combined filters are not
implemented in this snapshot. I treated test results and repository evidence,
not AI assumptions, as the source of truth.

## Prompts

`prompts/event-ticket-booking-session.json` is the available exported
conversation metadata and transcript for this project. The export marks one
assistant response as truncated; missing text was not reconstructed. This is
the only file currently in `prompts/`.
