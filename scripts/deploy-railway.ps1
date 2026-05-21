# Railway deploy helper (run after: railway login)
$ErrorActionPreference = "Stop"
$env:Path = [System.Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path","User")
$root = Split-Path -Parent $PSScriptRoot

Set-Location $root

if (-not (Get-Command railway -ErrorAction SilentlyContinue)) {
  Write-Host "Installing Railway CLI..."
  npm install -g @railway/cli
}

railway whoami
if ($LASTEXITCODE -ne 0) {
  Write-Host "Run: railway login"
  exit 1
}

if (-not (Test-Path "$root\.railway")) {
  railway init --name team-task-manager
}

Write-Host "Set these in Railway dashboard if not set:"
Write-Host "  MONGO_URI, JWT_SECRET, NODE_ENV=production, CLIENT_URL=<your railway url>"
railway up

Write-Host "After deploy, run in Railway shell: cd backend && npm run seed"
