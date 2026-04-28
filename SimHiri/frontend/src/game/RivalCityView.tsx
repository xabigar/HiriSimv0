import React from 'react';
import { useGameStore } from '../store/gameStore';
import { formatMoney } from '../utils/isometric';

function StatBar({ value, max = 100, color }: { value: number; max?: number; color: string }) {
  const pct = Math.min((value / max) * 100, 100);
  return (
    <div style={{ flex: 1, height: '6px', background: 'var(--color-bg)', borderRadius: '3px', overflow: 'hidden' }}>
      <div style={{ width: `${pct}%`, height: '100%', background: color, transition: 'width 0.4s ease', borderRadius: '3px' }} />
    </div>
  );
}

export default function RivalCityView() {
  const { gameState } = useGameStore();
  if (!gameState) return null;

  const player = gameState.player_city;
  const rivals = gameState.rival_cities?.length ? gameState.rival_cities : [gameState.ai_city];

  const allCities = [
    { name: player.name, pop: player.population, treasury: player.treasury, score: gameState.score,
      approval: player.approval_rating, isPlayer: true },
    ...rivals.map(r => ({
      name: r.name, pop: r.population, treasury: r.treasury, score: r.score,
      approval: r.approval_rating, isPlayer: false,
    })),
  ].sort((a, b) => b.score - a.score);

  return (
    <div style={{ padding: '10px' }}>
      {allCities.map((city, idx) => (
        <div key={city.name} style={{
          background: city.isPlayer ? 'rgba(33,150,243,0.1)' : 'var(--color-bg-card)',
          border: `1px solid ${city.isPlayer ? 'var(--color-info)' : 'var(--color-border)'}`,
          borderRadius: 'var(--radius)', padding: '12px', marginBottom: '8px',
        }}>
          {/* Izenburua */}
          <div className="flex justify-between items-center" style={{ marginBottom: '8px' }}>
            <div>
              <span style={{ fontSize: '14px', fontWeight: 700 }}>
                {idx + 1}. {city.name}
              </span>
              {city.isPlayer && (
                <span style={{ marginLeft: '6px', fontSize: '10px', padding: '1px 6px',
                  background: 'var(--color-info)', color: '#000', borderRadius: '9px', fontWeight: 700 }}>
                  ZU
                </span>
              )}
            </div>
            <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--color-warning)' }}>
              ★ {city.score.toLocaleString()}
            </div>
          </div>

          {/* Estatistikak */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px', fontSize: '12px' }}>
            {/* Biztanleria */}
            <div>
              <div className="flex justify-between text-xs text-muted" style={{ marginBottom: '2px' }}>
                <span>👥 Biztanleria</span>
                <span className="mono">{city.pop.toLocaleString()}</span>
              </div>
              <StatBar value={city.pop} max={Math.max(...allCities.map(c => c.pop), 1)} color="#4caf50" />
            </div>

            {/* Altxorra */}
            <div>
              <div className="flex justify-between text-xs text-muted" style={{ marginBottom: '2px' }}>
                <span>💰 Altxorra</span>
                <span className="mono">{formatMoney(city.treasury)}</span>
              </div>
              <StatBar value={Math.max(city.treasury, 0)} max={Math.max(...allCities.map(c => c.treasury), 1)} color="#ffc107" />
            </div>

            {/* Onarpen-tasa */}
            <div>
              <div className="flex justify-between text-xs text-muted" style={{ marginBottom: '2px' }}>
                <span>👍 Onarpena</span>
                <span className="mono">{city.approval}%</span>
              </div>
              <StatBar value={city.approval} color={city.approval >= 50 ? '#4caf50' : '#ef5350'} />
            </div>
          </div>
        </div>
      ))}

      {rivals.length === 0 && (
        <p className="text-xs text-muted" style={{ textAlign: 'center', marginTop: '20px' }}>
          Ez dago lehiakide hiriek eskuragarri.
        </p>
      )}
    </div>
  );
}
