"""Prompt builder service"""
import json
import os


class PromptBuilder:
    """Prompt eraikitzailea"""

    def __init__(self):
        self.prompts_dir = os.path.join(os.path.dirname(__file__), "..", "prompts")
        self.system_prompt = self._load_file("system_prompt.txt")
        self.personalities = {
            "expansionist": self._load_file("personality/expansionist.txt"),
            "ecologist": self._load_file("personality/ecologist.txt"),
            "industrialist": self._load_file("personality/industrialist.txt"),
            "balanced": self._load_file("personality/balanced.txt"),
            "tax_collector": self._load_file("personality/tax_collector.txt"),
        }

    def _load_file(self, filename: str) -> str:
        """Load prompt file"""
        path = os.path.join(self.prompts_dir, filename)
        with open(path, "r", encoding="utf-8") as f:
            return f.read()

    def build_system_prompt(self, personality: str) -> str:
        """Build full system prompt with personality"""
        personality_text = self.personalities.get(personality, self.personalities["balanced"])
        return f"{self.system_prompt}\n\nNORTASUN ESPEZIFIKOA:\n{personality_text}"

    def build_user_prompt(self, filtered_state: dict, available_actions: dict) -> str:
        """Build user prompt with game state"""
        current_date = filtered_state["current_date"]
        ai_city = filtered_state["ai_city"]
        player_info = filtered_state["player_info"]
        history = filtered_state.get("history", [])

        return f"""
Hau da uneko jokoaren egoera ({current_date['year']}. urtea, {current_date['month']}. hilabetea):

<zure_hiria>
{json.dumps(ai_city, indent=2, ensure_ascii=False)}
</zure_hiria>

<jokalariaren_info>
Jokalariaren biztanleria: {player_info['population']}
Jokalariaren puntuazioa: {player_info['composite_score']}
Jokalariaren zona kopurua: {player_info['zone_count']}
Jokalariaren altxor maila: {player_info['treasury_range']}
</jokalariaren_info>

Hilabete honetako ekintza eskuragarriak:
- Jar ditzakezun zonak: {json.dumps(available_actions.get('can_zone', []))}
- Eraiki ditzakezun eraikinak: {json.dumps(available_actions.get('can_build', []))}
- Jar ditzakezun azpiegiturak: {json.dumps(available_actions.get('can_build_infra', []))}
- Aktibatu ditzakezun ordenantzak: {json.dumps(available_actions.get('can_enact_ordinances', []))}
- Erasoa posible: {available_actions.get('can_attack', False)}
- Eraso aukerak: {json.dumps(available_actions.get('attack_options', []))}

Zure altxorra: §{ai_city['treasury']}

Azken hilabeteetako historia:
{json.dumps(history, ensure_ascii=False)}

Aztertu egoera, formulatu zure estrategia, eta eman zure ekintzak JSON balideoan.
"""
