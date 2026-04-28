from app.services.victory_service import check_victory
from app.services.power_service import update_power_grid
from app.services.water_service import update_water_system
from app.services.zone_service import process_zone_development, process_zone_abandonment

def end_month(game_state: dict):
    updated = dict(game_state)

    # Support both current_date dict and legacy current_year/current_month
    current_date = updated.get("current_date")
    if isinstance(current_date, dict):
        year = current_date.get("year", 1900)
        month = current_date.get("month", 1)
    else:
        year = updated.pop("current_year", 1900)
        month = updated.pop("current_month", 1)

    month += 1
    if month > 12:
        month = 1
        year += 1
    updated["current_date"] = {"year": year, "month": month}

    power_stats = update_power_grid(updated)
    water_stats = update_water_system(updated)
    dev_stats = process_zone_development(updated)
    aband_stats = process_zone_abandonment(updated)

    player_simulation = {
        "population_change": dev_stats.get("zones_developed", 0) * 10,
        "treasury_change": 0,
        "zones_developed": dev_stats.get("zones_developed", 0),
        "zones_abandoned": aband_stats.get("zones_abandoned", 0),
        "new_power_capacity": power_stats.get("total_capacity", 0),
        "events": [],
    }
    
    if "player_city" in updated:
        pop = updated["player_city"].get("population", 0)
        updated["player_city"]["population"] = pop + player_simulation["population_change"]

    # AI turn stub
    ai_turn = {
        "actions": [],
        "reasoning": "AA erantzuten ari da",
        "simulation": {"population_change": 0, "treasury_change": 0},
    }

    # Victory check
    victory_check = check_victory(updated)

    return updated, {
        "new_date": updated["current_date"],
        "player_simulation": player_simulation,
        "ai_turn": ai_turn,
        "victory_check": victory_check,
    }
