<#
.SYNOPSIS
    Starts PhishGuard backend (if not already running on port 5000) and opens Shambhavi's Portfolio.
#>
$ErrorActionPreference = "Stop"
$PortfolioDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$RepoRoot = Split-Path -Parent $PortfolioDir
$BackendDir = Join-Path $RepoRoot "ai\phishguard\backend"

$PortBusy = Get-NetTCPConnection -LocalPort 5000 -State Listen -ErrorAction SilentlyContinue
if (-not $PortBusy) {
    Write-Host "Starting PhishGuard backend server on http://localhost:5000 ..." -ForegroundColor Cyan
    Start-Process -FilePath "node" -ArgumentList "server.js" -WorkingDirectory $BackendDir -WindowStyle Minimized
    Start-Sleep -Seconds 2
} else {
    Write-Host "PhishGuard backend is already running on http://localhost:5000." -ForegroundColor Green
}

$PortfolioUrl = "http://localhost:5000/portfolio/"
Write-Host "Opening Portfolio: $PortfolioUrl" -ForegroundColor Green
Start-Process $PortfolioUrl
