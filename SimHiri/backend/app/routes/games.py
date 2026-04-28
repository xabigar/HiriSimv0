import json
from pathlib import Path

from flask import Blueprint, jsonify, request, g

from app.db.game_repo import (
    create_game,
    delete_game_for_user,
    get_game_for_user,
    list_games_for_user,
    save_game_for_user,
    serialize_game_for_list,
)
from app.services.scenario_service import create_game_map
from app.middleware.auth import require_auth


games_bp = Blueprint("games", __name__)
SCENARIOS_FILE = Path(__file__).resolve().parent.parent / "data" / "scenarios.json"
VALID_DIFFICULTIES = {"easy", "medium", "hard"}


def _load_scenarios() -> list:
    if not SCENARIOS_FILE.exists():
        return []
    with SCENARIOS_FILE.open("r", encoding="utf-8") as fp:
        payload = json.load(fp)
    return payload.get("scenarios", [])


def _public_game_state(game: dict) -> dict:
    game_id = str(game.get("_id", ""))
    return {
        "_id": game_id,
        "id": game_id,
        "user_id": game.get("user_id", ""),
        "name": game.get("name", ""),
        "scenario_id": game.get("scenario_id"),
        "difficulty": game.get("difficulty"),
        "created_at": game.get("created_at", ""),
        "last_saved": game.get("last_saved", ""),
        "is_autosave": game.get("is_autosave", False),
        "current_date": game.get("current_date", {"year": 1900, "month": 1}),
        "current_player": game.get("current_player", "player"),
        "disasters_enabled": game.get("disasters_enabled", True),
        "player_city": game.get("player_city", {}),
        "ai_city": game.get("ai_city", {}),
        "ai_personality": game.get("ai_personality", "balanced"),
        "map": game.get("map", {}),
        "score": game.get("score", 0),
        "disaster_history": game.get("disaster_history", []),
        "disaster_attacks": game.get("disaster_attacks", {
            "player_attacks_used": 0,
            "ai_attacks_used": 0,
            "last_player_attack_date": None,
            "last_ai_attack_date": None,
        }),
        "victory_status": game.get("victory_status", "ongoing"),
        "cheats_used": game.get("cheats_used", []),
    }


@games_bp.get("/games")
@require_auth
def list_games():
    games = list_games_for_user(g.user_id)
    return jsonify({"games": [serialize_game_for_list(game) for game in games]}), 200


@games_bp.post("/games")
@require_auth
def new_game():
    payload = request.get_json(force=True)
    scenario_id = payload.get("scenario_id")
    difficulty = payload.get("difficulty", "medium")
    scenarios = _load_scenarios()
    scenario = next((item for item in scenarios if item.get("id") == scenario_id), None)
    if not scenario:
        return jsonify({"error": "invalid scenario_id"}), 400
    if difficulty not in VALID_DIFFICULTIES:
        return jsonify({"error": "difficulty must be easy, medium or hard"}), 400

    game_map = create_game_map(scenario, difficulty)

    # Starting funds from scenario or defaults
    starting_funds_map = scenario.get("starting_funds", {"easy": 20000, "medium": 10000, "hard": 5000})
    starting_funds = starting_funds_map.get(difficulty, 10000)
    starting_year = scenario.get("starting_year", 1900)

    name = payload.get("name", "")
    player_city_name = payload.get("player_city_name", "Hiri Berria")
    ai_personality = payload.get("ai_personality", "balanced")
    disasters_enabled = payload.get("disasters_enabled", True)

    empty_city = {
        "name": player_city_name,
        "owner": "player",
        "population": 0,
        "treasury": starting_funds,
        "months_bankrupt": 0,
        "zones": [],
        "buildings": [],
        "infrastructure": {"roads": [], "highways": [], "power_lines": [], "rail": [], "water_pipes": [], "subway": []},
        "budget": {
            "tax_rates": {"residential": 7, "commercial": 7, "industrial": 7},
            "funding": {"transportation": 100, "police": 100, "fire": 100, "health": 100, "education": 100},
            "bonds": [],
            "last_year_income": 0, "last_year_expenses": 0,
            "monthly_income": 0, "monthly_expenses": 0,
        },
        "ordinances": [],
        "metrics": {
            "eq": 0, "hq": 0, "crime_rate": 0,
            "pollution_air": 0, "pollution_water": 0,
            "land_value_avg": 50, "approval": 50,
            "unemployment": 0, "traffic_avg": 0,
            "rci_demand": {"r": 0, "c": 0, "i": 0},
            "composite_score": 0,
        },
        "power_grid": {"total_capacity_mw": 0, "total_demand_mw": 0, "coverage_pct": 0},
        "water_system": {"total_capacity": 0, "total_demand": 0, "coverage_pct": 0},
        "rci_demand": {"residential": 0, "commercial": 0, "industrial": 0},
        "approval_rating": 50,
        "score": 0,
    }

    ai_city = dict(empty_city)
    ai_city["name"] = "AA Hiria"
    ai_city["owner"] = "ai"

    from datetime import datetime, timezone
    now = datetime.now(timezone.utc)
    game_state = {
        "user_id": g.user_id,
        "name": name,
        "scenario_id": scenario_id,
        "difficulty": difficulty,
        "created_at": now.isoformat(),
        "is_autosave": False,
        "current_date": {"year": starting_year, "month": 1},
        "current_player": "player",
        "disasters_enabled": disasters_enabled,
        "ai_personality": ai_personality,
        "player_city": empty_city,
        "ai_city": ai_city,
        "map": game_map,
        "score": 0,
        "disaster_history": [],
        "disaster_attacks": {
            "player_attacks_used": 0,
            "ai_attacks_used": 0,
            "last_player_attack_date": None,
            "last_ai_attack_date": None,
        },
        "cheats_used": [],
        "victory_status": "ongoing",
    }
    game_id = create_game(game_state)
    game_state["_id"] = game_id
    return jsonify({"game_id": game_id, "game_state": _public_game_state(game_state)}), 201


@games_bp.get("/games/<game_id>")
@require_auth
def load_game(game_id: str):
    game = get_game_for_user(game_id, g.user_id)
    if not game:
        return jsonify({"error": "game not found"}), 404
    return jsonify({"game_state": _public_game_state(game)}), 200


@games_bp.post("/games/<game_id>/save")
@require_auth
def save(game_id: str):
    payload = request.get_json(silent=True) or {}
    game = get_game_for_user(game_id, g.user_id)
    if not game:
        return jsonify({"error": "game not found"}), 404
    # If game_state is provided, merge it; otherwise just touch last_saved
    game_state = payload.get("game_state")
    if isinstance(game_state, dict):
        game_state.pop("_id", None)
        game_state.pop("id", None)
        game_state["user_id"] = g.user_id
    else:
        game_state = dict(game)
        game_state.pop("_id", None)
    name = payload.get("name")
    if name:
        game_state["name"] = name
    saved_at = save_game_for_user(game_id, g.user_id, game_state)
    if not saved_at:
        return jsonify({"error": "game not found"}), 404
    return jsonify({"success": True, "message": "Game saved", "saved_at": saved_at.isoformat()}), 200


@games_bp.delete("/games/<game_id>")
@require_auth
def remove(game_id: str):
    removed = delete_game_for_user(game_id, g.user_id)
    if not removed:
        return jsonify({"error": "game not found"}), 404
    return jsonify({"success": True}), 200


@games_bp.get("/scenarios")
@require_auth
def scenarios():
    return jsonify({"scenarios": _load_scenarios()}), 200
