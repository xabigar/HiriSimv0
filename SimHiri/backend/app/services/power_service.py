from collections import deque

def update_power_grid(city: dict) -> dict:
    if "map" not in city or "tiles" not in city["map"]:
        return {"total_capacity": 0, "total_demand": 0, "coverage_pct": 0}

    player_city = city.get("player_city", {})
    tiles = city["map"]["tiles"]
    height = len(tiles)
    width = len(tiles[0]) if height > 0 else 0

    plants = []
    capacity = 0
    # Gather power plants
    buildings = player_city.get("buildings", [])
    for b in buildings:
        typ = b.get("type", "")
        # Wind is base capacity 50
        if "power" in typ:
            cap = 50
            if typ == "coal_power": cap = 200
            elif typ == "nuclear_power": cap = 500
            elif typ == "solar_power": cap = 50
            elif typ == "wind_power": cap = 50
            
            capacity += cap
            px = b.get("position", {}).get("x", 0)
            py = b.get("position", {}).get("y", 0)
            
            # Buildings can be larger, we'll start BFS from their origin
            w = b.get("size", {}).get("w", 1)
            h = b.get("size", {}).get("h", 1)
            for by in range(py, py+h):
                for bx in range(px, px+w):
                    plants.append((bx, by))

    demand = 0
    remaining_capacity = capacity
    
    # BFS
    queue = deque()
    visited = set()
    powered_nodes = set()
    
    for px, py in plants:
        if 0 <= px < width and 0 <= py < height:
            queue.append((px, py))
            visited.add((px, py))
            
    while queue:
        x, y = queue.popleft()
        
        t = tiles[y][x]
        
        # Determine demand for this specific tile
        tile_demand = 0
        zone = t.get("zone")
        if zone:
            dl = zone.get("development_level", 0)
            tile_demand = 1 if dl == 1 else (2 if dl == 2 else (4 if dl == 3 else 1))
            demand += tile_demand
            
            # Consume capacity if available
            if remaining_capacity >= tile_demand:
                remaining_capacity -= tile_demand
                powered_nodes.add((x, y))
        else:
            # Infrastructure and buildings pass power freely
            powered_nodes.add((x, y))
        
        # Add adjacent
        for dx, dy in [(-1,0), (1,0), (0,-1), (0,1)]:
            nx, ny = x + dx, y + dy
            if 0 <= nx < width and 0 <= ny < height and (nx, ny) not in visited:
                nt = tiles[ny][nx]
                infra = nt.get("infrastructure", [])
                nzone = nt.get("zone", {})
                nbuilding = nt.get("building", {})
                
                # Check what propagates power. Power lines, buildings, and zones
                if "power_line" in infra or nzone or nbuilding or (nx, ny) in plants:
                    visited.add((nx, ny))
                    queue.append((nx, ny))

    # Calculate actual demand and coverage
    total_zones_requiring_power = 0
    powered_zones = 0
    
    for y in range(height):
        for x in range(width):
            t = tiles[y][x]
            t["powered"] = (x, y) in powered_nodes
            
            zone = t.get("zone")
            if zone:
                total_zones_requiring_power += 1
                if t["powered"]:
                    powered_zones += 1
                    
    cov = (powered_zones / total_zones_requiring_power * 100) if total_zones_requiring_power > 0 else 100.0
    
    return {"total_capacity": capacity, "total_demand": demand, "coverage_pct": cov}
