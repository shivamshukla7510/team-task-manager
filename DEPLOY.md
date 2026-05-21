# Deployment Guide

## Option A: Railway (Assessment — recommended)

1. Create [MongoDB Atlas](https://www.mongodb.com/atlas) free cluster.
2. Copy connection string → Railway variable `MONGO_URI`.
3. Railway → **New Project** → **Deploy from GitHub** → select this repo.
4. Set variables:
   - `MONGO_URI`
   - `JWT_SECRET` (random long string)
   - `NODE_ENV` = `production`
   - `CLIENT_URL` = `https://YOUR-APP.up.railway.app`
5. Deploy uses `nixpacks.toml` (builds frontend + starts backend).
6. After deploy, open Railway **Shell**:
   ```bash
   cd backend && npm run seed
   ```
7. Open your Railway URL and login: `admin@demo.com` / `admin123`

## Option B: Docker (local full stack)

```bash
docker compose up --build
```

Then seed (new terminal):

```bash
docker compose exec api npm run seed
```

App: http://localhost:5000

## Option C: Local dev (Windows)

```powershell
# Start MongoDB (Docker)
docker run -d -p 27017:27017 --name ttm-mongo mongo:7

cd backend
npm install
npm run seed
npm run dev

# New terminal
cd frontend
npm install
npm run dev
```

Frontend: http://localhost:5173
