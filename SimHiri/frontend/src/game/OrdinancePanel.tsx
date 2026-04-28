import React from 'react';
import { useGameStore } from '../store/gameStore';
import { formatMoney } from '../utils/isometric';

// Ordenantza zerrenda (SPECS §1.7 — oinarrizko 12)
const ALL_ORDINANCES = [
  { id: 'sales_tax',          name: 'Salmenta Zerga',         cost: -200, desc: 'C eskaria -%5' },
  { id: 'income_tax',         name: 'Errenta Zerga',          cost: -200, desc: 'R eskaria -%5' },
  { id: 'legalized_gambling', name: 'Jokoa Legalizatua',      cost: -150, desc: 'Krimena +%10' },
  { id: 'parking_fines',      name: 'Aparkatzeko Isuna',      cost: -50,  desc: '—' },
  { id: 'free_clinics',       name: 'Klinika Doakoak',        cost: 50,   desc: 'Osasuna +%5' },
  { id: 'junior_sports',      name: 'Gazte Kirolak',          cost: 50,   desc: 'Krimena -%5' },
  { id: 'pro_reading',        name: 'Irakurketa Sustatzea',   cost: 50,   desc: 'Hezkuntza +%5' },
  { id: 'anti_drug',          name: 'Drogen Aurkako Kanpaina',cost: 50,   desc: 'Krimena -%5' },
  { id: 'pollution_controls', name: 'Kutsadura Kontrolak',    cost: 50,   desc: 'Kutsadura -%15' },
  { id: 'tourist_promotion',  name: 'Turismo Sustatzea',      cost: 100,  desc: 'C eskaria +%10' },
  { id: 'nuclear_free',       name: 'Gune Nuklearik Gabea',   cost: 0,    desc: 'Nuklear debekatuta' },
  { id: 'neighborhood_watch', name: 'Auzo Zaintza',           cost: 25,   desc: 'Krimena -%3' },
];

export default function OrdinancePanel() {
  const { gameState, toggleOrdinance } = useGameStore();
  if (!gameState) return null;

  const active = new Set(gameState.player_city.ordinances);
  const totalCost = ALL_ORDINANCES.filter(o => active.has(o.id)).reduce((s, o) => s + o.cost, 0);

  return (
    <div style={{ padding: '10px' }}>
      {/* Laburpena */}
      <div style={{ background: 'var(--color-bg-card)', borderRadius: 'var(--radius)',
        padding: '10px', marginBottom: '12px' }}>
        <div className="flex justify-between text-sm">
          <span>Urteko inpaktua</span>
          <span className={`mono ${totalCost <= 0 ? 'text-success' : 'text-danger'}`}>
            {totalCost <= 0 ? '+' : ''}{formatMoney(-totalCost)}/urte
          </span>
        </div>
        <div className="text-xs text-muted" style={{ marginTop: '4px' }}>
          {active.size} ordenantza aktibo
        </div>
      </div>

      {ALL_ORDINANCES.map(ord => {
        const isActive = active.has(ord.id);
        return (
          <div key={ord.id} style={{
            background: isActive ? 'rgba(33,150,243,0.1)' : 'var(--color-bg-card)',
            border: `1px solid ${isActive ? 'var(--color-info)' : 'var(--color-border)'}`,
            borderRadius: 'var(--radius)', padding: '10px', marginBottom: '6px',
          }}>
            <div className="flex justify-between items-center">
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: '13px', fontWeight: 600 }}>{ord.name}</div>
                <div className="text-xs text-muted">{ord.desc}</div>
              </div>
              <div style={{ textAlign: 'right', marginLeft: '8px' }}>
                <div className={`text-xs mono ${ord.cost < 0 ? 'text-success' : 'text-danger'}`}>
                  {ord.cost < 0 ? `+${formatMoney(-ord.cost)}` : formatMoney(-ord.cost)}/urte
                </div>
                <button
                  onClick={() => toggleOrdinance(ord.id, isActive ? 'repeal' : 'enact')}
                  style={{
                    marginTop: '4px', padding: '3px 10px', fontSize: '11px', fontWeight: 600,
                    borderRadius: 'var(--radius)',
                    background: isActive ? 'rgba(244,67,54,0.2)' : 'rgba(76,175,80,0.2)',
                    color: isActive ? 'var(--color-danger)' : 'var(--color-success)',
                    border: `1px solid ${isActive ? 'var(--color-danger)' : 'var(--color-success)'}`,
                  }}>
                  {isActive ? 'Indargabetu' : 'Ezarri'}
                </button>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
