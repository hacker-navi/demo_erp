# CampusConnect ERP 🎓

### College ERP & Learning Management System

A production-quality, full-stack College ERP built with **Node.js / Express** backend and **React 19** frontend, powered by **MongoDB**.

---

## 📋 Table of Contents

1. [Features](#-features)
2. [Tech Stack](#-tech-stack)
3. [Project Structure](#-project-structure)
4. [Getting Started (Step-by-Step)](#-getting-started)
5. [Environment Variables](#-environment-variables)
6. [API Documentation](#-api-documentation)
7. [Deployment Guide](#-deployment-guide)
8. [Default Credentials](#-default-credentials)
9. [Running Tests](#-running-tests)
10. [Contributing](#-contributing)

---

## ✨ Features

### Admin Module
- 📊 Dashboard with charts (students per dept, enrollment stats)
- 🎓 Full Student CRUD (create, search, paginate, deactivate)
- 👨‍🏫 Full Faculty CRUD
- 🏛️ Department, Course, Subject, Section, Semester management
- 📢 Broadcast notifications to all users
- 📋 Download PDF/Excel reports (attendance, marks, students, faculty)

### Faculty Module
- ✅ Mark bulk attendance with per-student present/absent/late toggle
- 📝 Enter marks with auto-grade calculation (O, A+, A, B+, B, C, F)
- 📄 Upload study materials (PDF, PPT, DOCX) for students
- 📋 Create assignments, view submissions, grade with feedback
- ❓ Create quizzes with MCQs, publish/unpublish
- 👥 View students by section

### Student Module
- 📊 Dashboard with CGPA, attendance %, pending tasks
- ✅ Subject-wise attendance with visual progress bars and warnings
- 📝 Published marks with grade badges and percentage bars
- 📚 Download study materials uploaded by faculty
- 📋 Submit assignments, track status (pending/submitted/graded/late)
- 🗓️ Class timetable with today's schedule highlighted
- ❓ Attempt online quizzes — auto-graded
- 🔔 Notifications (mark read, mark all read)
- 👤 Profile page with editable info and password change

### AI Module (All Roles)
- 📤 Upload PDF → extract text (pdf-parse)
- 📝 Generate summaries (concise/detailed/bullet points)
- 🃏 Interactive flashcards (click to flip)
- ❓ MCQ quiz generation with auto-grading
- 💬 AI chatbot — Q&A from uploaded content

---

## 🛠 Tech Stack

| Layer        | Technology                                      |
|--------------|--------------------------------------------------|
| Frontend     | React 19, Vite 6, Tailwind CSS 3, React Router v6 |
| State Mgmt   | TanStack React Query v5, Context API            |
| Forms        | React Hook Form                                  |
| Charts       | Chart.js 4 + react-chartjs-2                    |
| HTTP Client  | Axios (with JWT interceptor + auto-refresh)      |
| Backend      | Node.js, Express 4, ES Modules                  |
| Auth         | JWT (access 30m, refresh 7d) + bcryptjs          |
| Database     | MongoDB (Mongoose ODM) / MongoDB Atlas (cloud)   |
| Reports      | PDFKit (PDF), ExcelJS (Excel)                    |
| AI           | OpenAI GPT, pdf-parse (PDF extraction)           |
| Logging      | Morgan (HTTP), Winston (application)             |
| Security     | express-rate-limit, CORS, Helmet-style headers   |

---

## 📁 Project Structure

```
CampusConnect2/
├── server/                       ← Express.js Backend
│   ├── index.js                  ← App entry point
│   ├── src/
│   │   ├── config/
│   │   │   ├── settings.js       ← Env vars & app config
│   │   │   └── db.js             ← MongoDB connection (Mongoose)
│   │   ├── models/               ← 21 Mongoose models
│   │   │   ├── User.js           ← User accounts & auth
│   │   │   ├── Student.js        ← Student profiles
│   │   │   ├── Faculty.js        ← Faculty profiles
│   │   │   ├── Department.js     ← Academic departments
│   │   │   ├── Course.js         ← Degree programs
│   │   │   ├── Subject.js        ← Individual subjects
│   │   │   ├── Section.js        ← Class sections
│   │   │   ├── Semester.js       ← Academic semesters
│   │   │   ├── AcademicYear.js   ← Academic year periods
│   │   │   ├── Attendance.js     ← Attendance records
│   │   │   ├── Marks.js          ← Student marks/grades
│   │   │   ├── Assignment.js     ← Faculty assignments
│   │   │   ├── AssignmentSubmission.js ← Student submissions
│   │   │   ├── Quiz.js           ← Quiz definitions
│   │   │   ├── QuizQuestion.js   ← Quiz MCQs
│   │   │   ├── QuizAttempt.js    ← Student quiz attempts
│   │   │   ├── Note.js           ← Study materials/notes
│   │   │   ├── Notification.js   ← User notifications
│   │   │   ├── Timetable.js      ← Class timetables
│   │   │   ├── Role.js           ← User roles (admin/faculty/student)
│   │   │   └── ActivityLog.js    ← Audit trail
│   │   ├── routes/               ← API route handlers
│   │   │   ├── auth.js           ← Login, register, JWT refresh, password reset
│   │   │   ├── admin.js          ← Admin CRUD & dashboard APIs
│   │   │   ├── faculty.js        ← Faculty APIs (attendance, marks, etc.)
│   │   │   ├── student.js        ← Student APIs (dashboard, submissions, etc.)
│   │   │   ├── ai.js             ← AI features (PDF, summaries, quizzes, chat)
│   │   │   └── reports.js        ← PDF & Excel report generation
│   │   ├── middleware/
│   │   │   ├── auth.js           ← JWT verification & RBAC
│   │   │   ├── errorHandler.js   ← Global error handler
│   │   │   └── rateLimiter.js    ← API rate limiting
│   │   └── utils/
│   │       ├── jwt.js            ← Token generation & verification
│   │       ├── hashing.js        ← Password hashing (bcryptjs)
│   │       ├── pdfGenerator.js   ← PDF report builder (PDFKit)
│   │       ├── excelGenerator.js ← Excel report builder (ExcelJS)
│   │       └── responses.js      ← Standardized API responses
│   ├── uploads/                  ← Uploaded files (auto-created)
│   ├── reports/                  ← Generated reports (auto-created)
│   ├── package.json
│   └── .env.example              ← Environment variables template
│
└── client/                       ← React Frontend
    ├── src/
    │   ├── main.jsx              ← React app entry point
    │   ├── index.css             ← Global styles & Tailwind directives
    │   ├── api/                  ← Axios API service modules
    │   │   ├── client.js         ← Axios instance with JWT interceptor
    │   │   ├── auth.js           ← Auth API calls
    │   │   ├── admin.js          ← Admin API calls
    │   │   ├── faculty.js        ← Faculty API calls
    │   │   └── student.js        ← Student API calls
    │   ├── context/
    │   │   ├── AuthContext.jsx    ← Auth state & token management
    │   │   └── ThemeContext.jsx   ← Dark/light theme toggle
    │   ├── routes/               ← React Router config & ProtectedRoute
    │   ├── layouts/
    │   │   ├── AdminLayout.jsx   ← Admin dashboard shell
    │   │   ├── FacultyLayout.jsx ← Faculty dashboard shell
    │   │   └── StudentLayout.jsx ← Student dashboard shell
    │   ├── components/
    │   │   ├── ui/               ← Reusable UI components
    │   │   └── layout/
    │   │       ├── Navbar.jsx    ← Top navigation bar
    │   │       └── Sidebar.jsx   ← Side navigation menu
    │   └── pages/
    │       ├── auth/             ← Login, Register, Forgot/Reset Password
    │       ├── admin/            ← 10 admin pages
    │       ├── faculty/          ← 7 faculty pages
    │       ├── student/          ← 9 student pages
    │       └── ai/               ← AI module page
    ├── package.json
    ├── vite.config.js
    ├── tailwind.config.js
    └── postcss.config.js
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** 18+ — [Download](https://nodejs.org/)
- **MongoDB** — Either:
  - [MongoDB Atlas](https://cloud.mongodb.com) (free cloud tier, recommended)
  - Local MongoDB installation

---

### Step 1 — Clone & Setup

```bash
# Clone the repository
git clone <your-repo-url>
cd CampusConnect2
```

---

### Step 2 — Backend Setup

```bash
# Enter server directory
cd server

# Install dependencies
npm install
```

---

### Step 3 — Configure Environment Variables

```bash
# Copy the example file
copy .env.example .env    # Windows
cp .env.example .env      # Mac/Linux

# Open .env and fill in your values:
#   MONGODB_URL=mongodb+srv://...    ← Your MongoDB Atlas connection string
#   SECRET_KEY=your-secret-key       ← Any random string
#   OPENAI_API_KEY=sk-...            ← Optional, for AI features
```

See the [Environment Variables](#-environment-variables) section for full details.

---

### Step 4 — Start the Backend Server

```bash
cd server

# Development mode (auto-reload with nodemon)
npm run dev

# OR production mode
npm start
```

You should see:
```
🚀 Starting CampusConnect ERP v1.0.0
✅ Connected to MongoDB
✅ Server is running on port 8000
✅ API base path: http://localhost:8000/api/v1
```

---

### Step 5 — Seed Demo Data

Call this API once to create the admin user and initial roles:

```bash
# Using curl
curl -X POST http://localhost:8000/api/v1/admin/seed

# Or open in your browser / Postman:
# POST http://localhost:8000/api/v1/admin/seed
```

---

### Step 6 — Frontend Setup

```bash
# Open a new terminal
cd client

# Install dependencies
npm install

# Start the development server
npm run dev
```

Visit: **http://localhost:5173**

---

## 🔐 Environment Variables

Create `server/.env` (copy from `.env.example`):

```env
# ── App ──────────────────────────────────────────────────────
APP_NAME=CampusConnect ERP
ENVIRONMENT=development
DEBUG=true

# ── MongoDB ──────────────────────────────────────────────────
# MongoDB Atlas (Free cloud) — Recommended
#   1. Go to https://cloud.mongodb.com
#   2. Create a free M0 cluster
#   3. Click Connect → Copy connection string
MONGODB_URL=mongodb+srv://username:password@cluster.mongodb.net/campusconnect
MONGODB_DB_NAME=campusconnect

# Local MongoDB (alternative)
# MONGODB_URL=mongodb://localhost:27017

# ── JWT Authentication ────────────────────────────────────────
# Generate a random secret: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
SECRET_KEY=your-super-secret-key-change-in-production
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
REFRESH_TOKEN_EXPIRE_DAYS=7

# ── Email (optional — for password reset) ─────────────────────
MAIL_USERNAME=your@gmail.com
MAIL_PASSWORD=your-app-password
MAIL_FROM=noreply@campusconnect.com
MAIL_PORT=587
MAIL_SERVER=smtp.gmail.com

# ── AI Features (optional) ───────────────────────────────────
# Get API key from: https://platform.openai.com/api-keys
OPENAI_API_KEY=sk-...

# ── File Uploads ─────────────────────────────────────────────
UPLOAD_DIR=uploads
REPORTS_DIR=reports
MAX_FILE_SIZE_MB=50

# ── CORS (frontend URL) ──────────────────────────────────────
FRONTEND_URL=http://localhost:5173
```

---

## 📚 API Documentation

### Base URL

```
http://localhost:8000/api/v1
```

### Health Check Endpoints

| Method | Endpoint  | Description            |
|--------|-----------|------------------------|
| GET    | `/`       | App status & version   |
| GET    | `/health` | Health check           |

### Auth Endpoints

| Method | Endpoint                          | Description              |
|--------|-----------------------------------|--------------------------|
| POST   | `/api/v1/auth/login`              | Login, returns JWT tokens |
| POST   | `/api/v1/auth/register`           | Register new user         |
| GET    | `/api/v1/auth/me`                 | Get current user profile  |
| POST   | `/api/v1/auth/refresh`            | Refresh access token      |
| POST   | `/api/v1/auth/forgot-password`    | Request password reset    |
| POST   | `/api/v1/auth/reset-password`     | Reset password with token |

### Admin Endpoints

| Method | Endpoint                          | Description              |
|--------|-----------------------------------|--------------------------|
| POST   | `/api/v1/admin/seed`              | Seed demo data           |
| GET    | `/api/v1/admin/dashboard`         | Admin dashboard stats    |
| GET    | `/api/v1/admin/students`          | List all students        |
| GET    | `/api/v1/admin/faculty`           | List all faculty         |
| CRUD   | `/api/v1/admin/departments`       | Department management    |
| CRUD   | `/api/v1/admin/courses`           | Course management        |
| CRUD   | `/api/v1/admin/subjects`          | Subject management       |
| CRUD   | `/api/v1/admin/sections`          | Section management       |
| CRUD   | `/api/v1/admin/semesters`         | Semester management      |

### Faculty Endpoints

| Method | Endpoint                          | Description              |
|--------|-----------------------------------|--------------------------|
| POST   | `/api/v1/faculty/attendance/bulk` | Mark bulk attendance     |
| POST   | `/api/v1/faculty/marks`           | Enter student marks      |
| POST   | `/api/v1/faculty/notes/upload`    | Upload study material    |
| CRUD   | `/api/v1/faculty/assignments`     | Assignment management    |
| CRUD   | `/api/v1/faculty/quizzes`         | Quiz management          |

### Student Endpoints

| Method | Endpoint                          | Description              |
|--------|-----------------------------------|--------------------------|
| GET    | `/api/v1/student/dashboard`       | Student dashboard data   |
| GET    | `/api/v1/student/attendance`      | View attendance          |
| GET    | `/api/v1/student/marks`           | View marks & grades      |
| GET    | `/api/v1/student/materials`       | Download study materials |
| GET    | `/api/v1/student/timetable`       | View class timetable     |
| POST   | `/api/v1/student/assignments`     | Submit assignment        |
| POST   | `/api/v1/student/quizzes`         | Attempt quiz             |

### AI Endpoints

| Method | Endpoint                          | Description              |
|--------|-----------------------------------|--------------------------|
| POST   | `/api/v1/ai/upload-pdf`           | Extract text from PDF    |
| POST   | `/api/v1/ai/summarize`            | Generate text summary    |
| POST   | `/api/v1/ai/flashcards`           | Generate flashcards      |
| POST   | `/api/v1/ai/generate-quiz`        | Generate MCQ quiz        |
| POST   | `/api/v1/ai/chat`                 | AI chatbot Q&A           |

### Report Endpoints

| Method | Endpoint                          | Description              |
|--------|-----------------------------------|--------------------------|
| GET    | `/api/v1/reports/attendance`      | Attendance report (PDF/Excel) |
| GET    | `/api/v1/reports/marks`           | Marks report (PDF/Excel) |
| GET    | `/api/v1/reports/students`        | Student list report      |
| GET    | `/api/v1/reports/faculty`         | Faculty list report      |

---

## ☁️ Deployment Guide

### Backend on Render

1. Create an account at [render.com](https://render.com)
2. Click **New → Web Service**
3. Connect your GitHub repository
4. Configure:
   - **Build Command:** `cd server && npm install`
   - **Start Command:** `cd server && npm start`
   - **Environment:** `Node`
5. Add environment variables from your `.env` file
6. Deploy!

### Database on MongoDB Atlas

1. Create an account at [cloud.mongodb.com](https://cloud.mongodb.com)
2. Create a free **M0** cluster
3. Under **Security → Database Access**, create a database user
4. Under **Security → Network Access**, add `0.0.0.0/0` (allow from anywhere)
5. Click **Connect → Drivers** and copy the connection string
6. Paste it as `MONGODB_URL` in your Render environment variables

### Frontend on Vercel (Recommended)

1. Go to [vercel.com](https://vercel.com)
2. Import your GitHub repo
3. Set **Root Directory** to `client`
4. Set **Framework Preset** to `Vite`
5. Add environment variable: `VITE_API_URL=https://your-render-backend.onrender.com`
6. Deploy!

---

## 🔑 Default Credentials

After running the seed API (`POST /api/v1/admin/seed`):

| Role  | Email                    | Password    |
|-------|--------------------------|-------------|
| Admin | admin@campusconnect.com  | Admin@123   |

> ⚠️ **Change the admin password immediately in production!**

---

## 🧪 Running Tests

```bash
# Backend
cd server
npm test

# Frontend
cd client
npm run lint
```

---

## 📝 Important Notes

1. **MERN Stack** — This project uses **M**ongoDB, **E**xpress.js, **R**eact, and **N**ode.js.

2. **Mongoose ODM** — Database interactions use Mongoose models/schemas. The 21 models map directly to MongoDB collections.

3. **JWT Authentication** — Access tokens expire in 30 minutes, refresh tokens in 7 days. The Axios client auto-refreshes tokens transparently.

4. **Role-Based Access Control (RBAC)** — Three roles: `admin`, `faculty`, `student`. Middleware enforces route-level permissions.

5. **React Query** — TanStack React Query handles server state, caching, and background refetching for a responsive UI.

6. **Tailwind CSS** — Utility-first CSS framework. Styles are applied via class names directly in JSX.

7. **Dark Mode** — Built-in dark/light theme toggle via `ThemeContext`.

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/new-feature`)
3. Commit your changes (`git commit -m 'Add new feature'`)
4. Push to the branch (`git push origin feature/new-feature`)
5. Open a Pull Request

---

## 📄 License

MIT License — free to use for educational and commercial projects.
