# MediCare Hospital Management System

A full-stack Hospital Management System built with **React + Vite**, **Node.js + Express**, and **SQLite**, featuring JWT authentication, bcrypt password hashing, patient self-service portals, appointment scheduling, and an administrator management dashboard.

> **Demo Disclaimer:** This is an educational demonstration project using JWT authentication and SQLite with fictional patient, doctor, and medical record data only.

## Project Structure

```
hospital-management-system/
├── backend/         # Node.js + Express REST API (port 5000)
├── frontend/        # React.js + Vite web application (port 5173)
├── database/        # SQLite database (medicare.db) & schema.sql
└── README.md
```

## Database Tables

1. `users` — User credentials and role (`patient` or `admin`)
2. `patients` — Patient profiles linked to `users`
3. `doctors` — Medical specialists, qualifications, experience, availability, and fees
4. `appointments` — Scheduled appointments with unique IDs (`APT-YYYY-XXXX`)
5. `medical_records` — Fictional demo diagnoses, prescriptions, and clinical notes

## Demo Accounts

- **Patient Login:** `patient@medicare-demo.example` / `Patient@123`
- **Admin Login:** `admin@medicare-demo.example` / `Admin@123`

## Running Locally (Separate Terminals)

### 1. Backend (Port 5000)
```bash
cd backend
npm install
npm run init-db
npm start
```

### 2. Frontend (Port 5173)
```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.
