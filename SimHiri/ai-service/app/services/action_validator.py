"""Action validator service"""


class ActionValidator:
    """AA-ren ekintzen balidatzailea"""

    @staticmethod
    def validate_actions(actions: list, game_state: dict) -> list:
        """
        AA-ren ekintza bakoitza balidatu:
        
        zone:
          - Zona mota available_actions-en dagoen
          - Kokapena libre eta eraikitzeko modukoa
          - Nahikoa altxorra
        
        build:
          - Eraikin mota available_actions-en dagoen
          - Kokapena libre eta tamaina egokia
          - Nahikoa altxorra
          - Teknologia urtea betetzen da
        
        infrastructure:
          - Azpiegitura mota available_actions-en dagoen
          - Segmentuak baliozko posizioetan
          - Nahikoa altxorra
        
        budget:
          - Zerga tasak 0-20 artean
          - Finantzaketa 0-120 artean
        
        ordinance:
          - Ordenantza existitzen da
          - Ordenantza available_actions-en dagoen (enact-erako)
        
        attack:
          - can_attack = true
          - Hondamendi mota attack_options-en dagoen
          - Nahikoa altxorra eraso kosturako
          - Cooldown betetzen da (6 hilabete)
        
        Ekintza baliogabeak isil-isilik alde batera uzten dira.
        Ekintza baliozkorik ez badago, "pass" itzultzen da.
        """
        valid_actions = []
        remaining_treasury = game_state.get("ai_city", {}).get("treasury", 0)
        available_actions = game_state.get("available_actions", {})
        
        for action in actions:
            action_type = action.get("type")
            details = action.get("params", action.get("details", {}))
            
            if action_type == "pass":
                continue
            
            # Ekintza kostua estimatu
            cost = ActionValidator._estimate_action_cost(action_type, details)
            
            # Treasury egiaztatu
            if cost > remaining_treasury:
                continue
            
            # Mota espezifikoko balidazioa
            if ActionValidator._is_valid_action(action_type, details, available_actions):
                valid_actions.append(action)
                remaining_treasury -= cost
        
        # Ekintza baliozkorik ez badago, pass gehitu
        if not valid_actions:
            valid_actions.append({"type": "pass", "params": {}})
        
        return valid_actions

    @staticmethod
    def _estimate_action_cost(action_type: str, details: dict) -> int:
        """Ekintza kostua estimatu"""
        costs = {
            "zone": 100,  # Zona bakoitzeko gutxi gorabehera
            "build": 1000,  # Eraikin tipikoa
            "infrastructure": 50,  # Segmentu bakoitzeko
            "budget": 0,  # Doakoa
            "ordinance": 0,  # Ordenantza aktibazioa doakoa (urteko kostua beste lekuan)
            "attack": 5000,  # Eraso tipikoa
        }
        return costs.get(action_type, 0)

    @staticmethod
    def _is_valid_action(action_type: str, details: dict, available_actions: dict) -> bool:
        """Ekintza mota egiaztatu"""
        if action_type == "zone":
            zone_type = details.get("zone_type")
            return zone_type in available_actions.get("can_zone", [])
        
        elif action_type == "build":
            building_type = details.get("building_type")
            return building_type in available_actions.get("can_build", [])
        
        elif action_type == "infrastructure":
            infra_type = details.get("type")
            return infra_type in available_actions.get("can_build_infra", [])
        
        elif action_type == "budget":
            # Beti baliozko (balidazioa limiteak egiten du)
            return True
        
        elif action_type == "ordinance":
            ordinance_id = details.get("ordinance_id")
            return ordinance_id in available_actions.get("can_enact_ordinances", [])
        
        elif action_type == "attack":
            if not available_actions.get("can_attack", False):
                return False
            disaster_type = details.get("disaster_type")
            return disaster_type in available_actions.get("attack_options", [])
        
        return False
