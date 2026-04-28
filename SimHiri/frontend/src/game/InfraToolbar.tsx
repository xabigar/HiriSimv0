import React from 'react';
import { useGameStore } from '../store/gameStore';
import type { InfraType } from '../types/game';

interface InfraBtn { type: InfraType; label: string; icon: string; cost: number; layer: 'gainazala' | 'lurpekoa'; desc: string; }

const INFRA_ITEMS: InfraBtn[] = [
  { type: 'road',          label: 'Errepidea',        icon: '🛣️', cost: 10, layer: 'gainazala', desc: 'Oinarrizko garraioa' },
  { type: 'highway',       label: 'Autobidea',        icon: '🛤️', cost: 25, layer: 'gainazala', desc: 'Ahalmen handiko garraioa' },
  { type: 'highway_ramp',  label: 'Autobide sarrera', icon: '↗️', cost: 25, layer: 'gainazala', desc: 'Autobidea errepiderekin lotu' },
  { type: 'power_line',    label: 'Energia Linea',    icon: '⚡', cost: 2,  layer: 'gainazala', desc: 'Elektrizitate transmisioa' },
  { type: 'rail',          label: 'Trenbidea',        icon: '🚂', cost: 3,  layer: 'gainazala', desc: 'Trenbide konexioa' },
  { type: 'water_pipe',    label: 'Ur-Hodia',         icon: '💧', cost: 1,  layer: 'lurpekoa',  desc: 'Ur banatzea (lurpekoa)' },
  { type: 'subway_tunnel', label: 'Metro Tunela',     icon: '🚇', cost: 5,  layer: 'lurpekoa',  desc: 'Metro konexioa (lurpekoa)' },
];

export default function InfraToolbar() {
  const { selectedTool, setSelectedTool, setViewMode, viewMode } = useGameStore();

  function handleSelect(item: InfraBtn) {
    const isActive = selectedTool === item.type;
    setSelectedTool(isActive ? null : item.type);
    if (!isActive && item.layer === 'lurpekoa') setViewMode('underground');
    else if (!isActive && item.layer === 'gainazala') setViewMode('surface');
  }

  const surface = INFRA_ITEMS.filter(i => i.layer === 'gainazala');
  const under   = INFRA_ITEMS.filter(i => i.layer === 'lurpekoa');

  return (
    <div style={{ padding: '10px' }}>
      <p className="text-xs text-muted" style={{ marginBottom: '10px', lineHeight: 1.4 }}>
        Mota hautatu, hasiera klikatu, amaiera klikatu.
      </p>

      {/* Gainazaleko azpiegiturak */}
      <div className="panel-header" style={{ marginBottom: '6px', fontSize: '11px' }}>GAINAZALA</div>
      {surface.map(item => {
        const active = selectedTool === item.type;
        return (
          <button key={item.type} onClick={() => handleSelect(item)} style={{
            width: '100%', marginBottom: '5px', padding: '8px 10px',
            display: 'flex', alignItems: 'center', gap: '8px',
            background: active ? 'rgba(33,150,243,0.2)' : 'var(--color-bg-card)',
            border: `1px solid ${active ? 'var(--color-info)' : 'var(--color-border)'}`,
            borderRadius: 'var(--radius)', color: 'var(--color-text)', textAlign: 'left',
          }}>
            <span style={{ fontSize: '18px' }}>{item.icon}</span>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: '12px', fontWeight: 600 }}>{item.label}</div>
              <div className="text-xs text-muted">§{item.cost}/lauki · {item.desc}</div>
            </div>
            {active && <span style={{ color: 'var(--color-info)' }}>✓</span>}
          </button>
        );
      })}

      {/* Lurpeko azpiegiturak */}
      <div className="panel-header" style={{ marginTop: '12px', marginBottom: '6px', fontSize: '11px' }}>
        LURPEKOA
        <button onClick={() => setViewMode(viewMode === 'underground' ? 'surface' : 'underground')}
          style={{ float: 'right', background: 'none', color: 'var(--color-info)', fontSize: '10px', padding: '0' }}>
          {viewMode === 'underground' ? '↑ Gainazal' : '↓ Lurpea'}
        </button>
      </div>
      {under.map(item => {
        const active = selectedTool === item.type;
        return (
          <button key={item.type} onClick={() => handleSelect(item)} style={{
            width: '100%', marginBottom: '5px', padding: '8px 10px',
            display: 'flex', alignItems: 'center', gap: '8px',
            background: active ? 'rgba(0,188,212,0.2)' : 'var(--color-bg-card)',
            border: `1px solid ${active ? '#00bcd4' : 'var(--color-border)'}`,
            borderRadius: 'var(--radius)', color: 'var(--color-text)', textAlign: 'left',
          }}>
            <span style={{ fontSize: '18px' }}>{item.icon}</span>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: '12px', fontWeight: 600 }}>{item.label}</div>
              <div className="text-xs text-muted">§{item.cost}/lauki · {item.desc}</div>
            </div>
            {active && <span style={{ color: '#00bcd4' }}>✓</span>}
          </button>
        );
      })}

      {selectedTool && (
        <button className="btn-ghost w-full" style={{ marginTop: '8px' }}
          onClick={() => setSelectedTool(null)}>✕ Garbitu</button>
      )}
    </div>
  );
}
