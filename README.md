# Doctor Tracker — Backend API

- **Live Backend API:** https://api.identio.me (Health: https://api.identio.me/health)
- **Live Frontend:** https://identio.me
- **Admin Demo Credentials:** `admin@identio.me` / `Admin@123456`

## Description
Doctor Tracker Backend is a secure, RESTful Express + TypeScript API powering the Doctor Tracker administrative portal. It provides JWT-based authentication, Zod-validated CRUD operations for doctors and patients, server-side pagination/search/filtering with MongoDB indexes, and aggregation pipelines for dashboard analytics.

## Setup Guide
1. Clone the repository:
   ```bash
   git clone https://github.com/aaliahammedpriom/doctor-tracker-backend.git
   cd doctor-tracker-backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Copy `.env.example` to `.env` and fill in your MongoDB Atlas URI, JWT secret, admin credentials, and Cloudinary keys:
   ```bash
   cp .env.example .env
   ```
4. Run in development:
   ```bash
   npm run dev
   ```
5. Build and run in production:
   ```bash
   npm run build
   npm start
   ```

## System Architecture
- **Express + TypeScript**: Modular MVC-style structure (`routes/`, `controllers/`, `models/`, `validators/`, `middleware/`).
- **MongoDB + Mongoose**: Indexed schemas for `users`, `doctors` (`createdAt`, `{ specialization, createdAt }`), and `patients` (`{ doctorId, createdAt }`, `condition`, `name`).
- **Authentication**: `bcrypt` password hashing + `jsonwebtoken` (HTTP-only cookie & Bearer token) protecting all `/api/doctors`, `/api/patients`, `/api/dashboard`, and `/api/upload` routes.
- **Validation & Error Handling**: Zod schemas validate all request bodies; centralized `errorHandler` formats all errors as `{ success: false, message }`.

## Technical Decisions
1. **Zod over manual validation**: Using Zod schemas in `validate.middleware.ts` guarantees type-safe request parsing and consistent 400 validation error messages without boilerplate `if/else` checks in every controller.
2. **MongoDB Aggregation Pipelines for Dashboard Stats**: Computing `patientsPerDoctor` and `dailyPatients` (last 30 days) directly in MongoDB avoids loading large patient collections into Node.js memory and scales cleanly as records grow.

## API Endpoints
| Method | Endpoint | Description | Auth |
| :--- | :--- | :--- | :---: |
| `GET` | `/health` | Server health check | No |
| `POST` | `/api/auth/login` | Admin login (returns JWT + cookie) | No |
| `POST` | `/api/auth/logout` | Admin logout | Yes |
| `GET` | `/api/auth/me` | Get current authenticated admin | Yes |
| `GET` | `/api/doctors` | List doctors (search, date/specialization filter, pagination) | Yes |
| `POST` | `/api/doctors` | Create a new doctor | Yes |
| `GET` | `/api/doctors/:id/patients` | Get doctor details & assigned patients | Yes |
| `POST` | `/api/doctors/:id/patients` | Assign/create patient under a doctor | Yes |
| `DELETE` | `/api/doctors/:id/patients/:patientId` | Unlink patient from doctor | Yes |
| `GET` | `/api/patients` | List patients (search, date/condition filter, pagination) | Yes |
| `POST` | `/api/patients` | Create a patient (with optional doctor) | Yes |
| `GET` | `/api/patients/:id` | Get patient details & consulting doctors | Yes |
| `PATCH` | `/api/patients/:id` | Update patient information | Yes |
| `DELETE` | `/api/patients/:id` | Delete a patient | Yes |
| `GET` | `/api/dashboard/stats` | Aggregated dashboard counts & chart data | Yes |
| `GET` | `/api/upload/signature` | Cloudinary signed upload parameters | Yes |

