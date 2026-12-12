"# Event Ticket Booking System

## Project Overview

## Setup

### Backend

```bash
cd backend
npm install
cp .env.example .env
npm run dev
```

Create `backend/.env.test` with a separate real MongoDB database URI:

```env
TEST_MONGO_URI=mongodb://127.0.0.1:27017/event-ticket-booking-test
```

Run backend checks:

```bash
npm test
npm run build
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Set `VITE_API_URL` in `frontend/.env.local` to override the backend API URL.
Run frontend tests with `npm test` and create a production build with
`npm run build`.

## Screenshots

## Test Report

## My AI Usage"

- AI assisted with backend project setup, TypeScript/Jest configuration, real MongoDB test harness, and the health-check TDD cycle."
- AI assisted with frontend Vite, React Router, Tailwind, Vitest setup, and the JWT-aware Axios client."
- AI assisted with registration/login forms, client-side validation, API errors, and token-based login navigation."
- AI assisted with JWT-backed auth context, unauthenticated route redirects, and admin-only route guards."
- AI assisted with the events dashboard loading, card, empty, and error states."
- AI assisted with event search and filter controls, query parameter mapping, and reset behavior."
- AI assisted with event-card booking controls, quantity bounds, availability checks, and booking feedback."
- AI assisted with the protected My Bookings page, conditional cancellation, and client-side status updates."
- AI assisted with admin event creation, editing, deletion, add-seats controls, and duplicate-code error feedback."
- AI assisted with accessible skeleton loading, responsive toast notifications, and live-region feedback."
- AI assisted with the dark responsive navigation, event discovery hero, category badges, availability ribbons, and shared event-start checks."
"# Event-Ticket-Booking-System-Kata" 
