# HotelPro – Complete Hotel Booking & Management Solution

**HotelPro** is a full-stack MERN (MongoDB, Express.js, React.js, Node.js) hotel booking and hospitality management platform. It provides a responsive guest booking experience alongside a role-protected Administrator Dashboard, backed by JWT authentication, strict MVC separation, and **database-level ACID transactional double-booking protection**.

---

## Table of Contents
1. [Key Features](#key-features)
2. [Technology Stack](#technology-stack)
3. [Architecture Overview](#architecture-overview)
4. [Folder Structure](#folder-structure)
5. [Prerequisites](#prerequisites)
6. [Installation & Setup](#installation--setup)
7. [Environment Configuration](#environment-configuration)
8. [MongoDB Replica Set Setup](#mongodb-replica-set-setup)
9. [Running the Application](#running-the-application)
10. [Database Seeding & Default Admin Credentials](#database-seeding--default-admin-credentials)
11. [API Endpoints Overview](#api-endpoints-overview)
12. [Automated Testing](#automated-testing)
13. [Security Notes & Production Hardening](#security-notes--production-hardening)
14. [Troubleshooting](#troubleshooting)
15. [Git & GitHub Submission](#git--github-submission)
16. [Future Enhancements](#future-enhancements)

---

## Key Features

### Guest Experience
- **Authentication & Profile**: Registration (strictly assigned `guest` role), JWT login, persistent session restoration, profile updates, and secure logout.
- **Room Discovery**: Browse rooms with search (title/description/category), min/max price filtering, guest capacity filtering, multi-amenity selection, date-range availability filtering, sorting, and pagination.
- **Room Details & Live Pricing**: Image gallery with automatic local SVG fallback (`room-fallback.svg`), upcoming reserved date notices, live backend availability check, automatic night calculation, and itemized price summary.
- **Reservation Lifecycle**: Transactional booking creation, personal booking history with status filtering, detailed reservation confirmation view, and idempotent self-service cancellation.

### Administrator Dashboard
- **Overview Tab**: Live database metrics (total rooms, registered users, total/confirmed/pending/cancelled bookings, and non-cancelled revenue) plus recent reservations.
- **Manage Rooms Tab**: Add/edit rooms, configure multiple image URLs and amenities, toggle room availability (`isAvailable`), and delete unbooked rooms (with automatic 409 Conflict protection if active reservations exist).
- **Manage Bookings Tab**: Search reservations by guest/email/room/ID, filter by status and date range, inspect full booking details, update booking statuses with transition validation, and cancel reservations safely.
- **Manage Users Tab**: Search registered users, filter by role, inspect user booking history, update permitted profile details, and activate/deactivate guest accounts (with safeguards blocking privilege escalation and admin deactivation).

### Booking Consistency & Concurrency Protection
- **UTC Date-Only Policy**: All check-in and check-out dates are normalized to UTC midnight (`YYYY-MM-DDT00:00:00.000Z`), rejecting past dates, invalid calendar dates, and invalid ranges.
- **Overlap Formula**: `existing.checkIn < requested.checkOut AND existing.checkOut > requested.checkIn` evaluated against blocking statuses (`pending`, `confirmed`).
- **Atomic Night Locks**: Every reservation executes inside a **MongoDB multi-document ACID transaction** creating both the `Booking` document and per-night `ReservationLock` documents (`lockKey: "${roomId}_${YYYY-MM-DD}"` with a unique index). Concurrent requests attempting to book overlapping dates collide deterministically and roll back cleanly with `409 Conflict`.

---

## Technology Stack

- **Frontend**: React 18, Vite 6, Tailwind CSS 3, React Router DOM 6, Axios, React Hot Toast, Lucide React
- **Backend**: Node.js, Express.js, Mongoose 8, MongoDB, JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, `helmet`, `cors`, `express-rate-limit`, `express-validator`, `express-async-handler`, `morgan`
- **Testing & Quality**: Jest, Supertest, `mongodb-memory-server` (`MongoMemoryReplSet`), Vitest, React Testing Library, ESLint

---

## Architecture Overview

HotelPro follows a decoupled client-server architecture:
- **`client/`**: Single-page React application communicating with the backend REST API via centralized Axios service modules (`src/services/`) and React Context (`AuthContext.jsx`).
- **`server/`**: Strict MVC REST API separating Mongoose data models (`models/`), validation/security/auth middleware (`middleware/`), business controllers (`controllers/`), Express route definitions (`routes/`), and shared utilities (`utils/`).

---

## Folder Structure

```text
HotelPro/
├── client/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── admin/
│   │   │   ├── booking/
│   │   │   ├── common/
│   │   │   ├── home/
│   │   │   └── rooms/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── tests/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── scripts/
│   ├── tests/
│   ├── utils/
│   ├── app.js
│   ├── package.json
│   └── server.js
├── docs/
│   ├── brainstorming/
│   ├── requirement-analysis/
│   ├── project-planning/
│   ├── project-design/
│   ├── project-development/
│   ├── project-testing/
│   └── main-documentation/
├── docker-compose.yml
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

---

## Prerequisites

- **Node.js** v18+ (verified on v24.19.0) and **npm** v9+
- **MongoDB** running as a Replica Set (via Docker Compose included in this repo, local `mongod --replSet rs0`, or **MongoDB Atlas**)
- **Git**

---

## Installation & Setup

Install dependencies for the root workspace, backend server, and frontend client:

```bash
npm run install:all
```

Or install each workspace individually:

```bash
npm install
npm --prefix server install
npm --prefix client install
```

---

## Environment Configuration

1. Copy the example environment files:

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```
*(On Windows PowerShell, use `Copy-Item server/.env.example server/.env` and `Copy-Item client/.env.example client/.env`.)*

2. Generate a strong cryptographic `JWT_SECRET`:

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

3. Update `server/.env`:
   - `PORT=5000`
   - `NODE_ENV=development`
   - `MONGO_URI=mongodb://127.0.0.1:27017/hotelpro?replicaSet=rs0`
   - `JWT_SECRET=<your_generated_64_byte_hex_secret>`
   - `JWT_EXPIRE=7d`
   - `CLIENT_URL=http://localhost:5173`

4. Update `client/.env`:
   - `VITE_API_URL=http://localhost:5000/api`

---

## MongoDB Replica Set Setup

Multi-document ACID transactions (`session.withTransaction`) require MongoDB to run as a replica set.

### Local Development via Docker Compose
Start a pre-configured single-node MongoDB replica set (`rs0`):

```bash
docker compose up -d
```

### Production (MongoDB Atlas)
MongoDB Atlas clusters run as replica sets by default. Set `MONGO_URI` in `server/.env` to your Atlas SRV connection string:

```text
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/hotelpro?retryWrites=true&w=majority
```

---

## Running the Application

1. **Start the Backend API Server**:
```bash
npm run dev:server
```
*(Or production mode: `npm run start:server`)*

2. **Start the Frontend Development Server** (in a second terminal):
```bash
npm run dev:client
```

3. Open `http://localhost:5173` in your browser.
4. Production frontend build:
```bash
npm run build
```

---

## Database Seeding & Default Admin Credentials

Run the idempotent seed script to create the default administrator account and 8 sample hotel rooms without deleting existing users or bookings:

```bash
npm run seed
```

**Default Development Administrator Credentials**:
- **Email**: `admin@hotelpro.com`
- **Password**: `admin123`
- **Role**: `admin`

> **SECURITY WARNING**: These default credentials are strictly for local development and evaluation. Change the administrator password immediately before any staging or production deployment.

---

## API Endpoints Overview

| Group | Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- | :--- |
| Health | `GET` | `/api/health` | Public | API and database replica-set health status |
| Auth | `POST` | `/api/auth/register` | Public | Register a new guest account |
| Auth | `POST` | `/api/auth/login` | Public | Authenticate user and issue JWT |
| Auth | `GET` | `/api/auth/me` | Private | Retrieve current authenticated user profile |
| Auth | `PATCH` | `/api/auth/profile` | Private | Update allowed profile fields |
| Rooms | `GET` | `/api/rooms` | Public | Search, filter, sort, and paginate rooms |
| Rooms | `GET` | `/api/rooms/availability` | Public | Verify date-range availability and price |
| Rooms | `GET` | `/api/rooms/:id` | Public | Room details and upcoming reserved dates |
| Rooms | `POST` | `/api/rooms` | Admin | Create a new room |
| Rooms | `PUT` | `/api/rooms/:id` | Admin | Update room details or availability |
| Rooms | `DELETE` | `/api/rooms/:id` | Admin | Delete room (blocked if active bookings exist) |
| Bookings | `POST` | `/api/bookings` | Private | Create transactional booking with night locks |
| Bookings | `GET` | `/api/bookings/my-bookings` | Private | List current user's bookings |
| Bookings | `GET` | `/api/bookings/:id` | Owner/Admin | Retrieve single booking details |
| Bookings | `PATCH` | `/api/bookings/:id/cancel` | Owner/Admin | Idempotent cancellation & lock release |
| Bookings | `GET` | `/api/bookings` | Admin | Search and filter all reservations |
| Admin | `GET` | `/api/admin/dashboard` | Admin | Live business KPIs and recent bookings |
| Admin | `GET` | `/api/admin/users` | Admin | Search and filter registered users |
| Admin | `GET` | `/api/admin/users/:id` | Admin | View user profile and booking history |
| Admin | `PATCH` | `/api/admin/users/:id` | Admin | Update user info or active status (safeguarded) |
| Admin | `PATCH` | `/api/admin/bookings/:id/status` | Admin | Validated transactional status transitions |

---

## Automated Testing

Run all backend (Jest + Supertest + `MongoMemoryReplSet`) and frontend (Vitest + React Testing Library) tests:

```bash
npm test
```

Run individually:

```bash
npm run test:server
npm run test:client
```

Run ESLint checks across both workspaces:

```bash
npm run lint
```

---

## Security Notes & Production Hardening

- Passwords are hashed using `bcryptjs` (10 salt rounds) and excluded from all API responses (`select: false` + `toJSON` transform).
- `helmet` enforces secure HTTP headers, `cors` restricts origins to `CLIENT_URL`, and `express.json({ limit: '100kb' })` prevents oversized payload attacks.
- Authentication routes are protected by `express-rate-limit`.
- Request bodies, query strings, and params are recursively sanitized against `$` and `.` MongoDB operator injection.
- **Production Checklist**: Rotate `JWT_SECRET`, change the default admin password, enforce HTTPS/TLS termination, restrict CORS to your production domain, and enable MongoDB Atlas IP allowlisting.

---

## Troubleshooting

- **MongoDB Transaction Error (`Transaction numbers are only allowed on a replica set member`)**: Ensure MongoDB is started with `--replSet rs0` (via `docker compose up -d`) or connected to MongoDB Atlas.
- **CORS Error in Browser**: Verify `CLIENT_URL` in `server/.env` matches the exact origin of the Vite dev server (`http://localhost:5173`).
- **401 Unauthorized on Page Refresh**: Ensure `JWT_SECRET` has not changed between token issuance and server restarts.

---

## Git & GitHub Submission

```bash
git init
git add .
git commit -m "Initial commit: HotelPro complete MERN project"
git branch -M main
git remote add origin YOUR_GITHUB_REPOSITORY_URL
git push -u origin main
```

---

## Future Enhancements

- Stripe/Paystack online payment gateway integration with webhook verification
- Automated email confirmations and PDF invoice attachments via Nodemailer
- Dynamic seasonal pricing rules and promotional discount codes
- Multi-property tenant support and housekeeping shift scheduling
