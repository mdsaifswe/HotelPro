# HotelPro – Feature Traceability Matrix

This matrix maps every required functional, administrative, security, and architectural feature of **HotelPro** to its frontend UI component/page, backend REST API endpoint, database model/operation, automated test ID, and verified status.

| Feature ID | Feature Description | Frontend Page / Component | Backend Endpoint | Database Model / Operation | Test Case | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| FT-01 | Guest registration (forced `guest` role) | `RegisterPage.jsx` | `POST /api/auth/register` | `User.create` (bcrypt hash) | `AUTH-01` | Verified |
| FT-02 | Duplicate email rejection | `RegisterPage.jsx` | `POST /api/auth/register` | `User.findOne` / unique `email` index | `AUTH-02` | Verified |
| FT-03 | Guest & Admin login with JWT | `LoginPage.jsx` | `POST /api/auth/login` | `User.findOne` + `comparePassword` | `AUTH-03`, `AUTH-04` | Verified |
| FT-04 | Persistent JWT session & auth context | `AuthContext.jsx`, `ProtectedRoute.jsx` | `GET /api/auth/me` | `User.findById` | `AUTH-05`, `AUTH-06` | Verified |
| FT-05 | Profile view & update | `ProfilePage.jsx` | `PATCH /api/auth/profile` | `User.save` (whitelisted fields) | `AUTH-07` | Verified |
| FT-06 | Browse, search, filter, sort & paginate rooms | `RoomsPage.jsx`, `RoomFilters.jsx`, `RoomCard.jsx` | `GET /api/rooms` | `Room.find` + `countDocuments` | `ROOM-01`, Vitest | Verified |
| FT-07 | Room details & reserved date ranges | `RoomDetailsPage.jsx` | `GET /api/rooms/:id` | `Room.findById`, `Booking.find` | `ROOM-01` | Verified |
| FT-08 | Live room availability & price calculation | `BookingForm.jsx` | `GET /api/rooms/availability` | `Room.findById`, `Booking.findOne` | `ROOM-05`, Vitest | Verified |
| FT-09 | Transactional booking with night locks | `BookingForm.jsx` | `POST /api/bookings` | `Booking.create` + `ReservationLock.insertMany` (ACID) | `BOOK-01` | Verified |
| FT-10 | Double-booking & overlap rejection | `BookingForm.jsx` | `POST /api/bookings` | Overlap query + unique `lockKey` | `BOOK-02`, `BOOK-09` | Verified |
| FT-11 | Date range & guest capacity validation | `BookingForm.jsx` | `POST /api/bookings` | `validateBookingDates`, `maxGuests` check | `BOOK-03`, `BOOK-04`, `BOOK-05` | Verified |
| FT-12 | Personal booking history & details | `MyBookingsPage.jsx`, `BookingDetailsPage.jsx` | `GET /api/bookings/my-bookings`, `GET /api/bookings/:id` | `Booking.find`, `Booking.findById` | `BOOK-06` | Verified |
| FT-13 | Idempotent cancellation & lock release | `MyBookingsPage.jsx`, `BookingDetailsPage.jsx` | `PATCH /api/bookings/:id/cancel` | `Booking.save` + `ReservationLock.deleteMany` | `BOOK-07`, `BOOK-08` | Verified |
| FT-14 | Admin dashboard statistics, occupancy & revenue | `AdminDashboardPage.jsx`, `AdminOverviewTab.jsx` | `GET /api/admin/dashboard` | `Room`, `User`, `Booking` aggregations | `ADMIN-01`, `ADMIN-02` | Verified |
| FT-15 | Admin room CRUD & safe delete protection | `AdminRoomsTab.jsx` | `POST/PUT/DELETE /api/rooms/:id` | `Room` CRUD + active booking check | `ROOM-02`, `ROOM-03`, `ROOM-04` | Verified |
| FT-16 | Admin booking lifecycle (`pending -> confirmed -> checked_in -> checked_out -> completed`) & timestamps | `AdminBookingsTab.jsx`, `BookingDetailsPage.jsx` | `GET /api/bookings`, `PATCH /api/admin/bookings/:id/status` | Transactional transitions, `checkedInAt`/`checkedOutAt`, lock sync | `ADMIN-03`, `ADMIN-04`, Vitest | Verified |
| FT-17 | Admin user management & privilege safeguards | `AdminUsersTab.jsx` | `GET /api/admin/users`, `PATCH /api/admin/users/:id` | `User` queries + role/admin guards | `ADMIN-05` | Verified |
| FT-18 | Premium homepage & fallback imagery | `HomePage.jsx`, `HeroCarousel.jsx`, `ImageWithFallback.jsx` | `GET /api/rooms` | `Room.find` | Vitest UI Suite + Vite Build | Verified |
| FT-19 | Security hardening (Helmet, CORS, Rate Limit, Sanitize) | `api.js` | `app.js`, `authMiddleware.js`, `rateLimitMiddleware.js` | NoSQL sanitize, JWT, bcrypt | `AUTH-01`..`07`, `ADMIN-01`..`05` | Verified |
| FT-20 | Idempotent database seed script | N/A (CLI Script) | N/A | `server/scripts/seed.js` (`User`, `Room`) | `node -c` syntax check | Implemented (Live DB seed not executed in environment without mongod/Docker) |
