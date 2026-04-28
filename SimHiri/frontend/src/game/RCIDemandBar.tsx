import React from 'react';
import { useGameStore } from '../store/gameStore';

export default function RCIDemandBar() {
  const { gameState } = useGameStore();
  const demand = gameState?.player_city.rci_demand;

  if (!demand) return null;

  const bars = [
    { key: 'R', label: 'R', value: demand.residential, color: '#4caf50', bgColor: 'rgba(76,175,80,0.15)' },
    { key: 'C', label: 'K', value: demand.commercial,  color: '#2196f3', bgColor: 'rgba(33,150,243,0.15)' },
    { key: 'I', label: 'I', value: demand.industrial,  color: '#ffc107', bgColor: 'rgba(255,193,7,0.15)' },
  ] as const;

  const MAX = 200;

  return (
    <div style={{ display: 'flex', gap: '6px', alignItems: 'flex-end', height: '60px' }}>
      {bars.map(b => {
        const pct = Math.min(Math.abs(b.value), MAX) / MAX;
        const isPos = b.value >= 0;
        const barH  = Math.round(pct * 44);

        return (
          <div key={b.key} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px' }}>
            {/* Goruntz (positiboa) */}
            <div style={{ width: '18px', height: '44px', display: 'flex', flexDirection: 'column',
              justifyContent: 'flex-end', background: b.bgColor, borderRadius: '2px 2px 0 0', overflow: 'hidden' }}>
              {isPos && (
                <div style={{ width: '100%', height: `${barH}px`,
                  background: b.color, transition: 'height 0.4s ease', borderRadius: '2px 2px 0 0' }} />
              )}
            </div>
            {/* Behera (negatiboa) */}
            <div style={{ width: '18px', height: '44px', display: 'flex', flexDirection: 'column',
              justifyContent: 'flex-start', background: b.bgColor, borderRadius: '0 0 2px 2px', overflow: 'hidden' }}>
              {!isPos && (
                <div style={{ width: '100%', height: `${barH}px`,
                  background: '#ef5350', transition: 'height 0.4s ease', borderRadius: '0 0 2px 2px' }} />
              )}
            </div>
            <span style={{ fontSize: '10px', fontWeight: 700, color: b.color }}>{b.label}</span>
          </div>
        );
      })}
    </div>
  );
}
