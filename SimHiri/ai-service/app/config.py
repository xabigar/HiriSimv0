"""AI Service configuration"""
import os
from dotenv import load_dotenv

load_dotenv()


class Config:
    # GroQ konfigurazioa
    GROQ_API_KEY = os.getenv("GROQ_API_KEY", "")
    GROQ_MODEL_PRIMARY = os.getenv("GROQ_MODEL_PRIMARY", "llama-3.3-70b-versatile")
    GROQ_MODEL_FALLBACK = os.getenv("GROQ_MODEL_FALLBACK", "llama-3.1-8b-instant")
    GROQ_MAX_TOKENS = int(os.getenv("GROQ_MAX_TOKENS", "4096"))
    GROQ_TEMPERATURE = float(os.getenv("GROQ_TEMPERATURE", "0.7"))

    # GitHub Models konfigurazioa
    GITHUB_TOKEN = os.getenv("GITHUB_TOKEN", "")
    GITHUB_MODEL_PRIMARY = os.getenv("GITHUB_MODEL_PRIMARY", "gpt-4o-mini")
    GITHUB_MODEL_FALLBACK = os.getenv("GITHUB_MODEL_FALLBACK", "meta/llama-3.1-8b-instruct")

    # Zerbitzuaren konfigurazioa
    AI_SERVICE_PORT = int(os.getenv("AI_SERVICE_PORT", "5001"))
    AI_REQUEST_TIMEOUT = int(os.getenv("AI_REQUEST_TIMEOUT", "30"))
    AI_CONTEXT_MAX_TOKENS = int(os.getenv("AI_CONTEXT_MAX_TOKENS", "2000"))


config = Config()
