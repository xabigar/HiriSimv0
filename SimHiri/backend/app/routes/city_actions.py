from flask import Blueprint, jsonify, request, g
import uuid

from app.db.game_repo import get_game_for_user, save_game_for_user
from app.routes.games import _public_game_state
from app.middleware.auth import require_auth


city_actions_bp = Blueprint("city_actions", __name__)


@city_actions_bp.post("/games/<game_id>/zone")
@require_auth
def place_zone(game_id: str):
    # Comprueba que la partida existe y pertenece al usuario autenticado.
    game = get_game_for_user(game_id, g.user_id)
    if not game:
        return jsonify({"error": "game not found"}), 404

    # Obtiene el payload JSON enviado por el frontend.
    payload = request.get_json(force=True)

    # Valida que el tipo de zona esté presente.
    zone_type = payload.get("zone_type")
    if not zone_type:
        return jsonify({"error": "zone_type is required"}), 400

    position = payload.get("position", {})
    x = position.get("x")
    y = position.get("y")
    if x is None or y is None:
        return jsonify({"error": "position object with x and y is required"}), 400

    size = payload.get("size", {"w": 1, "h": 1})
    
    # Validar que no haya ya una zona (o edificio) en esa posición
    curr_date = game.get("current_date", {"year": 1900, "month": 1})
    
    # Validar que cumpla las reglas de negocio (SPECS §2.3)
    tiles = game.get("map", {}).get("tiles", [])
    if y < 0 or y >= len(tiles) or x < 0 or x >= len(tiles[y]):
        return jsonify({"error": "Posizioa mapatik kanpo dago"}), 400
    
    target_tile = tiles[y][x]
    if target_tile.get("zone") is not None or target_tile.get("building") is not None:
        return jsonify({"error": "Kokapena okupatuta dago"}), 400
        
    if target_tile.get("elevation", 0) < game.get("map", {}).get("water_level", 0):
        return jsonify({"error": "Ezin da ur gainean eraiki"}), 400

    # Calcular coste según tipo y tamaño (SPECS §1.3)
    base_cost = 10 if "dense" in zone_type else 5
    area = size.get("w", 1) * size.get("h", 1)
    cost = base_cost * area

    if game["player_city"]["treasury"] < cost:
        return jsonify({"error": "Ez dago nahikoa diru"}), 400

    new_zone = {
        "id": str(uuid.uuid4()),
        "type": zone_type,
        "position": {"x": x, "y": y},
        "size": size,
        "development_level": 0,
        "powered": False,
        "watered": False,
        "road_access": False,
        "abandoned": False,
        "population": 0,
        "built_year": curr_date.get("year", 1900),
        "built_month": curr_date.get("month", 1)
    }

    # Aplicar cambios
    game["player_city"]["treasury"] -= cost
    if "zones" not in game["player_city"]:
        game["player_city"]["zones"] = []
    
    game["player_city"]["zones"].append(new_zone)
    target_tile["zone"] = new_zone

    save_game_for_user(game_id, g.user_id, game)

    return jsonify({
        "success": True, 
        "message": "Zone placed", 
        "cost": cost,
        "game_state": _public_game_state(game)
    }), 200


