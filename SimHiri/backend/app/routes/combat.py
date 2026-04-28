from flask import Blueprint, jsonify, request, g

from app.db.game_repo import get_game_for_user
from app.middleware.auth import require_auth
from app.services.disaster_service import trigger_disaster


combat_bp = Blueprint("combat", __name__)


@combat_bp.post("/games/<game_id>/attack")
@require_auth
def attack(game_id: str):
    game = get_game_for_user(game_id, g.user_id)
    if not game:
        return jsonify({"error": "game not found"}), 404
    payload = request.get_json(force=True)
    disaster_type = payload.get("disaster_type", "fire")
    target = payload.get("target", "ai")
    report = trigger_disaster(game, disaster_type, target, source="attack")
    return jsonify(report), 200
