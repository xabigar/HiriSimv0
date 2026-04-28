"""Base LLM Provider abstraction"""
from abc import ABC, abstractmethod


class LLMProvider(ABC):
    """LLM hornitzaile abstraktua"""

    @abstractmethod
    async def generate(self, system_prompt: str, user_prompt: str) -> str:
        """
        Prompt-a bidali eta erantzuna testu gisa jaso.
        
        Args:
            system_prompt: Sistema promptaren testua
            user_prompt: Erabiltzaile promptaren testua
            
        Returns:
            JSON string erantzuna
        """
        pass

    @abstractmethod
    def get_name(self) -> str:
        """Hornitzailearen izena logging-erako"""
        pass

    @abstractmethod
    def is_available(self) -> bool:
        """Hornitzailea konfiguratu eta prest dagoen egiaztatu"""
        pass
