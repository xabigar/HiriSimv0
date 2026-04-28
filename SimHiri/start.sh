#!/bin/bash

# SimHiri - Setup eta abiarazte script-a
# ========================================

set -e

echo "🏗️  SimHiri - Docker Setup"
echo "=========================="
echo ""

# Koloreak
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Egiaztatu Docker instalatuta dagoen
if ! command -v docker &> /dev/null; then
    echo -e "${RED}❌ Docker ez dago instalatuta.${NC}"
    echo "Instalatu Docker Desktop: https://www.docker.com/products/docker-desktop"
    exit 1
fi

if ! command -v docker-compose &> /dev/null && ! docker compose version &> /dev/null; then
    echo -e "${RED}❌ Docker Compose ez dago instalatuta.${NC}"
    exit 1
fi

echo -e "${GREEN}✓ Docker eta Docker Compose instalatuta${NC}"
echo ""

# Egiaztatu .env fitxategia existitzen den
if [ ! -f .env ]; then
    echo -e "${YELLOW}⚠️  .env fitxategia ez da aurkitu${NC}"
    echo "Kopiatu .env.example fitxategia .env bezala..."
    cp .env.example .env
    echo -e "${GREEN}✓ .env fitxategia sortuta${NC}"
    echo ""
    echo -e "${YELLOW}KONTUZ: Editatu .env fitxategia eta bete balioak:${NC}"
    echo "  - JWT_SECRET: Sortu gako seguru bat"
    echo "  - GROQ_API_KEY: Lortu https://console.groq.com"
    echo "  - GITHUB_TOKEN: Lortu https://github.com/settings/tokens (aukerakoa)"
    echo ""
    read -p "Jarraitu nahi duzu .env lehenetsi balioekin? [y/N] " -n 1 -r
    echo ""
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        echo "Editatu .env fitxategia eta exekutatu berriz script hau."
        exit 0
    fi
fi

echo -e "${GREEN}✓ .env fitxategia existitzen da${NC}"
echo ""

# Garbitu aurreko build-ak (aukerakoa)
read -p "Aurreko Docker build-ak garbitu? (gomendatua lehen aldiz) [y/N] " -n 1 -r
echo ""
if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo "Docker bildumak garbitzen..."
    docker compose down -v 2>/dev/null || true
    echo -e "${GREEN}✓ Garbiketa osatuta${NC}"
    echo ""
fi

# Build eta abiarazi
echo "Docker irudiak eraikitzen..."
echo ""
docker compose build

echo ""
echo "Zerbitzuak abiarazten..."
echo ""
docker compose up -d

echo ""
echo "Zerbitzuen egoera egiaztatzen..."
echo ""
sleep 5
docker compose ps

echo ""
echo -e "${GREEN}🎉 SimHiri abiarazita!${NC}"
echo ""
echo "Sarbidea:"
echo "  Frontend:    http://localhost:3000"
echo "  Backend API: http://localhost:5000"
echo "  AI Service:  http://localhost:5001"
echo "  MongoDB:     localhost:27017"
echo ""
echo "Komando erabilgarriak:"
echo "  docker compose logs -f          # Log guztiak ikusi"
echo "  docker compose logs -f backend  # Backend log-ak soilik"
echo "  docker compose down             # Gelditu"
echo "  docker compose down -v          # Gelditu eta bolumenak ezabatu"
echo "  docker compose restart backend  # Zerbitzu bat berrabiarazi"
echo ""
