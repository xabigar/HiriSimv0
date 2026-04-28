import React, { useRef, useEffect, useCallback, useState } from 'react';
import { useGameStore } from '../store/gameStore';
import { toScreen, fromScreen, zoneColor, overlayColor, TILE_W, TILE_H } from '../utils/isometric';
import type { ZoneType, BuildingType, InfraType, Position } from '../types/game';

// Eraikin ikonoak
const BUILDING_ICONS: Record<string, string> = {
  coal_power: '🏭', oil_power: '🏭', gas_power: '⚡', nuclear_power: '☢️',
  hydro_power: '💧', wind_power: '🌬️', solar_power: '☀️',
  microwave_power: '📡', fusion_power: '⚡',
  police_station: '🚔', fire_station: '🚒', hospital: '🏥', prison: '⛓️',
  school: '🏫', college: '🎓', library: '📚', museum: '🏛️',
  airport: '✈️', seaport: '⚓', bus_depot: '🚌', rail_station: '🚂', subway_station: '🚇',
  water_pump: '💧', water_treatment: '🚰',
};

export default function CityMapView() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const {
    gameState,
    selectedTool,
    overlayData,
    viewMode,
    placeZone,
    buildStructure,
    demolish,
    placeInfrastructure,
    manualDisasterType,
    triggerManualDisaster,
    setSelectedTool,
    setManualDisasterType,
  } = useGameStore();

  const [offset, setOffset]       = useState({ x: 400, y: 100 });
  const [zoom, setZoom]           = useState(1);
  const [dragStart, setDragStart] = useState<{ x: number; y: number; ox: number; oy: number } | null>(null);
  const [hovTile, setHovTile]     = useState<Position | null>(null);
  const [painting, setPainting]   = useState(false);
  const [infraStart, setInfraStart] = useState<Position | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || !gameState) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const { map, player_city } = gameState;
    
    console.log('Drawing map:', map);
    console.log('Map tiles:', map?.tiles?.length);
    
    if (!map || !map.size || !map.tiles) {
      console.error('Map data is missing!', { map });
      return;
    }
    
    const { width, height }    = map.size;

    // ── Laukiak ────────────────────────────────
    for (let ty = 0; ty < height; ty++) {
      for (let tx = 0; tx < width; tx++) {
        const tile = map.tiles[ty]?.[tx];
        if (!tile) continue;
        const { sx, sy } = toScreen(tx, ty, offset.x, offset.y, zoom);

        // Lurraldearen kolorea
        let base = '#2d5a27';
        if (tile.terrain_type === 'water') base = '#1a5f7a';
        else if (tile.terrain_type === 'forest') base = '#1e4d1a';
        else if (tile.terrain_type === 'rock')   base = '#4a4a4a';
        else if (tile.terrain_type === 'sand')   base = '#c8b560';

        // Isometrikoko erronboa
        ctx.beginPath();
        ctx.moveTo(sx,                   sy - TILE_H/2 * zoom);
        ctx.lineTo(sx + TILE_W/2 * zoom, sy);
        ctx.lineTo(sx,                   sy + TILE_H/2 * zoom);
        ctx.lineTo(sx - TILE_W/2 * zoom, sy);
        ctx.closePath();
        ctx.fillStyle = base;
        ctx.fill();
        ctx.strokeStyle = 'rgba(0,0,0,0.25)';
        ctx.lineWidth = 0.5;
        ctx.stroke();

        // Zona kolorea
        if (tile.zone) {
          const zc = zoneColor(tile.zone.type, tile.zone.development_level);
          ctx.fillStyle = zc;
          ctx.fill();
          // Garapen maila adierazlea
          if (tile.zone.development_level > 0) {
            ctx.fillStyle = 'rgba(255,255,255,0.15)';
            for (let d = 0; d < tile.zone.development_level; d++) {
              const bh = (d + 1) * 6 * zoom;
              ctx.fillRect(sx - 4 * zoom, sy - bh, 8 * zoom, bh);
            }
          }
        }

        // Energia linea
        if (tile.infrastructure.includes('power_line')) {
          ctx.strokeStyle = '#ffd700';
          ctx.lineWidth = 2 * zoom;
          ctx.beginPath(); ctx.moveTo(sx - TILE_W/4 * zoom, sy); ctx.lineTo(sx + TILE_W/4 * zoom, sy);
          ctx.stroke();
        }

        // Errepidea
        if (tile.infrastructure.includes('road') || tile.infrastructure.includes('highway')) {
          ctx.fillStyle = '#666';
          ctx.beginPath();
          ctx.moveTo(sx, sy - TILE_H/2 * zoom * 0.6);
          ctx.lineTo(sx + TILE_W/2 * zoom * 0.6, sy);
          ctx.lineTo(sx, sy + TILE_H/2 * zoom * 0.6);
          ctx.lineTo(sx - TILE_W/2 * zoom * 0.6, sy);
          ctx.closePath(); ctx.fill();
        }

        // Eraikina
        const building = tile.building ?? player_city.buildings.find(
          b => b.position.x === tx && b.position.y === ty
        );
        if (building) {
          const icon = BUILDING_ICONS[building.type] ?? '🏢';
          ctx.font = `${Math.max(10, 18 * zoom)}px sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(icon, sx, sy - 4 * zoom);
        }

        // Zuhaitza
        if (tile.tree) {
          ctx.fillStyle = '#2d7a2d';
          ctx.font = `${Math.max(8, 14 * zoom)}px sans-serif`;
          ctx.textAlign = 'center';
          ctx.fillText('🌲', sx, sy);
        }

        // Overlay
        if (overlayData?.data[ty]?.[tx] !== undefined) {
          const val = overlayData.data[ty][tx];
          ctx.beginPath();
          ctx.moveTo(sx, sy - TILE_H/2 * zoom);
          ctx.lineTo(sx + TILE_W/2 * zoom, sy);
          ctx.lineTo(sx, sy + TILE_H/2 * zoom);
          ctx.lineTo(sx - TILE_W/2 * zoom, sy);
          ctx.closePath();
          ctx.fillStyle = overlayColor(val, overlayData.max_value, overlayData.overlay_type);
          ctx.fill();
        }

        // Hovered lauki
        if (hovTile && hovTile.x === tx && hovTile.y === ty) {
          ctx.beginPath();
          ctx.moveTo(sx, sy - TILE_H/2 * zoom);
          ctx.lineTo(sx + TILE_W/2 * zoom, sy);
          ctx.lineTo(sx, sy + TILE_H/2 * zoom);
          ctx.lineTo(sx - TILE_W/2 * zoom, sy);
          ctx.closePath();
          ctx.fillStyle = 'rgba(255,255,255,0.2)';
          ctx.fill();
          ctx.strokeStyle = '#fff';
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }
      }
    }
  }, [gameState, offset, zoom, hovTile, overlayData]);

  useEffect(() => { draw(); }, [draw]);

  // Canvas tamaina eguneratu
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const resize = () => {
      const width = container.clientWidth;
      const height = container.clientHeight;
      console.log('Canvas resize:', { width, height });
      if (width > 0 && height > 0) {
        canvas.width = width;
        canvas.height = height;
        draw();
      }
    };

    // Use ResizeObserver for reliable size detection
    const resizeObserver = new ResizeObserver(() => {
      resize();
    });
    resizeObserver.observe(container);

    // Initial resize
    resize();

    // Also listen to window resize as fallback
    window.addEventListener('resize', resize);

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener('resize', resize);
    };
  }, [draw]);

  function getTile(e: React.MouseEvent): Position | null {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    const { tx, ty } = fromScreen(mx, my, offset.x, offset.y, zoom);
    const { width, height } = gameState?.map.size ?? { width: 0, height: 0 };
    if (tx < 0 || ty < 0 || tx >= width || ty >= height) return null;
    return { x: tx, y: ty };
  }

  async function applyTool(pos: Position) {
    if (!selectedTool || !gameState) return;
    const zoneTypes: ZoneType[] = ['residential_light','residential_dense','commercial_light','commercial_dense','industrial_light','industrial_dense'];
    const infraTypes: InfraType[] = ['road','highway','highway_ramp','power_line','rail','water_pipe','subway_tunnel'];
    if (zoneTypes.includes(selectedTool as ZoneType)) {
      await placeZone(selectedTool as ZoneType, pos, { w: 1, h: 1 });
    } else if (selectedTool === 'manual_disaster') {
      if (!manualDisasterType) return;
      await triggerManualDisaster(manualDisasterType, pos.x, pos.y);
      setSelectedTool(null);
      setManualDisasterType(null);
    } else if (infraTypes.includes(selectedTool as InfraType)) {
      if (!infraStart) { setInfraStart(pos); return; }
      await placeInfrastructure(selectedTool as InfraType, [{ from: infraStart, to: pos }]);
      setInfraStart(null);
    } else if (selectedTool === 'demolish') {
      await demolish(pos);
    } else {
      await buildStructure(selectedTool as BuildingType, pos);
    }
  }

  function handleMouseDown(e: React.MouseEvent) {
    if (e.button === 2) {
      setDragStart({ x: e.clientX, y: e.clientY, ox: offset.x, oy: offset.y });
      return;
    }
    const pos = getTile(e);
    if (!pos) return;
    if (selectedTool) { applyTool(pos); setPainting(true); }
  }

  function handleMouseMove(e: React.MouseEvent) {
    if (dragStart) {
      setOffset({ x: dragStart.ox + (e.clientX - dragStart.x), y: dragStart.oy + (e.clientY - dragStart.y) });
      return;
    }
    const pos = getTile(e);
    setHovTile(pos);
    if (painting && pos && selectedTool) {
      const zoneTypes: ZoneType[] = ['residential_light','residential_dense','commercial_light','commercial_dense','industrial_light','industrial_dense'];
      if (zoneTypes.includes(selectedTool as ZoneType)) applyTool(pos);
    }
  }

  function handleMouseUp(e: React.MouseEvent) {
    if (e.button === 2) { setDragStart(null); return; }
    setPainting(false);
  }

  function handleWheel(e: React.WheelEvent) {
    e.preventDefault();
    setZoom(z => Math.min(3, Math.max(0.3, z - e.deltaY * 0.001)));
  }

  const tile = hovTile ? gameState?.map.tiles[hovTile.y]?.[hovTile.x] : null;

  return (
    <div ref={containerRef} style={{ width: '100%', height: '100%', position: 'relative', cursor: selectedTool ? 'crosshair' : 'grab' }}
      onContextMenu={e => e.preventDefault()}>
      <canvas ref={canvasRef}
        onMouseDown={handleMouseDown} onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp} onMouseLeave={() => { setHovTile(null); setPainting(false); setDragStart(null); }}
        onWheel={handleWheel}
        style={{ display: 'block', width: '100%', height: '100%' }} />

      {/* Lauki info tooltip */}
      {tile && hovTile && (
        <div style={{
          position: 'absolute', bottom: '12px', left: '12px',
          background: 'rgba(0,0,0,0.8)', border: '1px solid var(--color-border)',
          borderRadius: 'var(--radius)', padding: '8px 12px', fontSize: '11px',
          pointerEvents: 'none',
        }}>
          <div>📍 ({hovTile.x}, {hovTile.y}) — {tile.terrain_type}</div>
          {tile.zone && <div>🏘 Zona: {tile.zone.type} (maila {tile.zone.development_level})</div>}
          {tile.building && <div>🏢 {tile.building.type}</div>}
          <div className="flex gap-2 mt-1">
            {tile.powered  && <span style={{ color: '#ffd700' }}>⚡ Energia</span>}
            {tile.watered  && <span style={{ color: '#00bcd4' }}>💧 Ura</span>}
            {tile.road_access && <span style={{ color: '#888' }}>🛣 Errepidea</span>}
          </div>
          {tile.crime > 20       && <div style={{ color: 'var(--color-danger)' }}>🔪 Krimena: {tile.crime}</div>}
          {tile.pollution_air > 20 && <div style={{ color: '#ff9800' }}>💨 Kutsadura: {tile.pollution_air}</div>}
        </div>
      )}

      {/* Infra hasiera adierazlea */}
      {infraStart && (
        <div style={{ position: 'absolute', top: '12px', left: '50%', transform: 'translateX(-50%)',
          background: 'rgba(33,150,243,0.9)', color: '#fff', padding: '6px 14px',
          borderRadius: 'var(--radius)', fontSize: '12px', pointerEvents: 'none' }}>
          Hasiera puntua: ({infraStart.x}, {infraStart.y}) — Amaiera hautatu
        </div>
      )}
    </div>
  );
}
