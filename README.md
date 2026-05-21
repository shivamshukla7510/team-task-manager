# Team Task Manager

A full-stack team task management web application with role-based access control (Admin/Member), built for technical assessments. Users can create projects, manage teams, assign tasks, and track progress via a real-time dashboard.

## Live Demo

- **Live URL (local tunnel):** https://quiet-snakes-jump.loca.lt  
  _(Run `scripts/start-live.ps1` to start; tunnel URL changes each session. For assessment use Railway — [DEPLOY.md](./DEPLOY.md))_
- **GitHub Repo:** _(Run `gh auth login` then `scripts/push-github.ps1`)_

### Quick start (already set up on your machine)

Node.js was installed and dependencies built. Local env files exist at `backend/.env` and `frontend/.env`.

```powershell
cd c:\Users\shiva\OneDrive\Desktop\team-task-manager
.\scripts\start-dev.ps1
```

Or manually after MongoDB is running:

```powershell
cd backend
npm run seed
npm run dev
# new terminal
cd frontend
npm run dev
```

## Features

- **Authentication** — Signup, login, JWT auth, persistent sessions, logout
- **Projects** — Create, view, delete projects; add/remove team members
- **Tasks** — Create, assign, update status, delete tasks with priorities and due dates
- **Dashboard** — Total, completed, pending, and overdue task statistics
- **Role-Based Access**
  - **Admin:** Full control over projects, members, and tasks
  - **Member:** View assigned projects/tasks; update only their own task status

## Tech Stack

| Layer      | Technology                          |
|------------|-------------------------------------|
| Frontend   | React, Vite, Tailwind CSS, Axios    |
| Backend    | Node.js, Express.js                 |
| Database   | MongoDB Atlas, Mongoose             |
| Auth       | JWT, bcrypt                         |
| Deployment | Railway (full-stack), Vercel (UI)   |

## Project Structure

```
team-task-manager/
├── backend/
│   ├── config/          # Database connection
│   ├── controllers/     # Route handlers
│   ├── middleware/      # Auth, roles, errors
│   ├── models/          # User, Project, Task
│   ├── routes/          # API routes
│   ├── validators/      # Request validation
│   └── server.js
├── frontend/
│   └── src/
│       ├── components/
│       ├── contexts/
│       ├── pages/
│       └── services/
└── README.md
```

## Installation

### Prerequisites

- Node.js 18+
- MongoDB Atlas account (free tier works)

### 1. Clone the repository

```bash
git clone <your-repo-url>
cd team-task-manager
```

### 2. Install dependencies

```bash
npm run install:all
```

### 3. Environment variables

**Backend** — copy `backend/.env.example` to `backend/.env`:

```env
PORT=5000
MONGO_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/team-task-manager
JWT_SECRET=your_super_secret_jwt_key
NODE_ENV=development
CLIENT_URL=http://localhost:5173
```

**Frontend** — copy `frontend/.env.example` to `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

### 4. Seed demo data (optional)

```bash
npm run seed
```

### 5. Run locally

Terminal 1 (backend):

```bash
npm run dev:backend
```

Terminal 2 (frontend):

```bash
npm run dev:frontend
```

- Frontend: http://localhost:5173
- Backend API: http://localhost:5000/api

## Demo Credentials

| Role   | Email           | Password   |
|--------|-----------------|------------|
| Admin  | admin@demo.com  | admin123   |
| Member | john@demo.com   | member123  |
| Member | jane@demo.com   | member123  |

## API Endpoints

### Auth

| Method | Endpoint           | Access  | Description      |
|--------|--------------------|---------|------------------|
| POST   | /api/auth/signup   | Public  | Register user    |
| POST   | /api/auth/login    | Public  | Login            |
| GET    | /api/auth/me       | Private | Current user     |
| GET    | /api/auth/users    | Admin   | List all users   |

### Projects

| Method | Endpoint                        | Access  | Description        |
|--------|---------------------------------|---------|--------------------|
| POST   | /api/projects                   | Admin   | Create project     |
| GET    | /api/projects                   | Private | List projects      |
| GET    | /api/projects/:id               | Private | Get project        |
| PUT    | /api/projects/:id               | Admin   | Update project     |
| DELETE | /api/projects/:id               | Admin   | Delete project     |
| POST   | /api/projects/:id/members       | Admin   | Add member         |
| DELETE | /api/projects/:id/members/:uid  | Admin   | Remove member      |

### Tasks

| Method | Endpoint         | Access  | Description                    |
|--------|------------------|---------|--------------------------------|
| POST   | /api/tasks       | Admin   | Create task                    |
| GET    | /api/tasks       | Private | List tasks (filterable)        |
| GET    | /api/tasks/:id   | Private | Get task                       |
| PUT    | /api/tasks/:id   | Private | Update task (member: status)   |
| DELETE | /api/tasks/:id   | Admin   | Delete task                    |

### Dashboard

| Method | Endpoint              | Access  | Description     |
|--------|-----------------------|---------|-----------------|
| GET    | /api/dashboard/stats  | Private | Dashboard stats |

## Deployment

### Railway (Recommended — Full Stack)

1. Push code to GitHub.
2. Create a new project on [Railway](https://railway.app).
3. Connect your GitHub repository.
4. Add environment variables in Railway:
   - `MONGO_URI` — your MongoDB Atlas connection string
   - `JWT_SECRET` — a strong random secret
   - `NODE_ENV` — `production`
   - `CLIENT_URL` — your Railway app URL (e.g. `https://your-app.up.railway.app`)
   - `PORT` — Railway sets this automatically
5. Railway uses `nixpacks.toml` to build the frontend and start the backend.
6. The backend serves the built React app in production.
7. Run seed once via Railway shell: `cd backend && npm run seed`

### Vercel (Frontend Only)

1. Import the `frontend` folder to Vercel.
2. Set `VITE_API_URL` to your deployed Railway API URL (e.g. `https://your-app.up.railway.app/api`).
3. Deploy.

### MongoDB Atlas Setup

1. Create a free cluster at [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Create a database user and whitelist IP `0.0.0.0/0` (for Railway).
3. Copy the connection string into `MONGO_URI`.

## Task Statuses & Priorities

**Statuses:** Todo, In Progress, Completed

**Priorities:** Low, Medium, High

## License

MIT
