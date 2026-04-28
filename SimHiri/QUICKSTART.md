# 🚀 SimHiri - Quick Start Guide

Gida hau proiektua 5 minututan abiarazteko da.

## Aurrebaldintzak ✅

- [x] Docker Desktop instalatuta ([Deskargatu hemen](https://www.docker.com/products/docker-desktop))
- [x] Git instalatuta
- [x] GroQ API key (doakoa): [console.groq.com](https://console.groq.com)

---

## 1. Klonatu Proiektua (30s)

```bash
git clone <repository-url>
cd SimHiri
```

---

## 2. Konfiguratu Ingurune Aldagaiak (2 min)

### Windows PowerShell:
```powershell
Copy-Item .env.example .env
notepad .env
```

### Linux/Mac:
```bash
cp .env.example .env
nano .env  # edo vim, vscode, edozein editorez
```

### Editatu .env fitxategia:

```env
# 1. JWT_SECRET - Sortu gako bat:
JWT_SECRET=mySuperSecretKeyForJWT123456789

# 2. GROQ_API_KEY - Sortu https://console.groq.com
GROQ_API_KEY=gsk_XXXXXXXXXXXXX  # ← Bete hau!

# 3. GITHUB_TOKEN - Aukerakoa (ordezko LLM)
GITHUB_TOKEN=ghp_XXXXXXXXXXXXX
```

> **Nola lortu GroQ API key:**
> 1. Sartu [console.groq.com](https://console.groq.com)
> 2. Sign in (Google/GitHub erabiliz)
> 3. "API Keys" → "Create API Key"
> 4. Kopiatu key-a eta itsatsi `.env` fitxategian

---

## 3. Abiarazi Zerbitzuak (2 min)

### Aukerakoa A: Script automatikoa (Errazena)

**Windows:**
```powershell
.\start.ps1
```

**Linux/Mac:**
```bash
chmod +x start.sh
./start.sh
```

### Aukerakoa B: Docker Compose zuzenean

```bash
docker compose up --build -d
```

---

## 4. Egiaztatu Instalazioa (30s)

### Ireki nabigatzailean:

- **Frontend**: http://localhost:3000 ← Hasi hemen!
- **Backend API**: http://localhost:5000/health
- **AI Service**: http://localhost:5001/health

### Egiaztatu guztia badabil:

```bash
docker compose ps
```

Emaitza:
```
NAME                     STATUS
simhiri-frontend-1      Up (healthy)
simhiri-backend-1       Up (healthy)
simhiri-ai-service-1    Up (healthy)
simhiri-mongo-1         Up (healthy)
```

---

## 5. Lehenengo Jokoa! 🎮

1. **Ireki**: http://localhost:3000
2. **Erregistratu**: Sortu kontu berri bat
3. **Login**: Sartu zure kredentzialekin
4. **Partida Berria**: Hautatu eszenatoki bat
5. **Jokatu**:
   - Jar zonak (R/C/I)
   - Eraiki errepideak eta energia lineak
   - Aurreratu hilabetea → AA-k ere jokatuko du!

---

## ⚠️ Arazoak?

### Errorea: "Port 3000/5000/5001 already in use"

**Windows:**
```powershell
netstat -ano | findstr :3000
# Aurkitu PID (azken zutabea) eta:
taskkill /PID <pid> /F
```

**Linux/Mac:**
```bash
lsof -ti:3000 | xargs kill -9
```

### Errorea: "Cannot connect to MongoDB"

```bash
# Berrabiarazi MongoDB
docker compose restart mongo

# Edo garbitu guztia eta berriz hasi
docker compose down -v
docker compose up --build
```

### Errorea: "AI Service returning error"

Egiaztatu `.env` fitxategian `GROQ_API_KEY` zuzen dagoela:
```bash
cat .env | grep GROQ
```

---

## 📋 Komando Erabilgarriak

```bash
# Gelditu zerbitzuak
docker compose down

# Ikusi log-ak
docker compose logs -f

# Berrabiarazi backend-a soilik
docker compose restart backend

# Garbitu guztia (DATUAK EZABATUKO DIRA!)
docker compose down -v
```

---

## 🎯 Hurrengo Pausoak

1. **Irakurri dokumentazioa**: [DOCKER.md](./DOCKER.md), [README.md](./README.md)
2. **Aztertu SPECS-a**: [SPECS.md](./SPECS.md)
3. **Garapen modua**: [DOCKER.md - Development Mode](./DOCKER.md#-garapen-modua-development)
4. **Gehitu feature berriak**: Ikusi [backend/](./backend/) eta [frontend/](./frontend/) egiturak

---

## 🆘 Laguntza

Arazoak badituzu:

1. Ikusi **log-ak**: `docker compose logs -f backend`
2. Egiaztatu **.env** fitxategia zuzen dagoela
3. Berrabiarazi: `docker compose restart`
4. Garbiketa osoa: `docker compose down -v && docker compose up --build`
5. Irakurri [DOCKER.md](./DOCKER.md) arazketa sekzioa

---

**Poz itzazu SimHiri-rekin! 🏙️**
