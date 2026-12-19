# HireFlow — Full-Stack Job Portal (100% JavaScript)

A complete, production-ready Job Portal built with **JavaScript** across both frontend and backend:

- **Frontend:** React 18 + React Router + Vite (JavaScript ES Modules)
- **Backend:** Node.js + Express + Built-in SQLite (`node:sqlite`) + JWT Auth + Multer Resume Uploads

## Features

### Job Seekers
- Browse, search, and filter jobs by keyword, location, category, work mode (`Remote`, `Hybrid`, `On-site`), employment type, experience level, and minimum salary
- Bookmark / save favorite jobs
- Apply with a cover letter and PDF/DOC/DOCX resume upload (or reuse default profile resume)
- Real-time application tracking dashboard with employer feedback notes and ability to withdraw applications
- Editable profile with skills, bio, and default resume management

### Employers
- Post, edit, close/reopen, and delete job listings
- Employer Hub dashboard with KPIs (posted jobs, open roles, applicants, shortlisted)
- Applicants Pipeline filtered by job, with cover letter preview, resume viewing, inline status updates (`pending`, `reviewing`, `shortlisted`, `interview`, `hired`, `rejected`), and candidate notes

## Requirements

- **Node.js 22.5+** (uses built-in `node:sqlite` — zero native C++ build tools needed)
- **npm 10+**

## Quick Start

1. **Install dependencies (backend + frontend):**
   ```bash
   npm run install:all
   ```

2. **Run both backend and frontend in development mode:**
   ```bash
   npm run dev
   ```
   - Frontend: `http://localhost:5173`
   - Backend API: `http://localhost:5000/api/health`

3. **Production build & single-server start:**
   ```bash
   npm run build
   npm start
   ```
   When `frontend/dist` is built, the Express backend automatically serves both the React app and the REST API at `http://localhost:5000`.

## Demo Accounts (Auto-Seeded)

| Role | Email | Password |
| :--- | :--- | :--- |
| Job Seeker | `seeker@jobportal.dev` | `Password123!` |
| Employer | `employer@jobportal.dev` | `Password123!` |
| Admin | `admin@jobportal.dev` | `Password123!` |

## Project Structure

```text
job-portal/
├── package.json              # Root scripts (install:all, dev, build, start)
├── scripts/dev.js            # Launches backend & frontend together
├── backend/
│   ├── package.json
│   ├── .env.example
│   └── src/
│       ├── server.js         # Entrypoint + auto-seeding
│       ├── app.js            # Express app, CORS, static uploads & prod frontend
│       ├── config.js         # Environment & path configuration
│       ├── db.js             # SQLite schema & helpers
│       ├── seed.js           # Demo accounts, 10 jobs, sample applications
│       ├── middleware/
│       │   ├── auth.js       # JWT authentication & RBAC
│       │   └── upload.js     # Multer resume file upload validation
│       └── routes/
│           ├── auth.js       # Register, login, profile, resume
│           ├── jobs.js       # CRUD, search, filters, stats
│           ├── applications.js # Apply, pipeline, status updates, withdraw
│           └── savedJobs.js  # Toggle & list bookmarks
└── frontend/
    ├── package.json
    ├── vite.config.js
    ├── index.html
    └── src/
        ├── main.jsx
        ├── App.jsx
        ├── api/client.js
        ├── context/AuthContext.jsx
        ├── utils/format.js
        ├── styles/index.css
        ├── components/
        │   ├── Navbar.jsx
        │   ├── JobCard.jsx
        │   └── ProtectedRoute.jsx
        └── pages/
            ├── HomePage.jsx
            ├── JobDetailPage.jsx
            ├── LoginPage.jsx
            ├── RegisterPage.jsx
            ├── SeekerDashboardPage.jsx
            ├── EmployerDashboardPage.jsx
            ├── JobFormPage.jsx
            └── ProfilePage.jsx
```
