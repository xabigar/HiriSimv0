# SimHiri - Docker Dokumentazioa

## 🐳 Docker Arkitektura

SimHiri aplikazioa 4 Docker container-etan exekutatzen da:

```
┌─────────────────────────────────────────────────┐
│           simhiri-network (bridge)              │
│                                                 │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐     │
│  │ Frontend │  │ Backend  │  │AI Service│     │
│  │  :3000   │──│  :5000   │──│  :5001   │     │
│  │  nginx   │  │  Flask   │  │ FastAPI  │     │
│  └──────────┘  └──────────┘  └──────────┘     │
│                      │                          │
│                      │                          │
│                 ┌──────────┐                    │
│                 │ MongoDB  │                    │
│                 │  :27017  │                    │
│                 │  mongo:7 │                    │
│                 └──────────┘                    │
│                                                 │
└─────────────────────────────────────────────────┘
```

### Zerbitzu Deskribapenak

#### 1. Frontend (React + Nginx)
- **Portua**: 3000
- **Teknologia**: React 18 + TypeScript + Vite
- **Build**: Multi-stage (build → nginx)
- **Funtzionalitatea**: Erabiltzaile interfazea, mapa isometrikoa, panelak
- **Nginx Proxy**: `/api/*` eskaerak backend-era bideratzen ditu

#### 2. Backend (Flask)
- **Portua**: 5000
- **Teknologia**: Flask 3.0 + Python 3.11
- **Funtzionalitatea**: REST API, joko logika, autentikazioa
- **Dependentziak**: MongoDB, AI Service

#### 3. AI Service (FastAPI)
- **Portua**: 5001
- **Teknologia**: FastAPI + Python 3.11
- **Funtzionalitatea**: AA aurkari inteligentzia (LLM integrazioa)
- **Hornitzaileak**: GroQ API, GitHub Models

#### 4. MongoDB
- **Portua**: 27017
- **Bertsioa**: mongo:7
- **Funtzionalitatea**: Datu base dokumentala
- **Iraunkortasuna**: `mongo_data` bolumena

---

## 🚀 Abiarazte Azkarrak

### Metodo 1: Script automatikoak (Gomendatua)

**Linux/Mac:**
```bash
chmod +x start.sh
./start.sh
```

**Windows PowerShell:**
```powershell
.\start.ps1
```

### Metodo 2: Docker Compose komandoak

```bash
# 1. Kopiatu ingurune aldagaiak
cp .env.example .env

# 2. Editatu .env fitxategia eta bete balioak
# (JWT_SECRET, GROQ_API_KEY, GITHUB_TOKEN)

# 3. Eraiki eta abiarazi
docker compose up --build

# Edo atzeko planoan:
docker compose up --build -d
```

---

## ⚙️ Konfigurazioa

### Ingurune Aldagaiak (.env)

Fitxategia: `.env` (sortu `.env.example` kopiatu eta editatuz)

```env
# Segurtasuna (ALDATU HURRENGOA!)
JWT_SECRET=your-super-secret-key-min-32-chars

# GroQ API (LLM nagusia)
GROQ_API_KEY=gsk_xxxxxxxxxxxxx
GROQ_MODEL_PRIMARY=llama-3.3-70b-versatile
GROQ_MODEL_FALLBACK=llama-3.1-8b-instant

# GitHub Models (ordezko LLM)
GITHUB_TOKEN=ghp_xxxxxxxxxxxxx
GITHUB_MODEL_PRIMARY=gpt-4o-mini
GITHUB_MODEL_FALLBACK=meta/llama-3.1-8b-instruct
```

#### API Token-ak lortzea

**GroQ API:**
1. Sartu https://console.groq.com
2. Sortu kontua (doakoa)
3. Sortu API key bat
4. Kopiatu `GROQ_API_KEY` aldagaira

**GitHub Token (aukerakoa):**
1. Sartu https://github.com/settings/tokens
2. "Generate new token (classic)"
3. Hautatu scope: `read:packages`
4. Kopiatu `GITHUB_TOKEN` aldagaira

---

## 📋 Komando Erabilgarriak

### Oinarrizkoak

```bash
# Abiarazi zerbitzu guztiak
docker compose up

# Abiarazi atzeko planoan (detached)
docker compose up -d

# Gelditu zerbitzuak
docker compose down

# Gelditu eta EZABATU bolumenak (datuak galdu egingo dira!)
docker compose down -v

# Berrabiarazi zerbitzu guztiak
docker compose restart

# Berrabiarazi zerbitzu bakarra
docker compose restart backend
```

### Log-ak eta Monitorizazioa

```bash
# Ikusi zerbitzu guztien log-ak (live)
docker compose logs -f

# Ikusi zerbitzu bakar baten log-ak
docker compose logs -f backend
docker compose logs -f frontend
docker compose logs -f ai-service
docker compose logs -f mongo

# Ikusi azken 100 lerro
docker compose logs --tail=100 backend

# Ikusi zerbitzuen egoera
docker compose ps

# Ikusi errore log-ak soilik
docker compose logs backend | grep -i error
```

### Exekuzio Moduluan Sartzea

```bash
# Backend shell
docker compose exec backend bash
# Egin: python -m pytest, python -m app.db.migrations, etab.

# Frontend shell (nginx)
docker compose exec frontend sh

# AI Service shell
docker compose exec ai-service bash

# MongoDB shell (mongosh)
docker compose exec mongo mongosh
# Egin: show dbs, use simhiri, db.users.find(), etab.
```

### Build-a Eta Mantenua

