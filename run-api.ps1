# Run from project root. Starts FastAPI on http://127.0.0.1:8000
$ErrorActionPreference = "Stop"
Set-Location (Join-Path $PSScriptRoot "backend")
if (-not (Test-Path ".\.venv\Scripts\Activate.ps1")) {
    Write-Error "Missing backend\.venv — run one-time setup: py -3 -m venv .venv; pip install -r requirements.txt; playwright install chromium (inside backend\)"
}
& ".\.venv\Scripts\Activate.ps1"
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
