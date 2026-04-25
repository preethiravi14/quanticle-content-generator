# Run from project root. Starts Next.js on http://localhost:3000
$ErrorActionPreference = "Stop"
Set-Location (Join-Path $PSScriptRoot "frontend")
if (-not (Test-Path ".\node_modules")) {
    Write-Host "Run npm install in frontend\ first" -ForegroundColor Yellow
}
$npm = Get-Command npm -ErrorAction SilentlyContinue
if ($npm) {
    & npm run dev
} elseif (Test-Path "C:\Program Files\nodejs\npm.cmd") {
    & "C:\Program Files\nodejs\npm.cmd" run dev
} else {
    Write-Error "npm not found. Install Node.js LTS from https://nodejs.org and reopen the terminal."
}
