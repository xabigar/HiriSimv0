from flask import Blueprint, jsonify

from app.middleware.auth import require_auth


queries_bp = Blueprint("queries", __name__)


@queries_bp.get("/games/<game_id>/overlay/<overlay_type>")
@require_auth
def overlay(game_id: str, overlay_type: str):
    return (
        jsonify(
            {
                "overlay_type": overlay_type,
                "data": [],
                "min_value": 0,
                "max_value": 100,
            }
        ),
        200,
    )


@queries_bp.get("/games/<game_id>/stats")
@require_auth
def stats(game_id: str):
    return (
        jsonify(
            {
                "population": 0,
                "treasury": 0,
                "approval": 50,
                "crime_avg": 0,
                "pollution_avg": 0,
                "land_value_avg": 50,
                "player_rank": 1,
                "rival_rank": 1,
            }
        ),
        200,
    )
