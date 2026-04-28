# SimHiri - Setup eta abiarazte script-a (Windows PowerShell)
# =============================================================

$ErrorActionPreference = "Stop"

Write-Host "SimHiri - Docker Setup" -ForegroundColor Cyan
Write-Host "==========================" -ForegroundColor Cyan
Write-Host ""

# Egiaztatu Docker instalatuta dagoen
try {
    $null = docker --version
    Write-Host "[OK] Docker instalatuta" -ForegroundColor Green
} catch {
    Write-Host "[ERROR] Docker ez dago instalatuta." -ForegroundColor Red
    Write-Host "Instalatu Docker Desktop: https://www.docker.com/products/docker-desktop"
    exit 1
}

try {
    $null = docker compose version
    Write-Host "[OK] Docker Compose instalatuta" -ForegroundColor Green
} catch {
    Write-Host "[ERROR] Docker Compose ez dago instalatuta." -ForegroundColor Red
    exit 1
}

Write-Host ""

# Egiaztatu .env fitxategia existitzen den
if (-not (Test-Path .env)) {
    Write-Host "[WARN] .env fitxategia ez da aurkitu" -ForegroundColor Yellow
    Write-Host "Kopiatu .env.example fitxategia .env bezala..."
    Copy-Item .env.example .env
    Write-Host "[OK] .env fitxategia sortuta" -ForegroundColor Green
    Write-Host ""
    Write-Host "KONTUZ: Editatu .env fitxategia eta bete balioak:" -ForegroundColor Yellow
    Write-Host "  - JWT_SECRET: Sortu gako seguru bat"
    Write-Host "  - GROQ_API_KEY: Lortu https://console.groq.com"
    Write-Host "  - GITHUB_TOKEN: Lortu https://github.com/settings/tokens (aukerakoa)"
    Write-Host ""
    $response = Read-Host "Jarraitu nahi duzu .env lehenetsi balioekin? [y/N]"
    if ($response -notmatch '^[Yy]$') {
        Write-Host "Editatu .env fitxategia eta exekutatu berriz script hau."
        exit 0
    }
}

Write-Host "[OK] .env fitxategia existitzen da" -ForegroundColor Green
Write-Host ""

# Garbitu aurreko build-ak (aukerakoa)
$clean = Read-Host "Aurreko Docker build-ak garbitu? (gomendatua lehen aldiz) [y/N]"
if ($clean -match '^[Yy]$') {
    Write-Host "Docker bildumak garbitzen..."
    try {
        docker compose down -v 2>$null
    } catch {
        # Ignore errors if containers don't exist
    }
    Write-Host "[OK] Garbiketa osatuta" -ForegroundColor Green
    Write-Host ""
}


# Build eta abiarazi
Write-Host "Docker irudiak eraikitzen..."
Write-Host ""
docker compose build

Write-Host ""
Write-Host "Zerbitzuak abiarazten..."
Write-Host ""
docker compose up -d

Write-Host ""
Write-Host "Zerbitzuen egoera egiaztatzen..."
Write-Host ""
Start-Sleep -Seconds 5
docker compose ps

Write-Host ""
Write-Host "[SUCCESS] SimHiri abiarazita!" -ForegroundColor Green
Write-Host ""
Write-Host "Sarbidea:"
Write-Host "  Frontend:    http://localhost:3000"
Write-Host "  Backend API: http://localhost:5000"
Write-Host "  AI Service:  http://localhost:5001"
Write-Host "  MongoDB:     localhost:27017"
Write-Host ""
Write-Host "Komando erabilgarriak:"
Write-Host "  docker compose logs -f          # Log guztiak ikusi"
Write-Host "  docker compose logs -f backend  # Backend log-ak soilik"
Write-Host "  docker compose down             # Gelditu"
Write-Host "  docker compose down -v          # Gelditu eta bolumenak ezabatu"
Write-Host "  docker compose restart backend  # Zerbitzu bat berrabiarazi"
Write-Host ""
