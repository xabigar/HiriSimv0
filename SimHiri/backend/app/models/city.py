from dataclasses import dataclass, field


@dataclass
class City:
    name: str
    population: int = 0
    treasury: float = 10000.0
    map_width: int = 64
    map_height: int = 64
    tiles: list = field(default_factory=list)
