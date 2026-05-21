# GitHub push helper (run after: gh auth login)
$ErrorActionPreference = "Stop"
$env:Path = [System.Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path","User")
$root = Split-Path -Parent $PSScriptRoot

Set-Location $root

gh auth status
if ($LASTEXITCODE -ne 0) {
  Write-Host "Run: gh auth login"
  exit 1
}

$repo = "team-task-manager"
$exists = gh repo view $repo 2>$null
if (-not $exists) {
  gh repo create $repo --public --source=. --remote=origin --push
} else {
  git push -u origin main
}

Write-Host "Done! Repo URL:"
gh repo view --web 2>$null
gh repo view --json url -q .url
