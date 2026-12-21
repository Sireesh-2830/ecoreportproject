# Eco Report – Smart City Issue Reporting System 🌱🏛️

**Eco Report** is a modern, full-stack, responsive web application engineered for smart cities. It empowers citizens to report civic defects and environmental hazards (such as garbage accumulation, toxic runoff, open drains, water leakages, broken streetlights, and damaged roads) by uploading photographic evidence with GPS geotagging. 

Municipal administrators can review, approve, manage work crews, record status change history, and transparently notify citizens throughout the issue resolution lifecycle.

---

## 🌟 Key Features

### 🏡 Public Platform & Landing Page
* **Environmental Theme:** Forest green (`#166534`) and light green (`#86EFAC`) aesthetic with clean cards, modern typography, and smooth transitions.
* **Hero Banner:** Headline *"Make Your City Cleaner, Greener, and Better"* with direct calls to action.
* **Live Community Statistics:** Real-time database metrics displaying Total Reports, Resolved Issues, In Progress Cases, and Active Community Members.
* **4-Step Visual Workflow:** Step-by-step explanation from photo capture to municipal resolution.
* **Recent Reports Feed:** Responsive cards with photo thumbnails, categories, status badges, and details links.
* **Environmental Awareness & FAQ:** Educational content highlighting why civic reporting preserves urban ecosystems.
* **Explore Reports Page:** Full catalog with search by title or Report ID, category filtering, severity filtering, status filtering, and **Map View Toggle** powered by Leaflet & OpenStreetMap.

### 👤 Citizen / Client Dashboard
* **Overview:** Personal submission statistics, status overview pie chart, municipal alerts stream, and quick submission button.
* **Report an Issue:**
  * File upload with live image preview and remove/replace controls (JPG, JPEG, PNG, WEBP up to 5MB).
  * Category selector covering all 11 required environmental classifications.
  * Interactive OpenStreetMap location picker with click-to-pin, draggable markers, and **GPS Geolocation** integration.
  * Severity selector (Low, Medium, High, Critical) and observed datetime.
* **My Reports:** Searchable list of all reports submitted by the logged-in citizen with sorting and status filters.
* **Visual Issue Tracker:** Interactive 5-phase operational timeline (**Submitted ➔ Under Review ➔ Approved ➔ In Progress ➔ Resolved**) and declined state with rejection reasons and supervisor timestamps.
* **Notifications Center:** Database-backed alert inbox with unread counts and mark-as-read controls.
* **Profile & Security:** Edit contact details and secure password change flow with bcrypt validation.

### 🛡️ Municipal Admin Dashboard
* **Live Command Overview:** High-level metrics (Total, Pending, Approved, In Progress, Resolved, Rejected, Registered Citizens).
* **Interactive Analytics:**
  * Intake volume trend line over the last 30 days.
  * Status distribution pie charts.
  * Most reported categories bar charts.
* **Registry & Review Queue:**
  * All Reports table with pagination, searching, sorting, and image previews.
  * Direct approval, rejection with mandatory reason, and status progression.
  * Administrative notes and field crew dispatch remarks.
  * Interactive map modal showing exact coordinates.
* **Pending Review Queue:** Dedicated triage board for new submissions.
* **Citizen Directory:** Manage registered users, inspect submission metrics, and toggle account activation/suspension.
* **Data Intelligence & CSV Export:** Resolution rates, average resolution time in days/hours, locality breakdown, and one-click full database CSV export.

---

## 🛠️ Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 18, Vite 6, React Router DOM 6 |
| **Styling** | Tailwind CSS 3, Lucide React Icons |
| **State & Forms** | React Hook Form, Zod Schema Validation |
| **Maps & Charts** | Leaflet with OpenStreetMap, Recharts 2 |
| **Notifications** | React Hot Toast |
| **Backend** | Node.js, Express.js |
| **Database** | MongoDB with Mongoose ODM (with automatic embedded memory server fallback) |
| **Authentication** | JSON Web Tokens (JWT) & Bcrypt password hashing |
| **Image Storage** | Cloudinary API (with automatic local storage fallback) |
| **Testing** | Node.js Built-in Test Runner (`node:test`, `node:assert`) |

---

