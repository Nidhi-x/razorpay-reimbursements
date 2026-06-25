# Razorpay Reimbursement System - Backend API

This is a Node.js/Express-based backend system for managing employee reimbursements with role-based access control (EMP, RM, APE, CFO).

## 🚀 Getting Started

### 1. Prerequisites
- Node.js (v14+)
- PostgreSQL (Local or Supabase)

### 2. Installation
```bash
npm install
```

### 3. Environment Setup
Create a `.env` file in the root directory and add your PostgreSQL connection string:
```bash
cp .env.example .env
```
Update the `DATABASE_URL` in `.env` with your actual database credentials.

### 4. Database Setup
Run migrations to create tables and seed the initial CFO account:
```bash
npm run db:migrate
npm run db:seed-data
```

### 5. Running the Server
The server is strictly configured to run on **Port 7002**.
```bash
npm run dev
```

## 🛠 Tech Stack
- **Framework**: Express.js
- **Database**: PostgreSQL (pg pool)
- **Authentication**: Cookie-based JWT
- **Password Hashing**: Bcryptjs

## 🗃 Database Schema Note
To avoid conflicts with internal Supabase/Postgres auth tables, all application tables are prefixed with `app_`:
- `app_users`
- `app_employee_manager_map`
- `app_reimbursements`

## 🗝 Root Credentials (CFO)
- **Email**: `cfo@org.com`
- **Password**: `CFO#ORG@April2026`

## 📍 API Endpoints (Base URL: http://localhost:7002/rest)

### Onboarding
- `POST /onboardings/register` - Create EMP account (@org.com only)
- `POST /onboardings/login` - Login and receive auth cookie
- `POST /onboardings/logout` - Clear auth cookie

### Roles (CFO Only)
- `POST /roles/assign` - Assign roles to users

### Employees
- `GET /employees` - List employees based on role permissions
- `POST /employees/assign` - Map EMP to RM (CFO Only)
- `DELETE /employees/assign` - Remove EMP-RM mapping (CFO Only)

### Reimbursements
- `POST /reimbursements` - EMP raises a request
- `GET /reimbursements` - Role-based list of requests
- `PATCH /reimbursements` - RM/APE/CFO approves or rejects
- `GET /reimbursements/:userId` - Manager views specific subordinate's requests
