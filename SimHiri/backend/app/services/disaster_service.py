import json
from pathlib import Path
from random import randint


DISASTERS_FILE = Path(__file__).resolve().parent.parent / "data" / "disasters.json"


def _load_disaster_config() -> dict:
    if not DISASTERS_FILE.exists():
        return {}
    with DISASTERS_FILE.open("r", encoding="utf-8") as fp:
        payload = json.load(fp)
    return payload.get("disaster_types", payload.get("disasters", {}))


def get_allowed_disaster_types() -> set:
    return set(_load_disaster_config().keys())


def trigger_disaster(game_state: dict, disaster_type: str, target: str, source: str = "attack") -> dict:
    config = _load_disaster_config().get(disaster_type, {})
    radius = int(config.get("radius", 2))
    base_damage = int(config.get("base_damage", 40))
    affected_count = min(max((radius * radius) * 2, 4), 40)
    return {
        "disaster": {
            "type": disaster_type,
            "source": source,
            "target": target,
        },
        "damage_report": {
            "damage_level": min(max(base_damage + randint(-10, 10), 1), 100),
            "affected_tiles": affected_count,
        },
        "affected_tiles": [{"x": i, "y": i, "damage": randint(1, 100)} for i in range(min(affected_count, 10))],
    }


def process_random_disasters(game_state: dict) -> list:
    return []


def manual_disaster(game_state: dict, disaster_type: str, position: dict) -> dict:
    report = trigger_disaster(game_state, disaster_type, "player", source="manual")
    report["disaster"]["position"] = position
    return report