## 📁 Project Structure

```
ecoreportproject/
├── client/                     # Frontend Application (React + Vite + Tailwind)
│   ├── public/
│   ├── src/
│   │   ├── components/         # Reusable UI & Map components
│   │   │   ├── common/         # Badges, modals, cards, skeletons
│   │   │   ├── dashboard/      # Sidebars and dashboard header
│   │   │   └── map/            # LocationPickerMap & ReportViewMap (Leaflet)
│   │   ├── context/            # AuthContext (JWT, user state, notifications)
│   │   ├── layouts/            # MainLayout (public) & DashboardLayout
│   │   ├── pages/
│   │   │   ├── auth/           # LoginPage, RegisterPage
│   │   │   ├── public/         # HomePage, ExploreReportsPage, ReportDetailPage, etc.
│   │   │   ├── client/         # ClientOverview, SubmitReport, MyReports, Track, Profile
│   │   │   └── admin/          # AdminOverview, AllReports, Pending, Clients, Analytics
│   │   ├── services/           # Axios API connectors (auth, reports, admin, notifs)
│   │   ├── utils/              # Formatters, status configurations, categories
│   │   ├── App.jsx             # Client routes & toast setup
│   │   ├── main.jsx            # React root mount
│   │   └── index.css           # Tailwind directives & Leaflet styling
│   ├── tests/                  # Frontend unit tests
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.js
│
├── server/                     # Backend REST API (Node.js + Express)
│   ├── src/
│   │   ├── config/             # MongoDB connection & Cloudinary setup
│   │   ├── controllers/        # Auth, Reports, Admin, Notification controllers
│   │   ├── middleware/         # JWT auth, Multer upload, centralized error handler
│   │   ├── models/             # Mongoose schemas (User, Report, Notification)
│   │   ├── routes/             # Express API routes
│   │   ├── scripts/            # Seed script (demo data & admin bootstrap)
│   │   ├── validators/         # Zod request validators
│   │   └── server.js           # Server entry point & middleware pipeline
│   ├── tests/                  # Backend integration tests
│   ├── uploads/                # Local file storage fallback
│   ├── package.json
│   └── .env.example
│
├── .env.example                # Root environment template
├── .gitignore
├── package.json                # Root scripts orchestrator
└── README.md
```

---

## 🚀 Quick Start Guide

### 1. Prerequisites
* **Node.js** v18+ (tested on Node v25)
* **npm** v9+
* Optional: A local or MongoDB Atlas connection (if omitted, the server automatically starts an embedded MongoDB in-memory instance!).

### 2. Installation
Clone the repository and install dependencies for both the server and client:

```bash
# In the project root:
cd server
npm install

cd ../client
npm install
```

### 3. Environment Configuration
Create a `.env` file in the `server` directory (or copy from `server/.env.example`):

```bash
# server/.env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173
JWT_SECRET=<generate-a-random-secret>
JWT_EXPIRE=7d

# Optional external MongoDB (leave empty for automatic embedded database)
MONGODB_URI=

# Optional Cloudinary (leave empty to use local storage fallback)
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

### 4. Running the Application
Start the backend server and frontend client in two separate terminal windows:

**Terminal 1 (Backend Server):**
```bash
cd server
npm start
# Server starts on http://localhost:5000
```

**Terminal 2 (Frontend Client):**
```bash
cd client
npm run dev
# Client starts on http://localhost:5173
```

Open `http://localhost:5173` in your browser.

---

## 🔐 Demo Credentials & Seed Data

In development, the server bootstraps sample records when the database is empty. Automatic demo seeding is disabled in production. The manual seed command below deletes existing records, so use it only with a disposable development database:

```bash
cd server
npm run seed
```

### Seeded Accounts

| Role | Email | Password | Details |
|---|---|---|---|
| **Administrator** | `admin@ecoreport.org` | `Admin@123456` | Full municipal administrative privileges |
| **Citizen (Client)** | `kavitha.ramesh@example.com` | `Citizen@123` | Active citizen with sample reports |

These are local demo credentials only. Never use them for a public or production deployment.

---

## 🔒 Security & Admin Account Creation

