def create_game_map(scenario: dict, difficulty: str) -> dict:
    map_size = scenario.get("map_size", {})
    width = map_size.get("width", scenario.get("map_width", 64))
    height = map_size.get("height", scenario.get("map_height", 64))

    # Generate initial tile grid
    tiles = []
    for y in range(height):
        row = []
        for x in range(width):
            row.append({
                "x": x,
                "y": y,
                "elevation": 0,
                "terrain_type": "grass",
                "zone": None,
                "building": None,
                "infrastructure": [],
                "tree": False,
                "powered": False,
                "watered": False,
                "road_access": False,
                "pollution_air": 0,
                "pollution_water": 0,
                "crime": 0,
                "land_value": 50,
            })
        tiles.append(row)

    return {
        "size": {"width": width, "height": height},
        "tiles": tiles,
        "water_level": 0,
    }
