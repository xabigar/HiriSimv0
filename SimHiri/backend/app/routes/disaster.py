from flask import Blueprint, jsonify, request, g

from app.db.game_repo import append_disaster_event, get_game_for_user, list_disasters_for_user
from app.middleware.auth import require_auth
from app.services.disaster_service import get_allowed_disaster_types, manual_disaster


disaster_bp = Blueprint("disaster", __name__)


@disaster_bp.post("/games/<game_id>/disaster/manual")
@require_auth
def trigger_manual_disaster(game_id: str):
    game = get_game_for_user(game_id, g.user_id)
    if not game:
        return jsonify({"error": "game not found"}), 404

    payload = request.get_json(force=True)
    disaster_type = payload.get("disaster_type", "fire")
    if disaster_type not in get_allowed_disaster_types():
        return jsonify({"error": "invalid disaster_type"}), 400

    position = payload.get("position", {"x": 0, "y": 0})
    report = manual_disaster(game, disaster_type, position)
    report["game_id"] = game_id
    current_date = game.get("current_date", {"year": 1900, "month": 1})
    event = {
        "type": disaster_type,
        "source": "manual",
        "position": position,
        "date": current_date,
        "damage_level": report.get("damage_report", {}).get("damage_level", 0),
        "affected_tiles": len(report.get("affected_tiles", [])),
    }
    append_disaster_event(game_id, g.user_id, event)
    return jsonify(report), 200


@disaster_bp.get("/games/<game_id>/disaster/history")
@require_auth
def disaster_history(game_id: str):
    game = get_game_for_user(game_id, g.user_id)
    if not game:
        return jsonify({"error": "game not found"}), 404
    return jsonify({"game_id": game_id, "disasters": list_disasters_for_user(game_id, g.user_id)}), 200
