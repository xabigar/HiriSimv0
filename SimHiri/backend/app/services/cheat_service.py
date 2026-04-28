def apply_cheat(game_state: dict, cheat_code: str) -> dict:
    cheats_used = game_state.setdefault("cheats_used", [])
    cheats_used.append(cheat_code)
    return {"success": True, "message": f"Cheat applied: {cheat_code}", "game_state": game_state}
