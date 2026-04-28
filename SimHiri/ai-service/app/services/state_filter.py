"""State filter service"""


class StateFilter:
    """AA-rentzat egoera iragaztea"""

    @staticmethod
    def filter_state_for_ai(full_game_state: dict) -> dict:
        """
        AA-k soilik ikusi behar du:
        1. Bere hiriaren xehetasun osoak (zonak, eraikinak, aurrekontua, metrikak)
        2. Jokalariaren hiriaren informazio MUGATUA:
           - Biztanleria (zenbaki gordina)
           - Puntuazio konposatua
           - Zona kopurua
           - Altxor maila (baxua/ertaina/altua, zenbaki zehatza EZ)
        3. Uneko data
        4. Azken hilabeteetako historia (5 hilabete)
        
        AA-k EZ du ikusi behar:
        - Jokalariaren aurrekontu xehetasunak
        - Jokalariaren zona kokapen zehatzak
        - Jokalariaren eraikin zerrenda
        - Jokalariaren ordenantzak
        - Jokalariaren trikimailu erabilera
        """
        ai_city = full_game_state.get("ai_city", {})
        player_city = full_game_state.get("player_city", {})
        
        # Jokalariaren altxor maila kalkulatu (mugatua)
        treasury = player_city.get("treasury", 0)
        if treasury < 0:
            treasury_range = "baxua"
        elif treasury < 10000:
            treasury_range = "ertaina"
        else:
            treasury_range = "altua"
        
        return {
            "current_date": full_game_state.get("current_date", {"year": 1950, "month": 1}),
            "ai_city": ai_city,
            "player_info": {
                "population": player_city.get("population", 0),
                "composite_score": player_city.get("metrics", {}).get("composite_score", 0),
                "zone_count": len(player_city.get("zones", [])),
                "treasury_range": treasury_range
            },
            "history": full_game_state.get("ai_context", {}).get("conversation_history", [])[-5:]
        }
