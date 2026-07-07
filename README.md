# NexusHR Enterprise — Full-Stack Employee Management System

Production-ready HR platform with **Node.js + Express + MongoDB + JWT** backend and premium **HTML/CSS/JS** frontend.

## Features

- JWT authentication (register, login, logout, forgot/reset password)
- Role-based access control (Super Admin, Admin, Manager, Employee)
- Employee CRUD with search, filter, sort, pagination
- Department & attendance management
- Admin dashboard with Chart.js analytics
- **Work task reports** with multi-image upload, preview, status & priority
- **Daily reports** grouped by day with search and filters
- **Monthly overview** dashboard with productivity analytics and charts
- **Data export** — PDF, Excel (.xlsx), and CSV (daily/weekly/monthly/custom range)
- **Multi-language UI** — English and Thai with saved preference
- CSV import/export (employees)
- Profile image uploads (Multer)
- Activity logs & notifications
- Security: Helmet, rate limiting, XSS sanitization, bcrypt, httpOnly cookies

## Project Structure

```
employee-management-system/
├── frontend/
│   ├── css/          # style.css, auth.css
│   ├── js/           # api.js, auth.js, app.js
│   ├── pages/        # login, register, dashboard, etc.
│   └── index.html
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── utils/
│   └── server.js
├── database/         # Schema documentation
├── uploads/          # Profile images
├── package.json
└── .env
```

## Quick Start

### 1. Prerequisites

- [Node.js](https://nodejs.org/) 
- [MongoDB](https://www.mongodb.com/) running locally or Atlas URI

### 2. Install

```bash
cd employee-management-system
npm install
cp .env.example .env
```

Edit `.env` — set `JWT_SECRET` and `MONGODB_URI`.

### 3. Seed database

```bash
npm run seed
```

Default super admin:
- **Email:** `admin@nexushr.com`
- **Password:** `Admin@123456`

### 4. Run server

```bash
npm start
```

Open:
- **Login:** http://localhost:5000/login
- **Dashboard:** http://localhost:5000/dashboard
- **API Health:** http://localhost:5000/api/health

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register user |
| POST | `/api/auth/login` | Login |
| POST | `/api/auth/logout` | Logout |
| POST | `/api/auth/forgot-password` | Send reset email |
| POST | `/api/auth/reset-password` | Reset password |
| GET | `/api/auth/me` | Current user |
| GET | `/api/employees` | List employees |
| POST | `/api/employees` | Create employee |
| PUT | `/api/employees/:id` | Update employee |
| DELETE | `/api/employees/:id` | Delete employee |
| GET | `/api/users` | List users (admin) |
| GET | `/api/dashboard/stats` | Dashboard analytics |
| GET/POST | `/api/work` | List / create work reports |
| GET/PUT/DELETE | `/api/work/:id` | Work report CRUD |
| GET | `/api/work/reports/daily` | Daily grouped reports |
| GET | `/api/work/reports/monthly` | Monthly overview stats |
| GET | `/api/work/export` | Export reports (pdf, xlsx, csv) |
| GET/POST | `/api/site-updates` | Website update changelog |
| GET/PUT/DELETE | `/api/site-updates/:id` | Manage update entries (admin) |

## Roles & Permissions

| Role | Permissions |
|------|-------------|
| **Super Admin** | Full system access, user management, settings |
| **Admin** | Employee CRUD, reports, departments |
| **Manager** | View team, attendance, reports |
| **Employee** | View employees, own profile |

## Security

- Passwords hashed with **bcrypt** (12 rounds)
- **JWT** in httpOnly cookies + Authorization header
- **Helmet** security headers
- **Rate limiting** on API and auth routes
- **express-mongo-sanitize** + **xss-clean**
- **express-validator** input validation

## Development

```bash
npm run dev    # Auto-restart on file changes (Node 18+)
```

## Email (Forgot Password)

Configure SMTP in `.env`. Without SMTP, development uses Ethereal test mail — check console for preview URL.

## License

MIT