@city_actions_bp.post("/games/<game_id>/infrastructure")
@require_auth
def place_infra(game_id: str):
    game = get_game_for_user(game_id, g.user_id)
    if not game:
        return jsonify({"error": "game not found"}), 404

    payload = request.get_json(force=True)
    infra_type = payload.get("infrastructure_type") or payload.get("type")

    if not infra_type:
        return jsonify({"error": "infrastructure_type or type is required"}), 400

    segments = payload.get("segments", [])
    if not segments:
        return jsonify({"error": "segments array is required"}), 400

    costs = {
        "road": 10, "highway": 25, "highway_ramp": 25,
        "power_line": 2, "rail": 3, "water_pipe": 1, "subway_tunnel": 5
    }
    unit_cost = costs.get(infra_type, 10)
    underground = infra_type in ["water_pipe", "subway_tunnel"]

    tiles = game.get("map", {}).get("tiles", [])
    water_level = game.get("map", {}).get("water_level", 0.0)

    placed_points = set()

    for seg in segments:
        f = seg.get("from", {})
        t = seg.get("to", {})
        fx, fy = f.get("x"), f.get("y")
        tx, ty = t.get("x"), t.get("y")
        
        if fx is None or fy is None or tx is None or ty is None:
            continue

        # Bresenham-en lerro algoritmoa
        dx = abs(tx - fx)
        dy = abs(ty - fy)
        sx = 1 if fx < tx else -1
        sy = 1 if fy < ty else -1
        err = dx - dy

        x, y = fx, fy
        while True:
            placed_points.add((x, y))
            if x == tx and y == ty:
                break
            e2 = 2 * err
            if e2 > -dy:
                err -= dy
                x += sx
            if e2 < dx:
                err += dx
                y += sy

    valid_points = []
    total_cost = 0
    
    for px, py in placed_points:
        if py < 0 or py >= len(tiles) or px < 0 or px >= len(tiles[py]):
            continue
        
        tile = tiles[py][px]
        if infra_type in tile.get("infrastructure", []):
            continue  # Dagoeneko jarrita badago

        is_water = tile.get("elevation", 0) < water_level

        # Ezin da uraren gainean jarri (power_line, bridges for road/rail/highway ezik), underground bada ondo
        if not underground and is_water and infra_type not in ["power_line", "road", "rail", "highway"]:
           continue 

        point_cost = unit_cost
        if is_water:
            point_cost *= 3 # Ur azpian garestiagoa (3x)

        valid_points.append((px, py))
        total_cost += point_cost
    
    if len(valid_points) == 0:
        return jsonify({
            "success": True, 
            "message": "No new infrastructure placed", 
            "cost": 0, 
            "segments_placed": 0,
            "game_state": _public_game_state(game)
        }), 200

    if game["player_city"]["treasury"] < total_cost:
        return jsonify({"error": "Ez dago nahikoa diru"}), 400

    game["player_city"]["treasury"] -= total_cost

    infra_list_key = infra_type + "s"
    if infra_type == "power_line":
        infra_list_key = "power_lines"
    elif infra_type == "water_pipe":
        infra_list_key = "water_pipes"
    elif infra_type == "subway_tunnel":
        infra_list_key = "subway"

    if "infrastructure" not in game["player_city"]:
        game["player_city"]["infrastructure"] = {}
    if infra_list_key not in game["player_city"]["infrastructure"]:
        game["player_city"]["infrastructure"][infra_list_key] = []

    for px, py in valid_points:
        tiles[py][px].setdefault("infrastructure", []).append(infra_type)
        game["player_city"]["infrastructure"][infra_list_key].append({
            "id": str(uuid.uuid4()),
            "type": infra_type,
            "position": {"x": px, "y": py}
        })

    save_game_for_user(game_id, g.user_id, game)

    return jsonify({
        "success": True, 
        "message": "Infrastructure built", 
        "cost": total_cost, 
        "segments_placed": len(valid_points),
        "game_state": _public_game_state(game)
    }), 200


BUILDING_PROPS = {
    "coal_power": {"cost": 4000, "w": 4, "h": 4},
    "oil_power": {"cost": 6500, "w": 4, "h": 4},
    "hydro_power": {"cost": 400, "w": 1, "h": 1},
    "gas_power": {"cost": 2000, "w": 4, "h": 4},
    "nuclear_power": {"cost": 15000, "w": 4, "h": 4},
    "wind_power": {"cost": 100, "w": 1, "h": 1},
    "solar_power": {"cost": 1300, "w": 4, "h": 4},
    "microwave_power": {"cost": 28000, "w": 4, "h": 4},
    "fusion_power": {"cost": 40000, "w": 4, "h": 4},
    
    "police_station": {"cost": 500, "w": 3, "h": 3},
    "fire_station": {"cost": 500, "w": 3, "h": 3},
    "hospital": {"cost": 500, "w": 3, "h": 3},
    "prison": {"cost": 3000, "w": 4, "h": 4},
    
    "school": {"cost": 250, "w": 3, "h": 3},
    "college": {"cost": 1000, "w": 4, "h": 4},
    "library": {"cost": 500, "w": 3, "h": 3},
    "museum": {"cost": 1000, "w": 4, "h": 4},
    
    "bus_depot": {"cost": 250, "w": 3, "h": 3},
    "rail_station": {"cost": 500, "w": 3, "h": 3},
    "subway_station": {"cost": 500, "w": 3, "h": 3},
    "airport": {"cost": 10000, "w": 6, "h": 6},
    "seaport": {"cost": 5000, "w": 4, "h": 4},
    
    "water_pump": {"cost": 100, "w": 1, "h": 1},
    "water_treatment": {"cost": 500, "w": 3, "h": 3}
}

