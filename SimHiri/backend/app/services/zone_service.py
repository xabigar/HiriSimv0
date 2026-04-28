import random

def calculate_rci_demand(city: dict) -> dict:
    if "player_city" not in city:
        return {"r": 10, "c": 10, "i": 10}
        
    pop = city["player_city"].get("population", 0)
    # Simple calculation for RCI
    r_demand = 10 + (100 if pop < 1000 else 20)
    c_demand = 5 + (pop * 0.05)
    i_demand = 5 + (pop * 0.05)
    
    return {"r": r_demand, "c": c_demand, "i": i_demand}


def process_zone_development(city: dict) -> dict:
    if "map" not in city or "tiles" not in city["map"]:
        return {"zones_developed": 0, "zones_abandoned": 0}
        
    tiles = city["map"]["tiles"]
    height = len(tiles)
    width = len(tiles[0]) if height > 0 else 0
    
    zones_developed = 0
    demand = calculate_rci_demand(city)
    
    for y in range(height):
        for x in range(width):
            t = tiles[y][x]
            z = t.get("zone")
            if z:
                z_type = z.get("type", "")
                lvl = z.get("development_level", 0)
                
                # Verify basic requirements
                has_power = t.get("powered", False)
                has_water = t.get("watered", False)
                
                if lvl == 0 and has_power:
                    z["development_level"] = 1
                    zones_developed += 1
                elif lvl == 1 and has_power and has_water:
                    # check demand
                    req_demand = demand.get(z_type[0], 0) # r, c, or i
                    if req_demand > 0 and random.random() < 0.2:
                        z["development_level"] = 2
                        zones_developed += 1
                elif lvl == 2 and has_power and has_water:
                    req_demand = demand.get(z_type[0], 0)
                    if req_demand > 5 and random.random() < 0.1:
                        z["development_level"] = 3
                        zones_developed += 1

    return {"zones_developed": zones_developed, "zones_abandoned": 0}


def process_zone_abandonment(city: dict) -> dict:
    if "map" not in city or "tiles" not in city["map"]:
        return {"zones_abandoned": 0}
        
    tiles = city["map"]["tiles"]
    height = len(tiles)
    width = len(tiles[0]) if height > 0 else 0
    
    zones_abandoned = 0
    for y in range(height):
        for x in range(width):
            t = tiles[y][x]
            z = t.get("zone")
            if z:
                lvl = z.get("development_level", 0)
                if lvl > 0:
                    has_power = t.get("powered", False)
                    has_water = t.get("watered", False)
                    # Simple abandonment logic based on lack of utilities
                    if not has_power and random.random() < 0.3:
                        z["development_level"] = 0
                        zones_abandoned += 1
                    elif not has_water and lvl > 1 and random.random() < 0.1:
                        z["development_level"] = 1
                        zones_abandoned += 1

    return {"zones_abandoned": zones_abandoned}
