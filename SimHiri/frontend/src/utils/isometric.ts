/**
 * utils/isometric.ts — Isometrikoko errendaketa kalkuluak
 * Tile tamaina: 64x32 px (2:1 ratio)
 */

export const TILE_W = 64;
export const TILE_H = 32;

/** Lauki koordinatuak → pantaila koordinatuak (isometrikoa) */
export function toScreen(tx: number, ty: number, offsetX = 0, offsetY = 0, zoom = 1) {
  const sx = (tx - ty) * (TILE_W / 2) * zoom + offsetX;
  const sy = (tx + ty) * (TILE_H / 2) * zoom + offsetY;
  return { sx, sy };
}

/** Pantaila koordinatuak → lauki koordinatuak */
export function fromScreen(sx: number, sy: number, offsetX = 0, offsetY = 0, zoom = 1) {
  const rx = (sx - offsetX) / zoom;
  const ry = (sy - offsetY) / zoom;
  const tx = Math.floor((rx / (TILE_W / 2) + ry / (TILE_H / 2)) / 2);
  const ty = Math.floor((ry / (TILE_H / 2) - rx / (TILE_W / 2)) / 2);
  return { tx, ty };
}

/** Zona motaren kolorea lortu */
export function zoneColor(type: string, devLevel: number, alpha = 1): string {
  const intensity = 0.4 + devLevel * 0.2; // 0.4 – 1.0
  const a = alpha;
  if (type.startsWith('residential')) {
    const g = Math.round(76 + (intensity - 0.4) * 200);
    return `rgba(${Math.round(30 * intensity)},${g},${Math.round(50 * intensity)},${a})`;
  }
  if (type.startsWith('commercial')) {
    const b = Math.round(100 + (intensity - 0.4) * 200);
    return `rgba(${Math.round(20 * intensity)},${Math.round(100 * intensity)},${b},${a})`;
  }
  if (type.startsWith('industrial')) {
    const r = Math.round(200 + (intensity - 0.4) * 55);
    const g = Math.round(180 + (intensity - 0.4) * 55);
    return `rgba(${r},${g},${Math.round(20 * intensity)},${a})`;
  }
  return `rgba(120,120,120,${a})`;
}

/** Overlay değeri → renk (0-255) */
export function overlayColor(value: number, max: number, type: string): string {
  const t = Math.min(value / (max || 255), 1);
  switch (type) {
    case 'crime':        return `rgba(220,30,30,${t * 0.75})`;
    case 'pollution_air': return `rgba(80,60,40,${t * 0.75})`;
    case 'pollution_water': return `rgba(100,70,20,${t * 0.75})`;
    case 'land_value':   return `rgba(30,180,30,${t * 0.75})`;
    case 'traffic':      return `rgba(220,120,20,${t * 0.75})`;
    case 'power':        return `rgba(255,200,0,${t * 0.75})`;
    case 'water':        return `rgba(20,150,220,${t * 0.75})`;
    case 'fire_coverage':   return `rgba(220,100,20,${t * 0.75})`;
    case 'police_coverage': return `rgba(60,100,220,${t * 0.75})`;
    default:             return `rgba(255,255,255,${t * 0.5})`;
  }
}

/** Hilabete zenbakia → Euskarazko izena */
export const MONTHS_EU = [
  '', 'Urtarrila', 'Otsaila', 'Martxoa', 'Apirila', 'Maiatza', 'Ekaina',
  'Uztaila', 'Abuztua', 'Iraila', 'Urria', 'Azaroa', 'Abendua',
];

export function formatDate(year: number, month: number): string {
  return `${MONTHS_EU[month] ?? month}. ${year}`;
}

export function formatMoney(n: number): string {
  const abs = Math.abs(n);
  const sign = n < 0 ? '-' : '';
  if (abs >= 1_000_000) return `${sign}§${(abs / 1_000_000).toFixed(1)}M`;
  if (abs >= 1_000)     return `${sign}§${(abs / 1_000).toFixed(1)}k`;
  return `${sign}§${abs.toFixed(0)}`;
}

export function formatPop(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(2)}M`;
  if (n >= 1_000)     return `${(n / 1_000).toFixed(1)}k`;
  return String(n);
}
