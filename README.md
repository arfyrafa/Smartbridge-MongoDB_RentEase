# RentEase (HouseHunt) - MERN Stack Application

Full-stack House Rent & Property Management web application built with MongoDB, Express.js, React 18 (Vite), and Node.js according to `PRD RentEase - House Rent Web Application (MERN).pdf`.

## Features (MVP)

- **Authentication & Role-Based Access Control**: Register (`renter` / `owner`), Login (JWT 1d), Forgot/Reset Password, Protected Routes, and automatic session expiry handling.
- **Admin Approval Workflow**: New Owner accounts start with `granted: false` and require Admin approval before managing properties.
- **Property Management (Owner)**: Create, edit, delete, and toggle availability (`Available` / `Unavailable`) with multi-image upload (`multer`, JPG/PNG/WEBP up to 2 MB).
- **Property Search & Discovery (Public / Renter)**: Search by address, filter by ad type (`rent`/`sale`), property type (`residential`/`commercial`), price range, availability, sorting, and server-side pagination.
- **Booking Workflow**: Renters submit booking requests (`pending`) and view Booking History; Owners mark bookings as `booked` / `pending` / `cancelled` with automatic property availability sync.
- **Admin Dashboard**: Summary statistics and management tables for All Users (Grant/Ungrant/Delete), All Properties, and All Bookings.

## Setup & Run

### 1. Backend
```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your MONGO_URI and JWT_SECRET
npm run seed   # Creates the initial Admin account
npm run dev    # Starts Express server on http://localhost:8000
```

### 2. Frontend
```bash
cd frontend
npm install
cp .env.example .env
npm run dev    # Starts Vite dev server on http://localhost:5173
```

## API Endpoints

- `GET /api/health` — Health check
- `POST /api/user/register` | `POST /api/user/login` | `GET /api/user/me`
- `POST /api/user/forgot-password` | `POST /api/user/reset-password/:token`
- `GET /api/properties` | `GET /api/properties/:id`
- `POST /api/user/bookings` | `GET /api/user/bookings` | `PATCH /api/user/bookings/:id/cancel`
- `POST /api/owner/properties` | `GET /api/owner/properties` | `PUT /api/owner/properties/:id` | `DELETE /api/owner/properties/:id` | `PATCH /api/owner/properties/:id/availability`
- `GET /api/owner/bookings` | `PATCH /api/owner/bookings/:id/status`
- `GET /api/admin/users` | `PATCH /api/admin/users/:id/grant` | `DELETE /api/admin/users/:id`
- `GET /api/admin/properties` | `DELETE /api/admin/properties/:id`
- `GET /api/admin/bookings` | `GET /api/admin/stats`


## API Endpoints

- `GET /api/health` — Health check
- `POST /api/user/register` | `POST /api/user/login` | `GET /api/user/me`
- `POST /api/user/forgot-password` | `POST /api/user/reset-password/:token`
- `GET /api/properties` | `GET /api/properties/:id`
- `POST /api/user/bookings` | `GET /api/user/bookings` | `PATCH /api/user/bookings/:id/cancel`
- `POST /api/owner/properties` | `GET /api/owner/properties` | `PUT /api/owner/properties/:id` | `DELETE /api/owner/properties/:id` | `PATCH /api/owner/properties/:id/availability`
- `GET /api/owner/bookings` | `PATCH /api/owner/bookings/:id/status`
- `GET /api/admin/users` | `PATCH /api/admin/users/:id/grant` | `DELETE /api/admin/users/:id`
- `GET /api/admin/properties` | `DELETE /api/admin/properties/:id`
- `GET /api/admin/bookings` | `GET /api/admin/stats`