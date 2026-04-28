from pymongo import MongoClient

from app.config import Config


_client = MongoClient(Config.MONGO_URI)
db = _client[Config.MONGO_DB_NAME]


def ensure_indexes() -> None:
    db.users.create_index("username", unique=True)
    db.users.create_index("email", unique=True)
    db.games.create_index([("user_id", 1), ("last_saved", -1)])
