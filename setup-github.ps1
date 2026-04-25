# One-time: initialize git, commit, and print commands to connect github.com/preethiravi14
# Prerequisites: Git for Windows (https://git-scm.com/download/win) in PATH, GitHub account "preethiravi14"
param(
    [string] $RepoName = "quanticle-content-generator"
)

$ErrorActionPreference = "Stop"
$scriptRoot = $PSScriptRoot
$git = Get-Command git -ErrorAction SilentlyContinue
if (-not $git) {
    $candidates = @(
        "C:\Program Files\Git\bin\git.exe",
        "C:\Program Files\Git\cmd\git.exe"
    )
    foreach ($c in $candidates) {
        if (Test-Path $c) { $script:gitExe = $c; break }
    }
    if (-not $script:gitExe) {
        Write-Error "git not found. Install Git for Windows from https://git-scm.com/download/win, reopen the terminal, and run this script again."
    }
} else {
    $script:gitExe = $git.Source
}

function Run-Git {
    param([string[]] $Args)
    & $script:gitExe @Args
    if ($LASTEXITCODE -ne 0) { throw "git $($Args -join ' ') failed (exit $LASTEXITCODE)" }
}

Set-Location $scriptRoot
if (-not (Test-Path ".git")) {
    Run-Git "init" "-b" "main"
    Write-Host "Created new git repository (branch: main)" -ForegroundColor Green
} else {
    Write-Host "Git repo already exists." -ForegroundColor Yellow
}

Run-Git "add" "-A"
$status = & $script:gitExe status --porcelain
if (-not $status) {
    Write-Host "Nothing to commit (working tree clean or nothing staged)." -ForegroundColor Yellow
} else {
    Run-Git "commit" "-m" "Initial commit: Brand Content Studio Lite"
    Write-Host "Committed all tracked files." -ForegroundColor Green
}

$remoteUrl = "https://github.com/preethiravi14/$RepoName.git"
Write-Host ""
Write-Host "=== Next steps (run in this folder) ===" -ForegroundColor Cyan
Write-Host "1. Create an EMPTY repository on GitHub (no README/license):" -ForegroundColor White
Write-Host "   https://github.com/new  -> name: $RepoName  ->  owner: preethiravi14" -ForegroundColor Gray
Write-Host ""
Write-Host "2. Add remote and push (HTTPS):" -ForegroundColor White
Write-Host "   & '$script:gitExe' remote add origin $remoteUrl" -ForegroundColor Gray
Write-Host "   (If 'remote origin' already exists: git remote set-url origin $remoteUrl)" -ForegroundColor DarkGray
Write-Host "   & '$script:gitExe' push -u origin main" -ForegroundColor Gray
Write-Host ""
Write-Host "   GitHub will ask you to sign in. Prefer a Personal Access Token (PAT) as the password:" -ForegroundColor White
Write-Host "   https://github.com/settings/tokens  (scope: repo)" -ForegroundColor Gray
Write-Host ""
Write-Host "3. If the repo is already created and remote is set, only run:" -ForegroundColor White
Write-Host "   & '$script:gitExe' push -u origin main" -ForegroundColor Gray
Write-Host ""
