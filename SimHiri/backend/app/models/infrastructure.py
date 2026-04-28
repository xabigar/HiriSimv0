from dataclasses import dataclass


@dataclass
class Infrastructure:
    type: str
    segments: list
