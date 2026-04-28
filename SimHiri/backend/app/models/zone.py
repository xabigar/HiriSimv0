from dataclasses import dataclass


@dataclass
class Zone:
    type: str
    x: int
    y: int
    w: int
    h: int
    development_level: int = 0