```bash
# Berreraikuntza behartu (cache gabe)
docker compose build --no-cache

# Berreraikuntza zerbitzu bakarra
docker compose build backend

# Irudiak kendu (espazio libratu)
docker image prune -a

# Bolumen guztiak ezabatu (KONTUZ: datu galera!)
docker volume prune
```

### Datubasearen Kudeaketa

```bash
# MongoDB backup
docker compose exec -T mongo mongodump --archive --db simhiri > backup.archive

# MongoDB restore
docker compose exec -T mongo mongorestore --archive --db simhiri < backup.archive

# MongoDB shell sartu
docker compose exec mongo mongosh simhiri

# MongoDB shell komandoak
show dbs
use simhiri
show collections
db.users.find().pretty()
db.games.countDocuments()
```

---

## 🔧 Arazketa (Debugging)

### Arazo Arruntak

#### 1. Portua okupatuta (ERR_ADDRESS_IN_USE)

```bash
# Ikusi zein prozesuk erabiltzen duen portua
# Linux/Mac:
lsof -i :3000
lsof -i :5000

# Windows:
netstat -ano | findstr :3000
netstat -ano | findstr :5000

# Gelditu prozesua edo aldatu docker-compose.yml-ko portua:
ports:
  - "3001:3000"  # Host:Container
```

#### 2. MongoDB konexio errorea

```bash
# Egiaztatu MongoDB abiarazita dagoela
docker compose ps mongo

# Ikusi MongoDB log-ak
docker compose logs mongo

# Berrabiarazi MongoDB
docker compose restart mongo
```

#### 3. Frontend API erroreak (CORS, 502 Bad Gateway)

```bash
# Egiaztatu backend abiarazita dagoela
docker compose ps backend

# Ikusi backend log-ak
docker compose logs backend

# Egiaztatu nginx proxy konfigurazioa
docker compose exec frontend cat /etc/nginx/conf.d/default.conf
```

#### 4. AI Service LLM erroreak

```bash
# Egiaztatu API key-ak .env-n
cat .env | grep GROQ
cat .env | grep GITHUB

# Test AI service health endpoint
curl http://localhost:5001/health

# Ikusi AI service log-ak LLM deia ikusteko
docker compose logs ai-service
```

#### 5. Build errorea (node_modules, __pycache__)

```bash
# Garbitu cache guztia
docker compose down -v
docker system prune -a --volumes

# Berreraikuntza cache gabe
docker compose build --no-cache
docker compose up
```

### Diagnostiko Osoa

```bash
# 1. Egoera orokorra
docker compose ps

# 2. Ikusi log-ak
docker compose logs --tail=50

# 3. Sare konexioa
docker network inspect simhiri_simhiri-network

# 4. Bolumen egoera
docker volume ls

# 5. Health check
curl http://localhost:3000  # Frontend
curl http://localhost:5000/health  # Backend (sortu endpoint)
curl http://localhost:5001/health  # AI Service
```

---

## 🏗️ Garapen Modua (Development)

### Hot Reload-arekin Garatzea

Aldatu `docker-compose.yml` honela:

```yaml
services:
  frontend:
    command: npm run dev  # Vite dev server hot reload-rekin
    volumes:
      - ./frontend:/app
      - /app/node_modules

  backend:
    command: flask run --host=0.0.0.0 --debug
    volumes:
      - ./backend:/app
    environment:
      - FLASK_ENV=development

  ai-service:
    command: uvicorn app.main:app --reload --host 0.0.0.0 --port 5001
    volumes:
      - ./ai-service:/app
```

Edo sortu `docker-compose.override.yml`:

```yaml
version: '3.8'

services:
  backend:
    volumes:
      - ./backend:/app
    environment:
      - DEBUG=true
```

---

## 📦 Produkzioa (Production)

### Deployment Gomendapenak

1. **Aldatu JWT_SECRET**: Sortu gako kriptografiko seguru bat
   ```bash
   openssl rand -base64 32
   ```

2. **Gorde API key-ak seguruak**: Erabili secrets manager
   - Docker Swarm: `docker secret`
   - Kubernetes: `kubectl create secret`
   - Cloud: AWS Secrets Manager, Azure Key Vault, Google Secret Manager

3. **Aktibatu HTTPS**: Erabili reverse proxy (Traefik, nginx)

4. **Erabili health check-ak**:
   ```yaml
   services:
     backend:
       healthcheck:
         test: ["CMD", "curl", "-f", "http://localhost:5000/health"]
         interval: 30s
         timeout: 10s
         retries: 3
   ```

5. **Konfiguratu backup automatikoa**:
   ```bash
   # Cron script MongoDB backup-erako
   0 2 * * * docker compose exec -T mongo mongodump --archive > /backups/simhiri_$(date +\%Y\%m\%d).archive
   ```

---

## 📖 Erreferentziak

- [Docker Compose Dokumentazioa](https://docs.docker.com/compose/)
- [MongoDB Docker Hub](https://hub.docker.com/_/mongo)
- [SPECS.md](./SPECS.md) - Zehaztapen teknikoak
- [README.md](./README.md) - Garapen gida

---

## 🆘 Laguntza

Arazoak baduzu:
1. Ikusi [arazketa sekzioa](#-arazketa-debugging)
2. Egiaztatu `.env` fitxategia zuzen dagoela
3. Ikusi log-ak: `docker compose logs -f`
4. Berrabiarazi zerbitzuak: `docker compose restart`
5. Garbiketa osoa: `docker compose down -v && docker compose up --build`
