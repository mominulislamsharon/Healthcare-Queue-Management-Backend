# Borno Healthcare – Backend

## Demo Credentials

| Role   | Email           | Password |
| ------ | --------------- | -------- |
| Admin  | admin@test.com  | 12345678 |
| Doctor | doctor@test.com | 12345678 |

## Project Overview

Backend REST API for a multi-branch healthcare and diagnostic center management system.

## Technology Stack

- Node.js
- Express.js
- TypeScript
- PostgreSQL
- Prisma ORM
- JWT Authentication
- Zod Validation

## Features

- Authentication and role-based authorization
- Branch management
- Doctor and schedule management
- Appointment booking with duplicate slot prevention
- Patient queue management
- Laboratory test and report management
- Audit logging
- Dashboard statistics

## Installation & Setup

### 1. Clone Repository

```bash
git clone https://github.com/mominulislamsharon/Healthcare-Queue-Management-Backend.git
cd Borno-code-backend
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Environment Variables

Create a `.env` file in the root directory:

```env
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
DATABASE_URL="YOUR_POSTGRESQL_DATABASE_URL"
JWT_ACCESS_SECRET="YOUR_SECRET_KEY"
```

### 4. Generate Prisma Client

```bash
npx prisma generate
```

### 5. Run Database Migration

```bash
npx prisma migrate deploy
```

For local development:

```bash
npx prisma migrate dev
```

### 6. Start Development Server

```bash
npm run dev
```

Backend URL:

`http://localhost:5000`

API Base URL:

`http://localhost:5000/api`

## API Modules

| Module       | Endpoint            |
| ------------ | ------------------- |
| Auth         | `/api/auth`         |
| Branches     | `/api/branches`     |
| Doctors      | `/api/doctors`      |
| Schedules    | `/api/schedules`    |
| Appointments | `/api/appointments` |
| Queue        | `/api/queue`        |
| Laboratory   | `/api/lab`          |
| Audit Logs   | `/api/audit-logs`   |
| Dashboard    | `/api/dashboard`    |

## API Documentation

Postman Collection: [Add Postman Collection Link]

## Database Schema

Database: PostgreSQL

ORM: Prisma

Schema File: `prisma/schema.prisma`

## Build

```bash
npm run build
```

## Repository Links

- Frontend: https://github.com/mominulislamsharon/Healthcare-Queue-Management-Frontend

**Note:** All patient and medical data used in this project are fictional.
