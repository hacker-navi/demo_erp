# CampusConnect ERP 🎓
### College ERP & Learning Management System

A production-quality, full-stack College ERP built with **FastAPI** (Python) backend and **React 19** frontend.

---

## 📋 Table of Contents
1. [Features](#-features)
2. [Tech Stack](#-tech-stack)
3. [Project Structure](#-project-structure)
4. [Getting Started (Step-by-Step)](#-getting-started)
5. [Environment Variables](#-environment-variables)
6. [API Documentation](#-api-documentation)
7. [Deployment Guide](#-deployment-render--neon)
8. [Default Credentials](#-default-credentials)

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
- 📢 Send announcements to sections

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
- 📤 Upload PDF → extract text (PyMuPDF)
- 📝 Generate summaries (concise/detailed/bullet points)
- 🃏 Interactive flashcards (click to flip)
- ❓ MCQ quiz generation with auto-grading
- 💬 AI chatbot — Q&A from uploaded content

---

## 🛠 Tech Stack

| Layer       | Technology                                     |
|-------------|------------------------------------------------|
| Frontend    | React 19, Vite, Tailwind CSS, React Router v6  |
| State Mgmt  | TanStack React Query v5, Context API           |
| Forms       | React Hook Form                                |
| Charts      | Chart.js + react-chartjs-2                     |
| HTTP        | Axios (with JWT interceptor + auto-refresh)    |
| Backend     | Python 3.13, FastAPI, SQLAlchemy ORM           |
| Auth        | JWT (access 30m, refresh 7d) + bcrypt          |
| Database    | PostgreSQL (Neon for cloud)                    |
| Reports     | ReportLab (PDF), openpyxl (Excel)              |
| AI          | OpenAI GPT-3.5-turbo, PyMuPDF (PDF parse)     |
| Deployment  | Render (backend), Vercel/Render (frontend)     |

---

## 📁 Project Structure

```
mmmmmmm/
├── server/                  ← FastAPI Backend
│   ├── app/
│   │   ├── config/          ← Settings (env vars)
│   │   ├── database/        ← SQLAlchemy connection
│   │   ├── models/          ← 17 database models
│   │   ├── schemas/         ← Pydantic request/response schemas
│   │   ├── routers/         ← API route handlers
│   │   │   ├── auth.py      ← Login, register, JWT refresh
│   │   │   ├── admin.py     ← Admin APIs
│   │   │   ├── faculty.py   ← Faculty APIs
│   │   │   ├── student.py   ← Student APIs
│   │   │   ├── ai_module.py ← AI features
│   │   │   └── reports.py   ← PDF/Excel reports
│   │   ├── security/        ← JWT + bcrypt
│   │   ├── dependencies/    ← RBAC auth deps
│   │   ├── core/            ← Exceptions + responses
│   │   ├── utils/           ← File upload, email, helpers
│   │   └── main.py          ← FastAPI app entry point
│   ├── tests/               ← pytest API tests
│   ├── uploads/             ← Uploaded files (created automatically)
│   ├── reports/             ← Generated reports (created automatically)
│   ├── requirements.txt     ← Python dependencies
│   └── .env.example         ← Environment variables template
│
└── client/                  ← React Frontend
    ├── src/
    │   ├── api/             ← Axios API services
    │   ├── context/         ← Auth + Theme context
    │   ├── routes/          ← React Router + ProtectedRoute
    │   ├── layouts/         ← Admin/Faculty/Student layouts
    │   ├── components/      ← Reusable UI components
    │   └── pages/           ← All page components
    │       ├── auth/        ← Login, Register, Forgot/Reset Password
    │       ├── admin/       ← 11 admin pages
    │       ├── faculty/     ← 8 faculty pages
    │       ├── student/     ← 10 student pages
    │       └── ai/          ← AI module
    ├── package.json
    ├── tailwind.config.js
    └── vite.config.js
```

---

## 🚀 Getting Started

### Prerequisites
- Python 3.13+
- Node.js 18+
- PostgreSQL database (or Neon free tier)

---

### Step 1 — Clone & Setup

```bash
# Clone the repository
git clone <your-repo-url>
cd mmmmmmm
```

---

### Step 2 — Backend Setup

```bash
# Enter server directory
cd server

# Create Python virtual environment
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate
# Mac/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt
```

---

### Step 3 — Configure Environment Variables

```bash
# Copy the example file
copy .env.example .env    # Windows
cp .env.example .env      # Mac/Linux

# Open .env and fill in your values:
#   DATABASE_URL=postgresql://...   ← Your PostgreSQL/Neon URL
#   SECRET_KEY=your-secret-key      ← Any random string
#   OPENAI_API_KEY=sk-...           ← Optional, for AI features
```

---

### Step 4 — Start the Backend Server

```bash
cd server
uvicorn app.main:app --reload --port 8000
```

You should see: `Uvicorn running on http://0.0.0.0:8000`

Visit: **http://localhost:8000/docs** — Swagger API documentation

---

### Step 5 — Seed Demo Data

Call this API once to create admin user and roles:

```bash
# Using curl:
curl -X POST http://localhost:8000/api/v1/admin/seed

# Or open: http://localhost:8000/docs → POST /api/v1/admin/seed → Execute
```

---

### Step 6 — Frontend Setup

```bash
# Open a new terminal
cd client

# Install Node.js packages
npm install

# Start the development server
npm run dev
```

Visit: **http://localhost:5173**

---

## 🔐 Environment Variables

Create `server/.env`:

```env
# App
APP_NAME=CampusConnect ERP
ENVIRONMENT=development
DEBUG=true
SECRET_KEY=your-super-secret-key-change-in-production

# Database — Get a free PostgreSQL from https://neon.tech
DATABASE_URL=postgresql://username:password@host/dbname

# JWT
ACCESS_TOKEN_EXPIRE_MINUTES=30
REFRESH_TOKEN_EXPIRE_DAYS=7

# Email (optional — for password reset)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your@gmail.com
SMTP_PASSWORD=your-app-password
FROM_EMAIL=noreply@campusconnect.com

# AI Features (optional — get from https://platform.openai.com)
OPENAI_API_KEY=sk-...

# CORS — frontend URL (Vite dev: 5173, production: your-domain)
ALLOWED_ORIGINS=["http://localhost:5173","http://localhost:3000"]

# File uploads
UPLOAD_DIR=uploads
REPORTS_DIR=reports
MAX_FILE_SIZE_MB=50
```

---

## 📚 API Documentation

Once the backend is running, visit:
- **Swagger UI:** http://localhost:8000/docs
- **ReDoc:** http://localhost:8000/redoc

### Key Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/auth/login` | Login, returns JWT tokens |
| POST | `/api/v1/auth/register` | Register new user |
| GET | `/api/v1/auth/me` | Get current user |
| POST | `/api/v1/admin/seed` | Create demo data |
| GET | `/api/v1/admin/dashboard` | Admin stats |
| GET | `/api/v1/admin/students` | List students |
| POST | `/api/v1/faculty/attendance/bulk` | Mark attendance |
| POST | `/api/v1/faculty/notes/upload` | Upload study material |
| GET | `/api/v1/student/dashboard` | Student dashboard |
| POST | `/api/v1/ai/upload-pdf` | Extract PDF text |
| POST | `/api/v1/ai/generate-quiz` | Generate MCQs from text |

---

## ☁️ Deployment Guide (Render + Neon)

### Backend on Render

1. Create account at [render.com](https://render.com)
2. Click **New → Web Service**
3. Connect your GitHub repository
4. Configure:
   - **Build Command:** `pip install -r server/requirements.txt`
   - **Start Command:** `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
   - **Root Directory:** `server`
5. Add environment variables from your `.env` file
6. Deploy!

### Database on Neon

1. Create account at [neon.tech](https://neon.tech)
2. Create a new project
3. Copy the **Connection String** (postgresql://...)
4. Paste it as `DATABASE_URL` in Render environment variables

### Frontend on Render/Vercel

**Vercel (recommended):**
1. Go to [vercel.com](https://vercel.com)
2. Import your GitHub repo
3. Set **Root Directory** to `client`
4. Add env variable: `VITE_API_URL=https://your-render-backend.onrender.com`
5. Deploy!

---

## 🔑 Default Credentials

After running `/api/v1/admin/seed`:

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@campusconnect.com | Admin@123 |

> ⚠️ **Change the admin password immediately in production!**

---

## 🧪 Running Tests

```bash
cd server
pytest tests/ -v
```

---

## 📝 Important Notes for Beginners

1. **What is FastAPI?** — It's a Python web framework, like Express for Node.js. It automatically creates API documentation.

2. **What is SQLAlchemy?** — It's a Python tool that lets you work with databases using Python classes instead of writing SQL.

3. **What is JWT?** — JSON Web Token. It's a secure way to stay logged in. The server gives you a token on login, and you send it with every request.

4. **What is React Query?** — It manages all API calls and caches data automatically. Less code, better performance.

5. **Why Tailwind CSS?** — Utility-first CSS. You write classes directly in HTML (`text-lg`, `bg-blue-500`) instead of separate CSS files.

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
