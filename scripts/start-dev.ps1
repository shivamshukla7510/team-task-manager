# Start Team Task Manager locally (backend + frontend)
$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
$env:Path = [System.Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path","User")

if (-not (Test-Path "$root\backend\.env")) {
  Copy-Item "$root\backend\.env.example" "$root\backend\.env"
}
if (-not (Test-Path "$root\frontend\.env")) {
  Copy-Item "$root\frontend\.env.example" "$root\frontend\.env"
}

Write-Host "Checking MongoDB on port 27017..."
$mongoUp = (Test-NetConnection -ComputerName 127.0.0.1 -Port 27017 -WarningAction SilentlyContinue).TcpTestSucceeded
if (-not $mongoUp) {
  Write-Host "MongoDB is not running. Options:"
  Write-Host "  1) Wait for MongoDB Server install to finish, then start MongoDB service"
  Write-Host "  2) Use MongoDB Atlas and set MONGO_URI in backend/.env"
  Write-Host "  3) Install Docker and run: docker run -d -p 27017:27017 mongo:7"
  exit 1
}

Set-Location "$root\backend"
Write-Host "Seeding database (if empty)..."
npm run seed 2>$null

Write-Host "Starting backend on http://localhost:5000 ..."
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$root\backend'; npm run dev"

Start-Sleep -Seconds 2
Write-Host "Starting frontend on http://localhost:5173 ..."
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$root\frontend'; npm run dev"

Write-Host "App starting. Open http://localhost:5173"
Write-Host "Login: admin@demo.com / admin123"
