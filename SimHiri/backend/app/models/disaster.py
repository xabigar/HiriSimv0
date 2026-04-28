from dataclasses import dataclass


@dataclass
class Disaster:
    type: str
    source: str
    date: dict
    damage_level: float
    affected_tiles: int
