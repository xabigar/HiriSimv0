from dataclasses import dataclass


@dataclass
class Building:
    type: str
    x: int
    y: int
    w: int
    h: int
    age_months: int = 0
