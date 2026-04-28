"""AI routes"""
from fastapi import APIRouter, HTTPException
from app.models import AITurnRequest, AITurnResponse
from app.services.ai_service import ai_service

router = APIRouter()


@router.post("/turn", response_model=AITurnResponse)
async def ai_turn(request: AITurnRequest):
    """
    POST /api/ai/turn
    
    AA-ren txanda osoa prozesatzen du.
    """
    try:
        return await ai_service.get_ai_turn(request)
    except Exception as e:
        print(f"[AI Route] Error processing AI turn: {e}")
        raise HTTPException(status_code=500, detail=str(e))