@city_actions_bp.post("/games/<game_id>/build")
@require_auth
def build(game_id: str):
    # Comprueba que la partida existe y pertenece al usuario autenticado.
    game = get_game_for_user(game_id, g.user_id)
    if not game:
        return jsonify({"error": "game not found"}), 404

    payload = request.get_json(force=True)

    # Valida que el tipo de edificio esté presente.
    building_type = payload.get("building_type")
    if not building_type:
        return jsonify({"error": "building_type is required"}), 400

    position = payload.get("position", {})
    x = position.get("x")
    y = position.get("y")
    if x is None or y is None:
        return jsonify({"error": "position object with x and y is required"}), 400
        
    tiles = game.get("map", {}).get("tiles", [])
    water_level = game.get("map", {}).get("water_level", 0.0)
    
    props = BUILDING_PROPS.get(building_type, {"cost": 100, "w": 1, "h": 1})
    cost = props["cost"]
    w = props["w"]
    h = props["h"]
    
    # Check treasury
    if game["player_city"]["treasury"] < cost:
        return jsonify({"error": "Ez dago nahikoa diru"}), 400
        
    # Check boundaries and overlaps
    if y < 0 or y + h > len(tiles) or x < 0 or x + w > len(tiles[0]):
        return jsonify({"error": "Posizioa mapatik kanpo dago edo eremutik irteten da"}), 400
        
    for ty in range(y, y + h):
        for tx in range(x, x + w):
            target_tile = tiles[ty][tx]
            if target_tile.get("building") is not None or target_tile.get("zone") is not None:
                return jsonify({"error": "Kokapena okupatuta dago"}), 400
            # AVOID OVERRIDING WATER PUMPS ON WATER/NEAR WATER
            if target_tile.get("elevation", 0) < water_level and building_type not in ["hydro_power", "seaport", "water_pump"]:
                return jsonify({"error": "Ezin da ur gainean eraiki"}), 400
                
    curr_date = game.get("current_date", {"year": 1900, "month": 1})
    new_building = {
        "id": str(uuid.uuid4()),
        "type": building_type,
        "position": {"x": x, "y": y},
        "size": {"w": w, "h": h},
        "built_year": curr_date.get("year", 1900),
        "built_month": curr_date.get("month", 1),
        "age_months": 0,
        "powered": False,
        "funding_pct": 100,
        "active": True
    }
    
    # Apply changes
    game["player_city"]["treasury"] -= cost
    if "buildings" not in game["player_city"]:
        game["player_city"]["buildings"] = []
    
    game["player_city"]["buildings"].append(new_building)
    
    for ty in range(y, y + h):
        for tx in range(x, x + w):
            tiles[ty][tx]["building"] = new_building
            
    save_game_for_user(game_id, g.user_id, game)

    return jsonify({"success": True, "message": "Building constructed", "cost": cost, "game_state": _public_game_state(game)}), 200


@city_actions_bp.post("/games/<game_id>/demolish")
@require_auth
def demolish(game_id: str):
    # Comprueba que la partida existe y pertenece al usuario autenticado.
    game = get_game_for_user(game_id, g.user_id)
    if not game:
        return jsonify({"error": "game not found"}), 404

    payload = request.get_json(force=True)
    # Acepta tanto { x, y } como { position: { x, y } }.
    pos = payload.get("position", payload)
    if "x" not in pos or "y" not in pos:
        return jsonify({"error": "x and y are required (or position object)"}), 400

    x, y = pos["x"], pos["y"]
    tiles = game.get("map", {}).get("tiles", [])
    
    if y < 0 or y >= len(tiles) or x < 0 or x >= len(tiles[y]):
        return jsonify({"error": "Posizioa mapatik kanpo dago"}), 400
        
    target_tile = tiles[y][x]
    demolished = False
    
    # 1. Check if there's a building
    building = target_tile.get("building")
    if building:
        b_id = building.get("id")
        # Remove from player_city.buildings
        if "buildings" in game["player_city"]:
            game["player_city"]["buildings"] = [b for b in game["player_city"]["buildings"] if b.get("id") != b_id]
        
        # Clear from all tiles it occupied
        bw, bh = building.get("size", {}).get("w", 1), building.get("size", {}).get("h", 1)
        bx, by = building.get("position", {}).get("x", x), building.get("position", {}).get("y", y)
        
        for ty in range(by, min(by + bh, len(tiles))):
            for tx in range(bx, min(bx + bw, len(tiles[0]))):
                if tiles[ty][tx].get("building") and tiles[ty][tx]["building"].get("id") == b_id:
                    tiles[ty][tx].pop("building", None)
        demolished = True
        
    # 2. Check if there's a zone
    zone = target_tile.get("zone")
    if zone and not demolished:
        z_id = zone.get("id")
        if "zones" in game["player_city"]:
            game["player_city"]["zones"] = [z for z in game["player_city"]["zones"] if z.get("id") != z_id]
        
        zw, zh = zone.get("size", {}).get("w", 1), zone.get("size", {}).get("h", 1)
        zx, zy = zone.get("position", {}).get("x", x), zone.get("position", {}).get("y", y)
        
        for ty in range(zy, min(zy + zh, len(tiles))):
            for tx in range(zx, min(zx + zw, len(tiles[0]))):
                if tiles[ty][tx].get("zone") and tiles[ty][tx]["zone"].get("id") == z_id:
                    tiles[ty][tx].pop("zone", None)
        demolished = True
        
    # 3. Check if there's infrastructure
    infra = target_tile.get("infrastructure")
    if infra and not demolished:
        # Just take the first or topmost infra? Or clear all? Let's clear all on this tile for simplicity
        target_tile.pop("infrastructure", None)
        
        # We also need to remove them from player_city.infrastructure lists
        # Finding elements by exact position match
        if "infrastructure" in game["player_city"]:
            for key in game["player_city"]["infrastructure"]:
                game["player_city"]["infrastructure"][key] = [
                    item for item in game["player_city"]["infrastructure"][key] 
                    if not (item.get("position", {}).get("x") == x and item.get("position", {}).get("y") == y)
                ]
                
        demolished = True

    if not demolished:
        return jsonify({"success": False, "message": "Nothing to demolish"}), 200

    save_game_for_user(game_id, g.user_id, game)

    return jsonify({"success": True, "message": "Tile demolished", "game_state": _public_game_state(game)}), 200
