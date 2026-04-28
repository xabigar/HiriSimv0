from datetime import datetime, timezone

from bson import ObjectId
from bson.errors import InvalidId

from app.db.database import db


def create_user(user_doc: dict) -> str:
    user_doc.setdefault("created_at", datetime.now(timezone.utc))
    user_doc.setdefault("games_count", 0)
    result = db.users.insert_one(user_doc)
    return str(result.inserted_id)


def get_user_by_username(username: str):
    return db.users.find_one({"username": username})


def get_user_by_email(email: str):
    return db.users.find_one({"email": email})


def get_user_by_id(user_id: str):
    try:
        return db.users.find_one({"_id": ObjectId(user_id)})
    except (InvalidId, TypeError):
        return None


def serialize_user_public(user_doc: dict) -> dict:
    return {
        "id": str(user_doc.get("_id")),
        "username": user_doc.get("username"),
        "email": user_doc.get("email"),
        "games_count": user_doc.get("games_count", 0),
    }
