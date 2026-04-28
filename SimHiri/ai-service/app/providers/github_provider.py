"""GitHub Models API Provider"""
import httpx
from app.providers.base import LLMProvider
from app.config import config


class GitHubModelsProvider(LLMProvider):
    """GitHub Models API hornitzailea"""
    
    BASE_URL = "https://models.inference.ai.azure.com/chat/completions"

    def __init__(self, token: str = None, model: str = None):
        self.token = token or config.GITHUB_TOKEN
        self.model = model or config.GITHUB_MODEL_PRIMARY
        self.headers = {
            "Authorization": f"Bearer {self.token}",
            "Content-Type": "application/json"
        }

    async def generate(self, system_prompt: str, user_prompt: str) -> str:
        """Generate response from GitHub Models API"""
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
                    "max_tokens": config.GROQ_MAX_TOKENS
                }
            )
            response.raise_for_status()
            data = response.json()
            return data["choices"][0]["message"]["content"]

    def get_name(self) -> str:
        return f"GitHub Models ({self.model})"

    def is_available(self) -> bool:
        return bool(self.token and self.token != "")
