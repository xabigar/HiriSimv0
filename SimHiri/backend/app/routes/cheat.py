from flask import Blueprint, jsonify, request, g

from app.db.game_repo import get_game_for_user, save_game_for_user
from app.middleware.auth import require_auth
from app.services.cheat_service import apply_cheat


cheat_bp = Blueprint("cheat", __name__)


@cheat_bp.post("/games/<game_id>/cheat")
@require_auth
def cheat(game_id: str):
    game = get_game_for_user(game_id, g.user_id)
    if not game:
        return jsonify({"error": "game not found"}), 404
    payload = request.get_json(force=True)
    code = payload.get("cheat_code", "")
    safe_game = dict(game)
    safe_game.pop("_id", None)
    result = apply_cheat(safe_game, code)
    if result.get("game_state"):
        save_game_for_user(game_id, g.user_id, result["game_state"])
        result["game_state"]["_id"] = game_id
        result["game_state"]["id"] = game_id
    return jsonify(result), 200
