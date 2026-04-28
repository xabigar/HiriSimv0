# SimHiri AI Service

AA (Adimen Artifiziala) zerbitzu independentea SimHiri proiekturako.

## Ezaugarriak

- **LLM Hornitzaileak**: GroQ eta GitHub Models integrazioa failover-ekin
- **5 Nortasun**: expansionist, ecologist, industrialist, balanced, tax_collector
- **Prompt Sistema**: Euskarazko prompt-ak jokoaren arauekin
- **Ekintzen Balidazioa**: AA-ren ekintza guztiak balidatzen dira
- **Egoera Iragazketa**: Jokalariaren informazio mugatua AA-rentzat

## Konfigurazioa

1. Kopiatu `.env.example` fitxategia `.env` gisa
2. Bete API tokenak:
   - `GROQ_API_KEY`: GroQ API token-a
   - `GITHUB_TOKEN`: GitHub token-a

## Exekuzioa

### Lokal
```bash
cd ai-service
pip install -r requirements.txt
python app/main.py
```

### Docker
```bash
docker build -t simhiri-ai .
docker run -p 5001:5001 --env-file .env simhiri-ai
```

## API Endpoint

### POST /api/ai/turn

AA-ren txanda osoa prozesatzen du.

**Request:**
```json
{
  "game_state": {
    "current_date": {"year": 1950, "month": 6},
    "ai_city": { "..." },
    "player_city": { "..." },
    "available_actions": { "..." }
  },
  "personality": "expansionist",
  "difficulty": "medium"
}
```

**Response:**
```json
{
  "actions": [
    {"type": "zone", "details": { "..." }},
    {"type": "build", "details": { "..." }}
  ],
  "reasoning": "Zergatia euskaraz...",
  "analysis": "Analisia euskaraz..."
}
```

## Arkitektura

```
ai-service/
├── app/
│   ├── providers/        # LLM hornitzaileak (GroQ, GitHub)
│   ├── services/         # Orkestrazio logika
│   ├── prompts/          # Prompt txantiloiak
│   │   └── personality/  # 5 nortasun
│   ├── routes/           # FastAPI endpoints
│   └── models/           # Pydantic models
└── tests/                # Unit tests
```

## Tests

```bash
pytest tests/
```
