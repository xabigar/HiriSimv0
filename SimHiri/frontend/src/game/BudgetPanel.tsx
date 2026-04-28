import React, { useState } from 'react';
import { useGameStore } from '../store/gameStore';
import { formatMoney } from '../utils/isometric';

function Slider({ label, value, min, max, unit, onChange }: {
  label: string; value: number; min: number; max: number; unit: string;
  onChange: (v: number) => void;
}) {
  return (
    <div style={{ marginBottom: '10px' }}>
      <div className="flex justify-between text-xs" style={{ marginBottom: '4px' }}>
        <span>{label}</span>
        <span className="mono" style={{ color: 'var(--color-info)' }}>{value}{unit}</span>
      </div>
      <input type="range" min={min} max={max} value={value}
        onChange={e => onChange(Number(e.target.value))} style={{ width: '100%' }} />
    </div>
  );
}

export default function BudgetPanel() {
  const { gameState, updateBudget, issueBond } = useGameStore();
  const [bondAmount, setBondAmount] = useState(5000);
  const [showBond, setShowBond]     = useState(false);

  if (!gameState) return null;
  const { budget } = gameState.player_city;
  const balance = budget.monthly_income - budget.monthly_expenses;

  async function handleBudgetChange(key: string, subkey: string, value: number) {
    await updateBudget({ [key]: { [subkey]: value } });
  }

  async function handleBond() {
    if (bondAmount < 100 || bondAmount > 10000) return;
    await issueBond(bondAmount);
    setShowBond(false);
  }

  return (
    <div style={{ padding: '12px' }}>
      {/* Hileko laburpena */}
      <div style={{
        background: 'var(--color-bg-card)', borderRadius: 'var(--radius)',
        padding: '12px', marginBottom: '14px',
      }}>
        <div className="text-xs text-muted" style={{ marginBottom: '6px', fontWeight: 600 }}>HILEKO LABURPENA</div>
        <div className="flex justify-between text-sm" style={{ marginBottom: '4px' }}>
          <span>📈 Diru-sarrerak</span>
          <span className="text-success mono">{formatMoney(budget.monthly_income)}</span>
        </div>
        <div className="flex justify-between text-sm" style={{ marginBottom: '8px' }}>
          <span>📉 Gastuak</span>
          <span className="text-danger mono">{formatMoney(budget.monthly_expenses)}</span>
        </div>
        <div style={{ borderTop: '1px solid var(--color-border)', paddingTop: '8px' }}
          className="flex justify-between">
          <span style={{ fontWeight: 600 }}>⚖ Balantzea</span>
          <span style={{ fontWeight: 700, color: balance >= 0 ? 'var(--color-success)' : 'var(--color-danger)' }}
            className="mono">{formatMoney(balance)}/hil</span>
        </div>
      </div>

      {/* Zerga tasak */}
      <div style={{ marginBottom: '14px' }}>
        <div className="panel-header" style={{ marginBottom: '8px', fontSize: '11px' }}>ZERGA TASAK</div>
        <Slider label="🏠 Erresidentziala" value={budget.tax_rates.residential}
          min={0} max={20} unit="%"
          onChange={v => handleBudgetChange('tax_rates', 'residential', v)} />
        <Slider label="🏪 Komertziala" value={budget.tax_rates.commercial}
          min={0} max={20} unit="%"
          onChange={v => handleBudgetChange('tax_rates', 'commercial', v)} />
        <Slider label="🏭 Industriala" value={budget.tax_rates.industrial}
          min={0} max={20} unit="%"
          onChange={v => handleBudgetChange('tax_rates', 'industrial', v)} />
      </div>

      {/* Finantzaketa */}
      <div style={{ marginBottom: '14px' }}>
        <div className="panel-header" style={{ marginBottom: '8px', fontSize: '11px' }}>ZERBITZU FINANTZAKETA</div>
        <Slider label="🛣 Garraioa" value={budget.funding.transportation}
          min={0} max={120} unit="%"
          onChange={v => handleBudgetChange('funding', 'transportation', v)} />
        <Slider label="🚔 Polizia" value={budget.funding.police}
          min={0} max={120} unit="%"
          onChange={v => handleBudgetChange('funding', 'police', v)} />
        <Slider label="🚒 Suhiltzaileak" value={budget.funding.fire}
          min={0} max={120} unit="%"
          onChange={v => handleBudgetChange('funding', 'fire', v)} />
        <Slider label="🏥 Osasuna" value={budget.funding.health}
          min={0} max={120} unit="%"
          onChange={v => handleBudgetChange('funding', 'health', v)} />
        <Slider label="📚 Hezkuntza" value={budget.funding.education}
          min={0} max={120} unit="%"
          onChange={v => handleBudgetChange('funding', 'education', v)} />
      </div>

      {/* Bonuak */}
      <div>
        <div className="panel-header" style={{ marginBottom: '8px', fontSize: '11px' }}>
          BONUAK ({budget.bonds.length}/10)
        </div>

        {budget.bonds.length > 0 && (
          <div style={{ marginBottom: '10px' }}>
            {budget.bonds.map(b => (
              <div key={b.id} style={{
                background: 'var(--color-bg-card)', borderRadius: 'var(--radius)',
                padding: '8px 10px', marginBottom: '5px', fontSize: '12px',
              }}>
                <div className="flex justify-between">
                  <span className="mono">{formatMoney(b.amount)}</span>
                  <span className="text-danger mono">-{formatMoney(b.monthly_payment)}/hil</span>
                </div>
                <div className="text-xs text-muted">{b.months_remaining} hilabete geratzen</div>
              </div>
            ))}
          </div>
        )}

        {budget.bonds.length < 10 && (
          <>
            <button className="btn-secondary w-full" style={{ fontSize: '12px' }}
              onClick={() => setShowBond(!showBond)}>
              {showBond ? '▾' : '▸'} + Bonu Berria
            </button>
            {showBond && (
              <div style={{ marginTop: '8px', padding: '10px', background: 'var(--color-bg-card)',
                borderRadius: 'var(--radius)' }}>
                <div className="text-xs text-muted" style={{ marginBottom: '6px' }}>
                  %20 urteko interesa · 20 urte (240 hil)
                </div>
                <Slider label="Zenbatekoa" value={bondAmount} min={100} max={10000} unit="§"
                  onChange={setBondAmount} />
                <div className="text-xs text-muted" style={{ marginBottom: '8px' }}>
                  Hileko ordainketa: {formatMoney(bondAmount * 1.2 / 240)}
                </div>
                <button className="btn-primary w-full" style={{ fontSize: '12px' }} onClick={handleBond}>
                  Bonu Eskatu ({formatMoney(bondAmount)})
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
