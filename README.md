# Hopp Events — Host Dashboard & Check-In

Full-stack event check-in system built for Hopp's take-home assessment.

## Stack

- Backend: Node.js + TypeScript + Express
- Database: PostgreSQL via Prisma ORM
- Frontend: React + Vite + Tailwind CSS.

---

## Setup

### 1. Database

This project uses a hosted Prisma Postgres database. Set your connection string in `backend/.env`:

```env
DATABASE_URL="your-postgres-connection-string"
```

### 2. Run migrations

```bash
cd backend
npx prisma migrate deploy
```

### 3. Seed the database

Generates 335 realistic attendees (300 confirmed, 20 waitlisted, 15 cancelled) and 3 stations using Faker.

```bash
cd backend
npm run seed
```

### 4. Start the backend

```bash
cd backend
npm run dev
```

Server runs on `http://localhost:3000`

### 5. Start the frontend

```bash
cd frontend
npm run dev
```

Frontend runs on `http://localhost:5174`

---

## API Routes

| Method | Route | Description |
|--------|-------|-------------|
| POST | `/check-in` | Check in by QR token, email, or phone |
| POST | `/batch-check-in` | Sync offline scan queue |
| GET | `/attendees` | Guest list with search, filter, pagination |
| GET | `/attendees/export` | Download full guest list as CSV |
| PATCH | `/attendees/:id/status` | Update attendee status |
| GET | `/stats` | Live dashboard stats |

---

## Design Decisions

### Idempotency

Enforced at the database level via a `@unique` constraint on `CheckIn.attendeeId`. This means no matter how many times the same QR is scanned — even simultaneously — only one `CheckIn` row can ever exist per attendee. The second insert fails with a Postgres unique violation (`P2002`), which is caught and returned as a meaningful `409` response with the station name where they were already checked in.

### Concurrency

The check-in route wraps the attendee lookup and `CheckIn` insert inside a `prisma.$transaction` with `isolationLevel: "Serializable"`. This prevents two concurrent requests from both reading the attendee as `CONFIRMED`, both passing the status check, and both attempting to insert. With serializable isolation, one transaction will be rolled back by Postgres when it detects a conflict. Combined with the unique constraint, this gives two layers of protection.

### Offline Sync

The frontend queues scans in `localStorage` when offline. When connectivity is restored, the queue is flushed via `POST /batch-check-in` which accepts an array of scans with client-side timestamps (`scannedAt`). The server processes each scan independently and returns a per-scan result:

- `SUCCESS` — checked in
- `DUPLICATE` — already checked in elsewhere
- `NOT_CONFIRMED` — attendee is cancelled or waitlisted
- `INVALID` — QR token not found
- `ERROR` — unexpected failure

Both `scannedAt` (client timestamp) and `processedAt` (server timestamp) are stored, preserving the true scan time even after a delayed sync.

### Check-in Rate

Calculated as the number of check-ins with `processedAt` in the last 5 minutes, divided by 5, giving arrivals per minute. The stats endpoint is polled every 5 seconds from the frontend.
