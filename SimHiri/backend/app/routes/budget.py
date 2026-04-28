from flask import Blueprint, jsonify, request

from app.middleware.auth import require_auth
from app.services.budget_service import issue_bond


budget_bp = Blueprint("budget", __name__)


@budget_bp.post("/games/<game_id>/budget")
@require_auth
def update_budget(game_id: str):
    payload = request.get_json(force=True)
    return jsonify({"success": True, "game_id": game_id, "budget": payload}), 200


@budget_bp.post("/games/<game_id>/ordinance")
@require_auth
def ordinance(game_id: str):
    payload = request.get_json(force=True)
    return jsonify({"success": True, "game_id": game_id, "ordinance": payload}), 200


@budget_bp.post("/games/<game_id>/bond")
@require_auth
def bond(game_id: str):
    payload = request.get_json(force=True)
    amount = int(payload.get("amount", 10000))
    bond_data = issue_bond({}, amount)
    return (
        jsonify(
            {
                "success": True,
                "bond": bond_data,
                "treasury_after": amount,
            }
        ),
        200,
    )
