# Full-stack app + public tunnel (no Railway account needed for quick demo)
$ErrorActionPreference = "Stop"
$env:Path = [System.Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path","User")
$root = Split-Path -Parent $PSScriptRoot

Start-Service MongoDB -ErrorAction SilentlyContinue

Set-Location "$root\frontend"
npm run build

Set-Location "$root\backend"
$env:NODE_ENV = "production"
$env:PORT = "5001"
$env:CLIENT_URL = "http://localhost:5001"

Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$root\backend'; `$env:NODE_ENV='production'; `$env:PORT='5001'; npm start"

Start-Sleep -Seconds 3
Write-Host "Starting public tunnel on port 5001..."
npx --yes localtunnel --port 5001
