"""AI Service orchestration"""
import json
import httpx
from typing import List
from app.providers.base import LLMProvider
from app.providers.groq_provider import GroQProvider
from app.providers.github_provider import GitHubModelsProvider
from app.services.prompt_builder import PromptBuilder
from app.services.state_filter import StateFilter
from app.services.action_validator import ActionValidator
from app.models import AITurnRequest, AITurnResponse, AIAction
from app.config import config


class AIService:
    """AA zerbitzuaren orkestratzailea"""

    def __init__(self):
        # Hornitzaileak lehentasun ordenan
        self.providers: List[LLMProvider] = []
        
        # GroQ hornitzailea
        groq_primary = GroQProvider(model=config.GROQ_MODEL_PRIMARY)
        if groq_primary.is_available():
            self.providers.append(groq_primary)
        
        groq_fallback = GroQProvider(model=config.GROQ_MODEL_FALLBACK)
        if groq_fallback.is_available():
            self.providers.append(groq_fallback)
        
        # GitHub Models hornitzailea
        github_primary = GitHubModelsProvider(model=config.GITHUB_MODEL_PRIMARY)
        if github_primary.is_available():
            self.providers.append(github_primary)
        
        github_fallback = GitHubModelsProvider(model=config.GITHUB_MODEL_FALLBACK)
        if github_fallback.is_available():
            self.providers.append(github_fallback)
        
        # Serbizioak
        self.prompt_builder = PromptBuilder()
        self.state_filter = StateFilter()
        self.action_validator = ActionValidator()

    async def get_ai_turn(self, request: AITurnRequest) -> AITurnResponse:
        """
        Fluxu osoa:
        1. AA-ren hiriaren egoera iragaztea (jokalariaren info mugatua)
        2. Prompt-a eraiki egoera, nortasun eta ekintza eskuragarriekin
        3. LLM-ari deitu (retry eta fallback-ekin)
        4. JSON erantzuna parseatu
        5. Ekintzak balidatu
        6. Ekintza baliozkoak itzuli
        """
        # 1. Egoera iragaztea
        filtered_state = self.state_filter.filter_state_for_ai(request.game_state)
        
        # 2. Prompt-ak eraikitzen
        system_prompt = self.prompt_builder.build_system_prompt(request.personality)
        user_prompt = self.prompt_builder.build_user_prompt(
            filtered_state,
            request.game_state.get("available_actions", {})
        )
        
        # 3. LLM deia fallback-ekin
        raw_response = await self.call_with_fallback(system_prompt, user_prompt)
        
        # 4. JSON parseatzea
        parsed = self.parse_response(raw_response)
        
        # 5. Ekintzen balidazioa
        validated_actions = self.action_validator.validate_actions(
            parsed.get("actions", []),
            request.game_state
        )
        
        # 6. Erantzuna eraikitzen
        return AITurnResponse(
            actions=[AIAction(**action) for action in validated_actions],
            reasoning=parsed.get("reasoning", "AA estrategia exekutatzen"),
            analysis=parsed.get("analysis", "Egoera normala")
        )

    async def call_with_fallback(self, system_prompt: str, user_prompt: str) -> str:
        """
        Hornitzaile bakoitza ordenean saiatu.
        429 (rate limit) → hurrengora salto.
        500 → berriro saiatu 1 aldiz, orduan hurrengora.
        Guztiak huts → ekintza lehenetsia (pass).
        """
        for provider in self.providers:
            try:
                print(f"[AI Service] Trying provider: {provider.get_name()}")
                response = await provider.generate(system_prompt, user_prompt)
                print(f"[AI Service] Success with provider: {provider.get_name()}")
                return response
                
            except httpx.HTTPStatusError as e:
                print(f"[AI Service] HTTP error {e.response.status_code} from {provider.get_name()}")
                if e.response.status_code == 429:
                    # Rate limit → salto hurrengora
                    continue
                elif e.response.status_code >= 500:
                    # Server error → berriro saiatu behin
                    try:
                        response = await provider.generate(system_prompt, user_prompt)
                        return response
                    except:
                        continue
                        
            except Exception as e:
                print(f"[AI Service] Error with provider {provider.get_name()}: {e}")
                continue

        # Hornitzaile guztiak huts egin dute
        print("[AI Service] All providers failed, using fallback response")
        return self.get_fallback_response()

    def get_fallback_response(self) -> str:
        """Hornitzaile guztiak huts egiten badute"""
        return json.dumps({
            "actions": [{"type": "pass", "params": {}}],
            "reasoning": "AA eredu guztiak ezin dira erabili une honetan",
            "analysis": "Zerbitzua ez dago eskuragarri"
        })

    def parse_response(self, raw_response: str) -> dict:
        """JSON erantzuna parseatu"""
        try:
            return json.loads(raw_response)
        except json.JSONDecodeError:
            print(f"[AI Service] Failed to parse JSON: {raw_response[:200]}")
            return {
                "actions": [{"type": "pass", "params": {}}],
                "reasoning": "Erantzuna ez da JSON balideoa izan",
                "analysis": "Parse errorea"
            }


# Singleton instantzia
ai_service = AIService()
