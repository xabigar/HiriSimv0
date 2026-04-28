import React from 'react';
import { useGameStore } from '../store/gameStore';
import type { OverlayType } from '../types/game';

const OVERLAYS: { type: OverlayType; label: string; icon: string; color: string }[] = [
  { type: 'crime',            label: 'Krimena',          icon: '🔪', color: '#ef5350' },
  { type: 'pollution_air',    label: 'Kutsadura (airea)',icon: '💨', color: '#8d6e63' },
  { type: 'pollution_water',  label: 'Kutsadura (ura)',  icon: '🌊', color: '#795548' },
  { type: 'land_value',       label: 'Lur-balioa',       icon: '💰', color: '#66bb6a' },
  { type: 'traffic',          label: 'Trafikoa',         icon: '🚗', color: '#ffa726' },
  { type: 'power',            label: 'Energia',          icon: '⚡', color: '#ffee58' },
  { type: 'water',            label: 'Ura',              icon: '💧', color: '#29b6f6' },
  { type: 'fire_coverage',    label: 'Su Estaldura',     icon: '🚒', color: '#ff7043' },
  { type: 'police_coverage',  label: 'Polizia Estaldura',icon: '🚔', color: '#5c6bc0' },
];

export default function DataOverlaySelector() {
  const { activeOverlay, loadOverlay, setActiveOverlay } = useGameStore();

  return (
    <div style={{ padding: '10px' }}>
      <p className="text-xs text-muted" style={{ marginBottom: '10px', lineHeight: 1.4 }}>
        Gainjarri bat hautatu hiri datuak mapan bistaratzeko.
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
        {OVERLAYS.map(o => {
          const active = activeOverlay === o.type;
          return (
            <button key={o.type} onClick={() => active ? setActiveOverlay(null) : loadOverlay(o.type)}
              style={{
                padding: '10px 8px', borderRadius: 'var(--radius)', textAlign: 'center',
                background: active ? `${o.color}33` : 'var(--color-bg-card)',
                border: `1px solid ${active ? o.color : 'var(--color-border)'}`,
                color: active ? o.color : 'var(--color-text)',
              }}>
              <div style={{ fontSize: '20px', marginBottom: '4px' }}>{o.icon}</div>
              <div style={{ fontSize: '10px', fontWeight: 600, lineHeight: 1.2 }}>{o.label}</div>
            </button>
          );
        })}
      </div>

      {activeOverlay && (
        <button className="btn-ghost w-full" style={{ marginTop: '10px' }}
          onClick={() => setActiveOverlay(null)}>
          ✕ Gainjarria kendu
        </button>
      )}

      {/* Legenda */}
      {activeOverlay && (
        <div style={{ marginTop: '10px', padding: '10px', background: 'var(--color-bg-card)',
          borderRadius: 'var(--radius)', fontSize: '11px' }}>
          <div className="text-muted" style={{ marginBottom: '6px', fontWeight: 600 }}>
            {OVERLAYS.find(o => o.type === activeOverlay)?.label} — Legenda
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <div style={{ flex: 1, height: '8px', borderRadius: '4px',
              background: `linear-gradient(to right, transparent, ${OVERLAYS.find(o => o.type === activeOverlay)?.color})` }} />
          </div>
          <div className="flex justify-between text-xs text-muted" style={{ marginTop: '4px' }}>
            <span>Baxua</span><span>Altua</span>
          </div>
        </div>
      )}
    </div>
  );
}
