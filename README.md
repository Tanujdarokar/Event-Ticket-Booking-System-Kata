# Event Ticket Booking System

## Project Overview

A full-stack event ticket booking kata with a TypeScript/Express/Mongoose API
and a React/Vite/Tailwind frontend. The backend currently provides the health
check, registration, admin event creation, upcoming-event listing, ticket
booking with atomic last-seat protection, and the authenticated user's booking
list. The frontend includes authentication forms, event discovery and search,
booking controls, booking history, and admin management screens.

Backend API work still pending includes login, event search/update/delete and
add-seats endpoints, and booking cancellation. The screenshots below show the
frontend with a local demo API and are not evidence of end-to-end integration.

## Setup

### Backend

Prerequisites: Node.js 20+ and a running MongoDB server.

```powershell
cd backend
npm install
Copy-Item .env.example .env
```

Set a private `JWT_SECRET` in `.env`. Configure `MONGO_URI` for the application
database and `TEST_MONGO_URI` for a separate real MongoDB test database. The
test setup reads `.env.test`; create it with a test-only database URI, for
example:

```env
TEST_MONGO_URI=mongodb://127.0.0.1:27017/event-ticket-booking-test
```

Run the backend, tests with coverage, or the TypeScript build:

```powershell
npm run dev
npm test -- --coverage
npm run build
```

### Frontend

```powershell
cd frontend
npm install
npm run dev
```

The frontend defaults to `http://localhost:3000/api`; set `VITE_API_URL` in
`frontend/.env.local` to use another backend URL. Run frontend tests with
coverage or build the production bundle:

```powershell
npm test -- --coverage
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

Run date: 2026-12-12.

| Area | Result | Statements | Branches | Functions | Lines |
| --- | --- | ---: | ---: | ---: | ---: |
| Backend (Jest) | 7 suites, 21 tests passed | 86.06% | 66.95% | 100% | 87.90% |
| Frontend (Vitest) | 9 files, 28 tests passed | 89.52% | 82.10% | 93.20% | 91.75% |

Both backend and frontend production builds passed. Coverage output is generated
under each package's ignored `coverage/` directory.

## My AI Usage

- AI assisted with backend project setup, TypeScript/Jest configuration, real MongoDB test harness, and the health-check TDD cycle.
- AI assisted with frontend Vite, React Router, Tailwind, Vitest setup, and the JWT-aware Axios client.
- AI assisted with registration/login forms, client-side validation, API errors, and token-based login navigation.
- AI assisted with JWT-backed auth context, unauthenticated route redirects, and admin-only route guards.
- AI assisted with the events dashboard loading, card, empty, and error states.
- AI assisted with event search and filter controls, query parameter mapping, and reset behavior.
- AI assisted with event-card booking controls, quantity bounds, availability checks, and booking feedback.
- AI assisted with the protected My Bookings page, conditional cancellation, and client-side status updates.
- AI assisted with admin event creation, editing, deletion, add-seats controls, and duplicate-code error feedback.
- AI assisted with accessible skeleton loading, responsive toast notifications, and live-region feedback.
- AI assisted with the dark responsive navigation, event discovery hero, category badges, availability ribbons, and shared event-start checks.
- AI assisted with the coverage report, local demo screenshots, and project wrap-up documentation.

The available conversation export is in [prompts/event-ticket-booking-session.json](prompts/event-ticket-booking-session.json).
The export interface marked one assistant response as truncated; missing text was not reconstructed.