* **Client Registration:** Public registration only allows creating accounts with role `'client'`. Any client-passed `role` parameter is strictly overridden by backend middleware.
* **First Admin Creation:** Create production administrator accounts through a protected, one-time server-side setup or database migration. The demo seed command is disabled in production and must only be used with disposable development data.
* **Password Security:** Passwords are salted and hashed using `bcryptjs` with 10 rounds. Password hashes are excluded from API JSON responses.
* **Rate Limiting:** Authentication attempts are rate-limited to 30 requests per 15 minutes per IP. Report submissions are rate-limited to 20 submissions per 15 minutes per IP.
* **File Upload Protections:** Multer validates MIME types (`image/jpeg`, `image/png`, `image/webp`) and enforces a strict 5MB limit.

---

## 📡 REST API Reference

### Authentication
* `POST /api/auth/register` - Register a new client account
* `POST /api/auth/login` - Authenticate user & return JWT token + cookie
* `GET /api/auth/me` - Get current authenticated user details
* `PATCH /api/auth/profile` - Update name, city, and phone
* `POST /api/auth/change-password` - Securely change password
* `POST /api/auth/logout` - Clear session cookie

### Reports
* `GET /api/reports/public/stats` - Platform live statistics & recent reports
* `GET /api/reports` - Search & filter public reports (pagination, category, status, severity)
* `GET /api/reports/:id` - Get detailed report by ID or Report ID
* `GET /api/reports/my-reports` - Get logged-in client's submitted reports
* `POST /api/reports` - Submit report with photograph (multipart/form-data)
* `PATCH /api/reports/:id` - Edit report (permitted only while status is 'Submitted')
* `DELETE /api/reports/:id` - Delete report (permitted only while status is 'Submitted')

### Administration (Requires Admin Role)
* `GET /api/admin/dashboard` - Live statistics, charts data, high-priority issues, activity log
* `GET /api/admin/reports` - Searchable report registry for administrators
* `PATCH /api/reports/:id/status` - Advance status, update severity, append notes/rejection reason
* `GET /api/admin/clients` - List registered citizens and submission metrics
* `PATCH /api/admin/clients/:id` - Toggle citizen account active status
* `GET /api/admin/analytics` - Resolution rate, average resolution time, geographic breakdown
* `GET /api/admin/export/csv` - Download full reports database as CSV

### Notifications
* `GET /api/notifications` - Get user notifications & unread count
* `PATCH /api/notifications/:id/read` - Mark single notification as read
* `PATCH /api/notifications/mark-all-read` - Mark all notifications as read
* `DELETE /api/notifications/:id` - Delete notification

---

## 🧪 Running Tests

The project includes unit and integration tests using Node.js's native test runner:

```bash
# Run server integration tests
cd server
npm test

# Run client formatters and config tests
cd client
npm test

# Or run both from root
npm test
```

---

## ☁️ Free Deployment Guide

| Part | Service | Settings |
|---|---|---|
| Database | MongoDB Atlas (M0 free) | Network Access: `0.0.0.0/0` |
| Images | Cloudinary (free) | Copy cloud name, API key, API secret |
| Backend (`server/`) | Render (free web service) | Root `server`, build `npm install`, start `npm start`, health check `/api/health` |
| Frontend (`client/`) | Vercel (free) | Root `client`, build `npm run build`, output `dist` |

**Backend environment variables (Render):** `NODE_ENV=production`, `CLIENT_URL` (your Vercel URL, no trailing slash), `MONGODB_URI`, `JWT_SECRET` (32+ random chars), `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`.

**Frontend environment variable (Vercel):** `VITE_API_URL=https://<your-render-service>.onrender.com/api`

**Create the first admin (run once from your laptop):**

```bash
cd server
# macOS/Linux
ADMIN_EMAIL=you@example.com ADMIN_PASSWORD='StrongPass#2026' MONGODB_URI='<atlas-uri>' npm run create-admin
# Windows PowerShell
$env:ADMIN_EMAIL="you@example.com"; $env:ADMIN_PASSWORD="StrongPass#2026"; $env:MONGODB_URI="<atlas-uri>"; npm run create-admin
```

**Live demo:** _add your Vercel link here_

---

## 📄 License
This project is open-source under the MIT License.
