@echo off
title Team Task Manager - Submission Setup
echo ============================================
echo  Team Task Manager - One-Click Setup
echo ============================================
echo.

where node >nul 2>&1 || (echo Install Node.js first & pause & exit /b 1)

cd /d "%~dp0"

echo [1/4] Starting app locally...
start "TTM Backend" cmd /k "cd backend && npm run dev"
timeout /t 3 /nobreak >nul
start "TTM Frontend" cmd /k "cd frontend && npm run dev"
echo Open http://localhost:5173 when ready
echo Login: admin@demo.com / admin123
echo.

echo [2/4] GitHub login (browser will open)...
gh auth login -h github.com -p https -w
if errorlevel 1 (echo GitHub login skipped & goto railway)

echo [3/4] Push to GitHub...
gh repo create team-task-manager --public --source=. --remote=origin --push 2>nul || git push -u origin main
echo.

:railway
echo [4/4] Railway login (browser will open)...
railway login
echo Then in Railway: New Project ^> Deploy from GitHub ^> team-task-manager
echo Set env: MONGO_URI, JWT_SECRET, NODE_ENV=production, CLIENT_URL
echo After deploy, Railway shell: cd backend ^&^& npm run seed
start https://railway.app/new

echo.
echo Done! Press any key to exit.
pause >nul
