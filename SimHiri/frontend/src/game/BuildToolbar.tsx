import React, { useState } from 'react';
import { useGameStore } from '../store/gameStore';
import type { BuildingType } from '../types/game';

interface BuildBtn { type: BuildingType; label: string; icon: string; cost: number; size: string; desc: string; year?: number; }

const CATEGORIES = [
  {
    name: '⚡ Zentral Elektrikoak',
    items: [
      { type: 'coal_power',      label: 'Ikatz Zentrala',    icon: '🏭', cost: 4000,  size: '4×4', desc: '200MW, kutsadura ↑', year: 1900 },
      { type: 'oil_power',       label: 'Petrolio Zentrala', icon: '🏭', cost: 6500,  size: '4×4', desc: '220MW', year: 1900 },
      { type: 'hydro_power',     label: 'Hidro Zentrala',    icon: '💧', cost: 400,   size: '1×1', desc: '20MW, iraunkorra', year: 1900 },
      { type: 'gas_power',       label: 'Gas Zentrala',      icon: '⚡', cost: 2000,  size: '4×4', desc: '50MW', year: 1950 },
      { type: 'nuclear_power',   label: 'Nuklear Zentrala',  icon: '☢️', cost: 15000, size: '4×4', desc: '500MW, arriskutsua', year: 1955 },
      { type: 'wind_power',      label: 'Haize-Errota',      icon: '🌬️', cost: 100,   size: '1×1', desc: '4MW, iraunkorra', year: 1980 },
      { type: 'solar_power',     label: 'Eguzki Zentrala',   icon: '☀️', cost: 1300,  size: '4×4', desc: '50MW', year: 1990 },
      { type: 'microwave_power', label: 'Mikrouhin Zentrala',icon: '📡', cost: 28000, size: '4×4', desc: '1.600MW', year: 2020 },
      { type: 'fusion_power',    label: 'Fusio Zentrala',    icon: '✨', cost: 40000, size: '4×4', desc: '2.500MW', year: 2050 },
    ] as BuildBtn[],
  },
  {
    name: '🏛 Hiri Zerbitzuak',
    items: [
      { type: 'police_station', label: 'Komisaldegi',   icon: '🚔', cost: 500,  size: '3×3', desc: 'Krimena ↓ (18 lauki)' },
      { type: 'fire_station',   label: 'Su Parkea',     icon: '🚒', cost: 500,  size: '3×3', desc: 'Sute arriskua ↓' },
      { type: 'hospital',       label: 'Ospitalea',     icon: '🏥', cost: 500,  size: '3×3', desc: 'HQ ↑ (hiri osoa)' },
      { type: 'prison',         label: 'Espetxea',      icon: '⛓️', cost: 3000, size: '4×4', desc: 'Krimena ↓↓' },
    ] as BuildBtn[],
  },
  {
    name: '📚 Hezkuntza',
    items: [
      { type: 'school',   label: 'Eskola',       icon: '🏫', cost: 250,  size: '3×3', desc: 'EQ +5' },
      { type: 'college',  label: 'Unibertsitatea',icon: '🎓', cost: 1000, size: '4×4', desc: 'EQ +10' },
      { type: 'library',  label: 'Liburutegia',  icon: '📚', cost: 500,  size: '3×3', desc: 'EQ +3' },
      { type: 'museum',   label: 'Museoa',        icon: '🏛️', cost: 1000, size: '4×4', desc: 'EQ +4' },
    ] as BuildBtn[],
  },
  {
    name: '🚌 Garraioa',
    items: [
      { type: 'bus_depot',      label: 'Autobus Geltokia', icon: '🚌', cost: 250,   size: '3×3', desc: 'Trafiko ↓' },
      { type: 'rail_station',   label: 'Tren Geltokia',    icon: '🚂', cost: 500,   size: '3×3', desc: 'Trafiko ↓, R eskaria ↑' },
      { type: 'subway_station', label: 'Metro Geltokia',   icon: '🚇', cost: 500,   size: '3×3', desc: 'Trafiko ↓↓' },
      { type: 'airport',        label: 'Aireportua',       icon: '✈️', cost: 10000, size: '6×6', desc: 'C eskaria ↑↑' },
      { type: 'seaport',        label: 'Itsas Portua',     icon: '⚓', cost: 5000,  size: '4×4', desc: 'I eskaria ↑' },
    ] as BuildBtn[],
  },
  {
    name: '💧 Ur Sistema',
    items: [
      { type: 'water_pump',      label: 'Ur-Ponpa',             icon: '💧', cost: 100, size: '1×1', desc: 'Ura ponpatzen du' },
      { type: 'water_treatment', label: 'Ur Arazketa Plantea', icon: '🚰', cost: 500, size: '3×3', desc: 'Ur kutsadura ↓' },
    ] as BuildBtn[],
  },
];

export default function BuildToolbar() {
  const { selectedTool, setSelectedTool, gameState } = useGameStore();
  const [openCat, setOpenCat] = useState<string | null>('⚡ Zentral Elektrikoak');

  const currentYear = gameState?.current_date.year ?? 1900;

  return (
    <div style={{ padding: '8px' }}>
      {CATEGORIES.map(cat => (
        <div key={cat.name} style={{ marginBottom: '4px' }}>
          <button onClick={() => setOpenCat(openCat === cat.name ? null : cat.name)} style={{
            width: '100%', padding: '8px 10px', textAlign: 'left', fontSize: '12px', fontWeight: 600,
            background: 'var(--color-bg-card)', borderRadius: 'var(--radius)',
            color: 'var(--color-text-muted)', border: '1px solid var(--color-border)',
          }}>
            {openCat === cat.name ? '▾' : '▸'} {cat.name}
          </button>

          {openCat === cat.name && (
            <div style={{ marginTop: '4px' }}>
              {cat.items.map(b => {
                const locked = b.year != null && currentYear < b.year;
                const active = selectedTool === b.type;
                return (
                  <button key={b.type} disabled={locked}
                    onClick={() => setSelectedTool(active ? null : b.type)}
                    style={{
                      width: '100%', marginBottom: '4px', padding: '8px 10px',
                      display: 'flex', alignItems: 'center', gap: '8px',
                      background: active ? 'rgba(33,150,243,0.2)' : 'transparent',
                      border: `1px solid ${active ? 'var(--color-info)' : 'transparent'}`,
                      borderRadius: 'var(--radius)', color: locked ? 'var(--color-text-muted)' : 'var(--color-text)',
                      textAlign: 'left', opacity: locked ? 0.5 : 1,
                    }}>
                    <span style={{ fontSize: '18px' }}>{b.icon}</span>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: '12px', fontWeight: 600 }}>{b.label}</div>
                      <div className="text-xs text-muted">{b.size} · §{b.cost.toLocaleString()}</div>
                      <div className="text-xs" style={{ color: 'var(--color-text-muted)' }}>{b.desc}</div>
                    </div>
                    {locked && <span className="text-xs text-muted">{b.year}</span>}
                    {active && <span style={{ color: 'var(--color-info)' }}>✓</span>}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      ))}

      {selectedTool && (
        <button className="btn-ghost w-full" style={{ marginTop: '8px' }}
          onClick={() => setSelectedTool(null)}>✕ Garbitu</button>
      )}
    </div>
  );
}
