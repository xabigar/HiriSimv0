import React, { useRef, useEffect, useCallback, useState } from 'react';
import { useGameStore } from '../store/gameStore';
import { toScreen, fromScreen, TILE_W, TILE_H } from '../utils/isometric';
import type { Position, ZoneType, InfraType, BuildingType } from '../types/game';

export default function UndergroundView() {
  const canvasRef    = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const { 
    gameState, 
    setViewMode,
    selectedTool,
    placeZone,
    placeInfrastructure,
    buildStructure,
    demolish,
    setSelectedTool
  } = useGameStore();
  const [offset, setOffset] = useState({ x: 400, y: 100 });
  const [infraStart, setInfraStart] = useState<Position | null>(null);
  const [painting, setPainting] = useState(false);
  const [zoom, setZoom]     = useState(1);
  const [drag, setDrag]     = useState<{ x: number; y: number; ox: number; oy: number } | null>(null);
  const [hovTile, setHovTile] = useState<Position | null>(null);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || !gameState) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const { map, player_city } = gameState;
    const { width, height }    = map.size;
    const infra = player_city.infrastructure;

    for (let ty = 0; ty < height; ty++) {
      for (let tx = 0; tx < width; tx++) {
        const { sx, sy } = toScreen(tx, ty, offset.x, offset.y, zoom);
        ctx.beginPath();
        ctx.moveTo(sx, sy - TILE_H/2 * zoom);
        ctx.lineTo(sx + TILE_W/2 * zoom, sy);
        ctx.lineTo(sx, sy + TILE_H/2 * zoom);
        ctx.lineTo(sx - TILE_W/2 * zoom, sy);
        ctx.closePath();
        ctx.fillStyle = '#0a1520';
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.06)';
        ctx.lineWidth = 0.5;
        ctx.stroke();

        const tile = map.tiles[ty][tx];

        // Draw water pipe
        if (tile?.infrastructure?.includes('water_pipe')) {
          ctx.strokeStyle = '#00bcd4';
          ctx.lineWidth = 3 * zoom;
          ctx.beginPath();
          ctx.moveTo(sx - Math.max(2, (TILE_W/4) * zoom), sy);
          ctx.lineTo(sx + Math.max(2, (TILE_W/4) * zoom), sy);
          ctx.stroke();
        }

        // Draw subway tunnel
        if (tile?.infrastructure?.includes('subway_tunnel')) {
          ctx.strokeStyle = '#546e7a';
          ctx.lineWidth = 5 * zoom;
          ctx.beginPath();
          ctx.moveTo(sx, sy - Math.max(2, (TILE_H/4) * zoom));
          ctx.lineTo(sx, sy + Math.max(2, (TILE_H/4) * zoom));
          ctx.stroke();
        }
      }
    }

    // Ur ponpak
    gameState.player_city.buildings
      .filter(b => b.type === 'water_pump')
      .forEach(b => {
        const { sx, sy } = toScreen(b.position.x, b.position.y, offset.x, offset.y, zoom);
        ctx.font = `${18 * zoom}px sans-serif`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('💧', sx, sy);
      });

    // Hovered lauki
    if (hovTile) {
      const { sx, sy } = toScreen(hovTile.x, hovTile.y, offset.x, offset.y, zoom);
      ctx.beginPath();
      ctx.moveTo(sx, sy - TILE_H/2 * zoom); ctx.lineTo(sx + TILE_W/2 * zoom, sy);
      ctx.lineTo(sx, sy + TILE_H/2 * zoom); ctx.lineTo(sx - TILE_W/2 * zoom, sy);
      ctx.closePath();
      ctx.fillStyle = 'rgba(0,188,212,0.2)'; ctx.fill();
      ctx.strokeStyle = '#00bcd4'; ctx.lineWidth = 1.5; ctx.stroke();
    }
  }, [gameState, offset, zoom, hovTile]);

  useEffect(() => { draw(); }, [draw]);

  useEffect(() => {
    const resize = () => {
      const canvas = canvasRef.current;
      const container = containerRef.current;
      if (!canvas || !container) return;
      canvas.width = container.clientWidth;
      canvas.height = container.clientHeight;
      draw();
    };
    resize();
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, [draw]);

  function getTile(e: React.MouseEvent): Position | null {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const { tx, ty } = fromScreen(e.clientX - rect.left, e.clientY - rect.top, offset.x, offset.y, zoom);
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
    } else if (infraTypes.includes(selectedTool as InfraType)) {
      if (!infraStart) { setInfraStart(pos); return; }
      await placeInfrastructure(selectedTool as InfraType, [{ from: infraStart, to: pos }]);
      setInfraStart(null);
    } else if (selectedTool === 'demolish') {
      await demolish(pos);
    } else if (selectedTool !== 'manual_disaster') {
      await buildStructure(selectedTool as BuildingType, pos);
    }
  }

  function handleMouseDown(e: React.MouseEvent) {
    if (e.button === 2) {
      setDrag({ x: e.clientX, y: e.clientY, ox: offset.x, oy: offset.y });
      return;
    }
    const pos = getTile(e);
    if (!pos) return;
    if (selectedTool) { applyTool(pos); setPainting(true); }
  }

  function handleMouseMove(e: React.MouseEvent) {
    if (drag) {
      setOffset({ x: drag.ox + (e.clientX - drag.x), y: drag.oy + (e.clientY - drag.y) });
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
    if (e.button === 2) { setDrag(null); return; }
    setPainting(false);
  }

  return (
    <div ref={containerRef} style={{ width: '100%', height: '100%', position: 'relative', cursor: selectedTool ? 'crosshair' : 'grab' }}
      onContextMenu={e => e.preventDefault()}>

      {/* Toggle botoia */}
      <button onClick={() => setViewMode('surface')} style={{
        position: 'absolute', top: '12px', right: '12px', zIndex: 10,
        background: 'rgba(0,0,0,0.8)', border: '1px solid var(--color-border)',
        color: '#fff', padding: '6px 14px', borderRadius: 'var(--radius)', fontSize: '12px',
      }}>
        ↑ Gainazalera itzuli
      </button>

      {/* Legenda */}
      <div style={{
        position: 'absolute', bottom: '12px', left: '12px',
        background: 'rgba(0,0,0,0.8)', border: '1px solid var(--color-border)',
        borderRadius: 'var(--radius)', padding: '10px', fontSize: '11px',
      }}>
        <div style={{ fontWeight: 600, marginBottom: '6px', color: 'var(--color-text-muted)' }}>LURPEKO GERUZA</div>
        <div style={{ color: '#00bcd4' }}>━━ Ur-hodiak</div>
        <div style={{ color: '#546e7a' }}>━━ Metro tunelak</div>
        <div style={{ color: '#2196f3' }}>💧 Ur-ponpak</div>
      </div>

      <canvas ref={canvasRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={() => { setDrag(null); setHovTile(null); setPainting(false); setInfraStart(null); }}
        onWheel={e => { e.preventDefault(); setZoom(z => Math.min(3, Math.max(0.3, z - e.deltaY * 0.001))); }}
        style={{ display: 'block', width: '100%', height: '100%' }} />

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
