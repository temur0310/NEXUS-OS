#Requires -Version 5.1
$ErrorActionPreference = "Stop"

# NEXUS OS — Standalone Windows (.exe & .msi) Builder
# Produces self-contained Windows installers with embedded SQLite (zero user dependencies).

$RootDir = Split-Path -Parent $PSScriptRoot
Set-Location $RootDir

Write-Host "==> 1. Installing frontend dependencies & checking TypeScript..." -ForegroundColor Cyan
npm install
npm run lint
npm run build

Write-Host "==> 2. Checking Windows icons..." -ForegroundColor Cyan
if (-not (Test-Path "src-tauri\icons\icon.ico")) {
    npx @tauri-apps/cli icon src\assets\images\nexus_os_app_icon_1796540341046.jpg
}

Write-Host "==> 3. Building standalone Windows installers (.exe NSIS & .msi)..." -ForegroundColor Cyan
npx @tauri-apps/cli build --bundles nsis,msi

Write-Host ""
Write-Host "Build complete! Installers generated at:" -ForegroundColor Green
Get-ChildItem -Path "src-tauri\target\release\bundle\nsis\*.exe" -ErrorAction SilentlyContinue | ForEach-Object {
    Write-Host "  EXE: $($_.FullName)" -ForegroundColor White
}
Get-ChildItem -Path "src-tauri\target\release\bundle\msi\*.msi" -ErrorAction SilentlyContinue | ForEach-Object {
    Write-Host "  MSI: $($_.FullName)" -ForegroundColor White
}
