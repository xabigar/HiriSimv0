from datetime import datetime, timezone

from bson import ObjectId
from bson.errors import InvalidId

from app.db.database import db


def _to_object_id(value: str):
    try:
        return ObjectId(value)
    except (InvalidId, TypeError):
        return None


def _serialize_doc(game_doc: dict) -> dict:
    if not game_doc:
        return {}
    serialized = dict(game_doc)
    serialized["id"] = str(serialized.pop("_id"))
    if "last_saved" in serialized and hasattr(serialized["last_saved"], "isoformat"):
        serialized["last_saved"] = serialized["last_saved"].isoformat()
    return serialized


def serialize_game_for_list(game_doc: dict) -> dict:
    serialized = _serialize_doc(game_doc)
    current_date = serialized.get("current_date", {})
    player_city = serialized.get("player_city", {})
    ai_city = serialized.get("ai_city", {})
    return {
        "id": serialized.get("id"),
        "name": serialized.get("name", ""),
        "scenario_id": serialized.get("scenario_id"),
        "difficulty": serialized.get("difficulty"),
        "current_date": current_date,
        "player_city_name": player_city.get("name", ""),
        "player_population": player_city.get("population", 0),
        "ai_city_name": ai_city.get("name", ""),
        "ai_population": ai_city.get("population", 0),
        "victory_status": serialized.get("victory_status", "ongoing"),
        "last_saved": serialized.get("last_saved"),
        "is_autosave": serialized.get("is_autosave", False),
    }


def list_games_for_user(user_id: str):
    return list(db.games.find({"user_id": user_id}).sort("last_saved", -1))


def get_game(game_id: str):
    object_id = _to_object_id(game_id)
    if not object_id:
        return None
    return db.games.find_one({"_id": object_id})


def get_game_for_user(game_id: str, user_id: str):
    object_id = _to_object_id(game_id)
    if not object_id:
        return None
    return db.games.find_one({"_id": object_id, "user_id": user_id})


def create_game(game_state: dict) -> str:
    game_state["last_saved"] = datetime.now(timezone.utc)
    result = db.games.insert_one(game_state)
    return str(result.inserted_id)


def save_game(game_id: str, game_state: dict) -> None:
    game_state = dict(game_state)
    game_state.pop("_id", None)
    game_state.pop("id", None)
    game_state["last_saved"] = datetime.now(timezone.utc)
    object_id = _to_object_id(game_id)
    if not object_id:
        return
    db.games.update_one({"_id": object_id}, {"$set": game_state})


def save_game_for_user(game_id: str, user_id: str, game_state: dict):
    game_state = dict(game_state)
    game_state.pop("_id", None)
    game_state.pop("id", None)
    game_state["last_saved"] = datetime.now(timezone.utc)
    object_id = _to_object_id(game_id)
    if not object_id:
        return None
    result = db.games.update_one({"_id": object_id, "user_id": user_id}, {"$set": game_state})
    if result.matched_count == 0:
        return None
    return game_state["last_saved"]


def delete_game(game_id: str) -> None:
    object_id = _to_object_id(game_id)
    if not object_id:
        return
    db.games.delete_one({"_id": object_id})


def delete_game_for_user(game_id: str, user_id: str) -> bool:
    object_id = _to_object_id(game_id)
    if not object_id:
        return False
    result = db.games.delete_one({"_id": object_id, "user_id": user_id})
    return result.deleted_count > 0


def append_disaster_event(game_id: str, user_id: str, event: dict) -> bool:
    object_id = _to_object_id(game_id)
    if not object_id:
        return False
    result = db.games.update_one(
        {"_id": object_id, "user_id": user_id},
        {"$push": {"disaster_history": event}, "$set": {"last_saved": datetime.now(timezone.utc)}},
    )
    return result.matched_count > 0


def list_disasters_for_user(game_id: str, user_id: str) -> list:
    game = get_game_for_user(game_id, user_id)
    if not game:
        return []
    return game.get("disaster_history", [])
