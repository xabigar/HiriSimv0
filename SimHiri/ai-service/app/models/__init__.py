"""AI Request and Response models"""
from pydantic import BaseModel
from typing import List, Dict, Any, Optional


class AITurnRequest(BaseModel):
    """AA-ren txanda eskaera"""
    game_state: Dict[str, Any]
    personality: str  # expansionist | ecologist | industrialist | balanced | tax_collector
    difficulty: str = "medium"  # easy | medium | hard


class AIAction(BaseModel):
    """AA-ren ekintza bat"""
    type: str
    params: Dict[str, Any] = {}


class AITurnResponse(BaseModel):
    """AA-ren txanda erantzuna"""
    actions: List[AIAction]
    reasoning: str  # AA-ren arrazoiamendua euskaraz
    analysis: str  # Egoera analisia euskaraz
