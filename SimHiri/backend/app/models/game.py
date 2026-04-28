from dataclasses import dataclass, field


@dataclass
class GameState:
    user_id: str
    scenario_id: str
    difficulty: str
    current_year: int = 1900
    current_month: int = 1
    player_city: dict = field(default_factory=dict)
    ai_city: dict = field(default_factory=dict)
