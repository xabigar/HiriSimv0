from flask import Blueprint, jsonify, g

from app.db.game_repo import get_game_for_user, save_game_for_user
from app.middleware.auth import require_auth
from app.services.game_service import end_month


turn_bp = Blueprint("turn", __name__)


@turn_bp.post("/games/<game_id>/endMonth")
@require_auth
def run_end_month(game_id: str):
    game = get_game_for_user(game_id, g.user_id)
    if not game:
        return jsonify({"error": "game not found"}), 404

    safe_game = dict(game)
    safe_game.pop("_id", None)
    updated_state, result_data = end_month(safe_game)
    save_game_for_user(game_id, g.user_id, updated_state)

    # Add _id back for frontend
    updated_state["_id"] = game_id
    updated_state["id"] = game_id

    return (
        jsonify(
            {
                "success": True,
                "game_state": updated_state,
                "new_date": result_data["new_date"],
                "player_simulation": result_data["player_simulation"],
                "ai_turn": result_data["ai_turn"],
                "victory_check": result_data["victory_check"],
                "news": [],
            }
        ),
        200,
    )
