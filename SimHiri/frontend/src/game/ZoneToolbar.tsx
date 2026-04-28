import React from 'react';
import { useGameStore } from '../store/gameStore';
import type { ZoneType } from '../types/game';

interface ZoneBtn { type: ZoneType; label: string; icon: string; color: string; cost: number; }

const ZONES: ZoneBtn[] = [
  { type: 'residential_light', label: 'R Arina',   icon: '🏠', color: '#4caf50', cost: 5  },
  { type: 'residential_dense', label: 'R Trinkoa', icon: '🏢', color: '#2e7d32', cost: 10 },
  { type: 'commercial_light',  label: 'K Arina',   icon: '🏪', color: '#2196f3', cost: 5  },
  { type: 'commercial_dense',  label: 'K Trinkoa', icon: '🏙️', color: '#1565c0', cost: 10 },
  { type: 'industrial_light',  label: 'I Arina',   icon: '🏗️', color: '#ffc107', cost: 5  },
  { type: 'industrial_dense',  label: 'I Trinkoa', icon: '🏭', color: '#f57f17', cost: 10 },
];

export default function ZoneToolbar() {
  const { selectedTool, setSelectedTool } = useGameStore();

  return (
    <div style={{ padding: '10px' }}>
      <p className="text-xs text-muted" style={{ marginBottom: '10px', lineHeight: 1.4 }}>
        Zona mota hautatu eta mapan klikatu (edo arrastatu).
      </p>

      {ZONES.map(z => {
        const active = selectedTool === z.type;
        return (
          <button key={z.type} onClick={() => setSelectedTool(active ? null : z.type)}
            style={{
              width: '100%', marginBottom: '6px', padding: '10px 12px',
              display: 'flex', alignItems: 'center', gap: '10px',
              background: active ? `${z.color}33` : 'var(--color-bg-card)',
              border: `1px solid ${active ? z.color : 'var(--color-border)'}`,
              borderRadius: 'var(--radius)', color: 'var(--color-text)',
              textAlign: 'left',
            }}>
            <span style={{ fontSize: '20px' }}>{z.icon}</span>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 600, fontSize: '13px' }}>{z.label}</div>
              <div className="text-xs text-muted">§{z.cost}/lauki</div>
            </div>
            {active && <span style={{ color: z.color, fontSize: '16px' }}>✓</span>}
          </button>
        );
      })}

      {selectedTool && (
        <button className="btn-ghost w-full" style={{ marginTop: '8px' }}
          onClick={() => setSelectedTool(null)}>
          ✕ Garbitu hautaketa
        </button>
      )}

      <div style={{ marginTop: '14px', padding: '10px', background: 'var(--color-bg-card)',
        borderRadius: 'var(--radius)', fontSize: '11px', color: 'var(--color-text-muted)' }}>
        <div style={{ fontWeight: 600, marginBottom: '6px' }}>Garapen baldintzak:</div>
        <div>▸ Maila 1: ⚡ Energia + 🛣 Errepidea</div>
        <div>▸ Maila 2: + 💧 Ura + eskari ↑</div>
        <div>▸ Maila 3: + Zerbitzu estaldura (trinkoa)</div>
      </div>
    </div>
  );
}
