<#
.SYNOPSIS
    Harness 2.0 Deterministic Verification Sensor (harness/verify.ps1)
.DESCRIPTION
    Checks repository structure, wiki index integrity, LaTeX bin hygiene,
    study data validity, and secret leak prevention before every commit.
#>

$ErrorActionPreference = "Stop"
$RepoRoot = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
Set-Location $RepoRoot

$Failures = @()

Write-Host "=== Harness Sensor Verification ===" -ForegroundColor Cyan

# 1. Required core paths
$RequiredPaths = @(
    "AGENTS.md",
    ".gitignore",
    "wiki/SCHEMA.md",
    "wiki/index.md",
    "wiki/log.md",
    "study/index.md",
    "study/syllabus.json",
    "study/progress.yaml",
    "study/topics.csv",
    "harness/memory/lessons.md",
    "docs/architecture.md"
)
foreach ($p in $RequiredPaths) {
    if (-not (Test-Path $p)) {
        $Failures += "Missing required file: $p"
    }
}

# 2. JSON validity check
Get-ChildItem -Path "study" -Filter "*.json" -Recurse -ErrorAction SilentlyContinue | ForEach-Object {
    try {
        Get-Content $_.FullName -Raw | ConvertFrom-Json | Out-Null
    } catch {
        $Failures += "Invalid JSON in $($_.FullName): $_"
    }
}

# 3. LaTeX bin hygiene check (no .aux, .log, .out, .fls, .fdb_latexmk in resume/templates or root)
$BannedLatexExt = @("*.aux", "*.log", "*.out", "*.fls", "*.fdb_latexmk", "*.xdv", "*.synctex.gz")
foreach ($ext in $BannedLatexExt) {
    $FoundRoot = Get-ChildItem -Path $RepoRoot -Filter $ext -File -ErrorAction SilentlyContinue
    $FoundTemplates = if (Test-Path "resume/templates") {
        Get-ChildItem -Path "resume/templates" -Filter $ext -Recurse -File -ErrorAction SilentlyContinue
    } else { @() }
    foreach ($f in ($FoundRoot + $FoundTemplates)) {
        $Failures += "LaTeX bin artifact leaked outside resume/bin/: $($f.FullName)"
    }
}

# 4. Wiki orphan check (all .md in wiki/ except index.md should be referenced in wiki/index.md)
if (Test-Path "wiki/index.md") {
    $IndexContent = Get-Content "wiki/index.md" -Raw
    Get-ChildItem -Path "wiki" -Filter "*.md" -Recurse | Where-Object {
        $_.FullName -notmatch "\\wiki\\raw\\" -and $_.Name -ne "index.md"
    } | ForEach-Object {
        $NameNoExt = $_.BaseName
        $NameWithExt = $_.Name
        if ($IndexContent -notmatch [regex]::Escape($NameNoExt) -and $IndexContent -notmatch [regex]::Escape($NameWithExt)) {
            $Failures += "Orphan wiki page not listed in wiki/index.md: $($_.FullName)"
        }
    }
}

# 5. Secret guard (never allow .env, .pem, .key to be tracked or unignored in git; allow gitignored local .env for dev)
$TrackedFiles = git ls-files 2>$null
$UnignoredOthers = git ls-files --others --exclude-standard 2>$null
foreach ($f in ($TrackedFiles + $UnignoredOthers)) {
    if ($f -match '(^|[\\/])\.env(\..*)?$' -and $f -notmatch '\.env\.example$') {
        $Failures += "Unignored or tracked .env file found: $f"
    }
    if ($f -match '\.(pem|key)$') {
        $Failures += "Unignored or tracked key/cert file found: $f"
    }
}

# 6. PhishGuard JSON check (package.json files valid if present)
if (Test-Path "ai/phishguard") {
    Get-ChildItem -Path "ai/phishguard" -Filter "package.json" -Recurse -ErrorAction SilentlyContinue | Where-Object {
        $_.FullName -notmatch "\\node_modules\\"
    } | ForEach-Object {
        try {
            Get-Content $_.FullName -Raw | ConvertFrom-Json | Out-Null
        } catch {
            $Failures += "Invalid JSON in $($_.FullName): $_"
        }
    }
}

if ($Failures.Count -gt 0) {
    Write-Host "`n[FAIL] Harness verification failed:" -ForegroundColor Red
    $Failures | ForEach-Object { Write-Host "  - $_" -ForegroundColor Red }
    exit 1
} else {
    Write-Host "[PASS] All harness checks passed!" -ForegroundColor Green
    exit 0
}
