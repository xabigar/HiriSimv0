"""Content generator service"""
import random


class ContentGenerator:
    """AA-ren eduki sortzailea"""

    # Euskarazko hiri izenak
    FALLBACK_CITY_NAMES = [
        "Irubide", "Harkaitza", "Zubialde", "Itsasondo", "Mendilur",
        "Ibaiondo", "Zelaia", "Goikoetxe", "Etxeberri", "Uribarri",
        "Arriaga", "Iturria", "Basauri", "Elkarreta", "Landeta",
        "Oiartzun", "Bereziarte", "Aizkorri", "Muruarte", "Dorletakoa"
    ]

    @staticmethod
    async def generate_city_name() -> str:
        """
        LLM bidez euskarazko hiri izen bat sortu.
        Fallback: aurredefinitutako zerrenda.
        """
        # TODO: LLM bidez sortu (oraingoz fallback)
        return random.choice(ContentGenerator.FALLBACK_CITY_NAMES)

    @staticmethod
    async def generate_newspaper(city_state: dict, events: list, ai_actions: list) -> dict:
        """
        LLM bidez euskarazko egunkari bat sortu.
        """
        # TODO: LLM bidez egunkari osoa sortu (5. taldeko modulua)
        
        # Oraingoz fallback sample
        return {
            "headline": "Hiria Hazten Jarraitzen Du",
            "news": ["Biztanleria %2 igo da hilabete honetan"],
            "poll": {"question": "Arazo nagusia?", "top_concern": "Krimena"},
            "ai_summary": "Aurkari hiria azpiegituretan inbertitzen ari da",
            "humor": "Alkatea pentsatzea ikasi duela uste du"
        }

    @staticmethod
    async def generate_reasoning(personality: str, actions: list, city_state: dict) -> str:
        """
        AA-k nortasunaren arabera arrazoiamendua sortzen du BETI euskaraz.
        """
        # TODO: LLM bidez arrazoiamendu pertsonalizatua sortu
        
        # Oraingoz fallback templates
        templates = {
            "expansionist": f"Biztanleria hazkundea da lehentasuna. {len(actions)} ekintza jarri ditut zona berriak gehitzeko.",
            "ecologist": f"Ingurumena lehenik. {len(actions)} ekintza hartu ditut kutsadura murrizteko.",
            "industrialist": f"Produkzioa da gakoa. {len(actions)} ekintza erabili ditut ekonomia indartzeko.",
            "balanced": f"Orekatzea da estrategia. {len(actions)} ekintza orekatua hartu ditut.",
            "tax_collector": f"Dirua da lehentasuna. {len(actions)} ekintza gauzatu ditut altxorra handitzeko."
        }
        return templates.get(personality, f"{len(actions)} ekintza hartu ditut.")
