param(
    [string]$TexFile = "resume/templates/cv_template.tex"
)

$ErrorActionPreference = "Stop"
$RepoRoot = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
Set-Location $RepoRoot

$BinDir = Join-Path $RepoRoot "resume\bin"
$OutDir = Join-Path $RepoRoot "resume\output"
New-Item -ItemType Directory -Force -Path $BinDir | Out-Null
New-Item -ItemType Directory -Force -Path $OutDir | Out-Null

$FullTex = Resolve-Path $TexFile
$BaseName = [System.IO.Path]::GetFileNameWithoutExtension($FullTex)

$Compiler = Get-Command pdflatex -ErrorAction SilentlyContinue
if (-not $Compiler) {
    $MiktexBin = "$env:LOCALAPPDATA\Programs\MiKTeX\miktex\bin\x64\pdflatex.exe"
    if (Test-Path $MiktexBin) { $Compiler = $MiktexBin }
}
if (-not $Compiler) {
    Write-Error "pdflatex not found in PATH or default MiKTeX path. Install MiKTeX or restart terminal."
}

$CmdPath = if ($Compiler -is [string]) { $Compiler } else { $Compiler.Source }

Write-Host "Compiling $TexFile -> resume/bin/ ..." -ForegroundColor Cyan
& $CmdPath -interaction=nonstopmode -halt-on-error -output-directory="$BinDir" "$FullTex"
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
# Second pass for hyperref/layout stability
& $CmdPath -interaction=nonstopmode -halt-on-error -output-directory="$BinDir" "$FullTex" | Out-Null

$BuiltPdf = Join-Path $BinDir "$BaseName.pdf"
$FinalPdf = Join-Path $OutDir "$BaseName.pdf"
if (Test-Path $BuiltPdf) {
    Copy-Item -Path $BuiltPdf -Destination $FinalPdf -Force
    Write-Host "[OK] PDF ready at: $FinalPdf (all bin/aux files kept in resume/bin/)" -ForegroundColor Green
} else {
    Write-Error "Expected PDF not generated at $BuiltPdf"
}
