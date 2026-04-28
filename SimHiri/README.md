# SimHiri — Hiri Simulazio Jokoa

SimHiri **SimCity** motako hiri simulazio joko bat da, euskaraz, AI aurkariarekin eta LLM integrazioarekin. Proiektu hau **Software Kalitateko Praktika** ikasgairako garatua da.

## 🏗️ Arkitektura

Proiektua 4 zerbitzu independentetan banatuta dago:

- **Frontend** (React + TypeScript + Vite): Erabiltzaile interfazea
- **Backend** (Flask + Python): Joko logika nagusia eta REST API
- **AI Service** (FastAPI + Python): AA aurkariaren inteligentzia artifiziala (GroQ/GitHub Models)
- **MongoDB**: Datu base dokumentala

## 🚀 Abiaraztea Docker-ekin

### Aurrebaldintzak

- Docker Desktop instalatuta
- Docker Compose instalatuta (normalean Docker Desktop-ekin dator)

### 1. Klonatu errepositoritza

```bash
git clone <repository-url>
cd SimHiri
```

### 2. Konfiguratu ingurune aldagaiak

```bash
# Kopiatu .env.example fitxategia .env bezala
cp .env.example .env

# Editatu .env fitxategia eta bete balioak:
# - JWT_SECRET: Sortu gako seguru bat (gutxienez 32 karaktere)
# - GROQ_API_KEY: Lortu https://console.groq.com
# - GITHUB_TOKEN: Lortu https://github.com/settings/tokens (aukerakoa)
```

### 3. Abiarazi zerbitzuak

```bash
# Eraiki eta abiarazi zerbitzu guztiak
docker compose up --build

# Edo atzeko planoan exekutatzeko:
docker compose up --build -d
```

### 4. Sarbidea

Zerbitzuak abiarazi ondoren, sartu helbide hauetan:

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **AI Service**: http://localhost:5001
- **MongoDB**: localhost:27017

## 🛠️ Garapen Modua (Docker gabe)

### Frontend

```bash
cd frontend
npm install
npm run dev
```

### Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
python -m app.main
```

### AI Service

```bash
cd ai-service
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 5001
```

### MongoDB

```bash
# Docker bidez:
docker run -d -p 27017:27017 --name simhiri-mongo mongo:7

# Edo instalatu MongoDB lokalean
```

## 📋 Komando Erabilgarriak

```bash
# Zerbitzuak gelditu
docker compose down

# Zerbitzuak gelditu eta bolumenak ezabatu (datuak ezabatzen dira!)
docker compose down -v

# Zerbitzu bakar bat berrabiarazi
docker compose restart backend

# Zerbitzu baten log-ak ikusi
docker compose logs -f backend

# Exekuzio moduluan sartu
docker compose exec backend bash
docker compose exec mongo mongosh
```

## 🧪 Testak

### Frontend

```bash
cd frontend
npm run test
npm run build  # Build egiaztapena
```

### Backend

```bash
cd backend
pytest
python -m compileall app  # Sintaxi egiaztapena
```

### AI Service

```bash
cd ai-service
pytest
python -m compileall app  # Sintaxi egiaztapena
```

## 📦 Moduluen Egitura

```
SimHiri/
├── frontend/              # React aplikazioa
│   ├── src/
│   │   ├── game/          # Joko osagaiak
│   │   ├── services/      # API deia
│   │   ├── store/         # Egoera kudeaketa
│   │   └── types/         # TypeScript type-ak
│   └── Dockerfile
├── backend/               # Flask API
│   ├── app/
│   │   ├── routes/        # API endpoints
│   │   ├── services/      # Negozio logika
│   │   ├── models/        # Datu ereduak
│   │   ├── db/            # MongoDB repos
│   │   └── auth/          # Autentikazioa
│   └── Dockerfile
├── ai-service/            # FastAPI AI zerbitzua
│   ├── app/
│   │   ├── providers/     # LLM hornitzaileak (GroQ, GitHub)
│   │   ├── services/      # AI orkestrazioa
│   │   ├── prompts/       # Prompt txantiloiak
│   │   └── routes/        # API endpoints
│   └── Dockerfile
├── docker-compose.yml     # Zerbitzu orkestrazioa
├── .env.example           # Ingurune aldagaien txantiloia
└── SPECS.md               # Zehaztapen teknikoak
```

## 🎮 Nola jokatu

1. Erregistratu eta login egin
2. Aukeratu eszenatoki bat partida berri bat hasteko
3. Jar zonak (R/C/I), eraikinak eta azpiegiturak
4. Doitu aurrekontua eta ordenantzak
5. Aurreratu hilabetea simulazioa ikusteko
6. Lehiatu AA hiriaren aurka puntuazioetan
7. Lortu garaipena!

## 📖 Dokumentazio Gehiago

- **SPECS.md**: Zehaztapen tekniko osoa
- **SimHiri_praktika.md**: Praktikaren deskribapena
- API Dokumentazioa:
  - Backend: http://localhost:5000/docs (Swagger automatikoa)
  - AI Service: http://localhost:5001/docs (FastAPI docs)

## 👥 Taldea

**Taldea 1** - Hondamendi Modulua

## 📄 Lizentzia

Proiektu akademikoa - Euskal Herriko Unibertsitatea (UPV/EHU)
