from dataclasses import dataclass, field


@dataclass
class Budget:
    tax_rates: dict = field(default_factory=lambda: {"residential": 7, "commercial": 7, "industrial": 7})
    funding: dict = field(default_factory=lambda: {"transportation": 100, "police": 100, "fire": 100, "health": 100, "education": 100})
    monthly_income: float = 0.0
    monthly_expenses: float = 0.0
