def calculate_monthly_finances(city: dict) -> dict:
    return {"monthly_income": 0, "monthly_expenses": 0, "balance": 0}


def issue_bond(game_state: dict, amount: int = 10000) -> dict:
    monthly_payment = amount * 1.20 / 240
    return {
        "amount": amount,
        "interest_rate": 20,
        "months_remaining": 240,
        "monthly_payment": monthly_payment,
    }
