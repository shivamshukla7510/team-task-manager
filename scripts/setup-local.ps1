# Local setup script for Team Task Manager (Windows)
$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot

Write-Host "Installing backend dependencies..."
Set-Location "$root\backend"
npm install

Write-Host "Installing frontend dependencies..."
Set-Location "$root\frontend"
npm install
npm run build

Set-Location "$root\backend"
if (-not (Test-Path ".env")) {
  Copy-Item ".env.example" ".env"
  Write-Host "Created backend/.env from example"
}

Write-Host "Seeding database..."
npm run seed

Write-Host "Done! Run: npm run dev:backend (terminal 1) and npm run dev:frontend (terminal 2)"
