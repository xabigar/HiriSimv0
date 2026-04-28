from collections import deque

def update_water_system(city: dict) -> dict:
    if "map" not in city or "tiles" not in city["map"]:
        return {"total_supply": 0, "total_demand": 0, "coverage_pct": 0}

    player_city = city.get("player_city", {})
    tiles = city["map"]["tiles"]
    height = len(tiles)
    width = len(tiles[0]) if height > 0 else 0

    pumps = []
    supply = 0
    # Gather water pumps
    buildings = player_city.get("buildings", [])
    for b in buildings:
        typ = b.get("type", "")
        if "pump" in typ or typ == "water_pump":
            base_supp = 150
            # Needs to check water proximity, let's just use base for now
            supply += base_supp
            px = b.get("position", {}).get("x", 0)
            py = b.get("position", {}).get("y", 0)
            pumps.append((px, py))

    demand = 0
    remaining_supply = supply
    
    # BFS
    queue = deque()
    visited = set()
    watered_nodes = set()
    
    for px, py in pumps:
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
            
            # Consume supply if available
            if remaining_supply >= tile_demand:
                remaining_supply -= tile_demand
                watered_nodes.add((x, y))
        else:
            # Infrastructure passes water freely
            watered_nodes.add((x, y))

        # Add adjacent
        for dx, dy in [(-1,0), (1,0), (0,-1), (0,1)]:
            nx, ny = x + dx, y + dy
            if 0 <= nx < width and 0 <= ny < height and (nx, ny) not in visited:
                nt = tiles[ny][nx]
                infra = nt.get("infrastructure", [])
                
                # Check what propagates water. typically water_pipe
                if "water_pipe" in infra or (nx, ny) in pumps:
                    visited.add((nx, ny))
                    queue.append((nx, ny))

    # Calculate actual demand and coverage
    total_zones_requiring_water = 0
    watered_zones = 0
    
    for y in range(height):
        for x in range(width):
            t = tiles[y][x]
            t["watered"] = (x, y) in watered_nodes
            
            zone = t.get("zone")
            if zone:
                total_zones_requiring_water += 1
                if t["watered"]:
                    watered_zones += 1
                    
    cov = (watered_zones / total_zones_requiring_water * 100) if total_zones_requiring_water > 0 else 100.0
    
    return {"total_supply": supply, "total_demand": demand, "coverage_pct": cov}
