"""GroQ API Provider"""
import httpx
from app.providers.base import LLMProvider
from app.config import config


class GroQProvider(LLMProvider):
    """GroQ API hornitzailea"""
    
    BASE_URL = "https://api.groq.com/openai/v1/chat/completions"

    def __init__(self, api_key: str = None, model: str = None):
        self.api_key = api_key or config.GROQ_API_KEY
        self.model = model or config.GROQ_MODEL_PRIMARY
        self.headers = {
            "Authorization": f"Bearer {self.api_key}",
            "Content-Type": "application/json"
        }

    async def generate(self, system_prompt: str, user_prompt: str) -> str:
        """Generate response from GroQ API"""
        async with httpx.AsyncClient(timeout=config.AI_REQUEST_TIMEOUT) as client:
            response = await client.post(
                self.BASE_URL,
                headers=self.headers,
                json={
                    "model": self.model,
                    "messages": [
                        {"role": "system", "content": system_prompt},
                        {"role": "user", "content": user_prompt}
                    ],
                    "temperature": config.GROQ_TEMPERATURE,
                    "max_tokens": config.GROQ_MAX_TOKENS,
                    "response_format": {"type": "json_object"}
                }
            )
            response.raise_for_status()
            data = response.json()
            return data["choices"][0]["message"]["content"]

    def get_name(self) -> str:
        return f"GroQ ({self.model})"

    def is_available(self) -> bool:
        return bool(self.api_key and self.api_key != "")
