import React, { useState } from 'react';
import { useGameStore } from '../store/gameStore';
import { formatDate, formatMoney } from '../utils/isometric';
import RCIDemandBar from './RCIDemandBar';

interface Props { onEndMonth: () => void; onSave: () => void; }

export default function GameHUD({ onEndMonth, onSave }: Props) {
  const { gameState, viewMode, setViewMode, isLoading, aiTurnSpeed, setAiTurnSpeed } = useGameStore();
  const [saving, setSaving] = useState(false);

  if (!gameState) return null;
  const city = gameState.player_city;
  const balance = city.budget.monthly_income - city.budget.monthly_expenses;

  async function handleSave() {
    setSaving(true);
    onSave();
    setTimeout(() => setSaving(false), 1500);
  }

  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: '16px',
      padding: '0 16px', height: 'var(--hud-h)', minHeight: 'var(--hud-h)', 
      overflow: 'hidden', background: 'var(--color-bg-panel)',
      borderBottom: '1px solid var(--color-border)',
    }}>
      {/* Data */}
      <div style={{ minWidth: '120px' }}>
        <div style={{ fontSize: '11px', color: 'var(--color-text-muted)', marginBottom: '1px' }}>📅 Data</div>
        <div style={{ fontSize: '14px', fontWeight: 700 }}>
          {formatDate(gameState.current_date.year, gameState.current_date.month)}
        </div>
      </div>

      <div style={{ width: '1px', height: '36px', background: 'var(--color-border)' }} />

      {/* Biztanleria */}
      <div style={{ minWidth: '100px' }}>
        <div style={{ fontSize: '11px', color: 'var(--color-text-muted)', marginBottom: '1px' }}>👥 Pop</div>
        <div style={{ fontSize: '14px', fontWeight: 700 }}>{city.population.toLocaleString()}</div>
      </div>

      <div style={{ width: '1px', height: '36px', background: 'var(--color-border)' }} />

      {/* Altxorra */}
      <div style={{ minWidth: '120px' }}>
        <div style={{ fontSize: '11px', color: 'var(--color-text-muted)', marginBottom: '1px' }}>💰 Altxorra</div>
        <div style={{ fontSize: '14px', fontWeight: 700,
          color: city.treasury >= 0 ? 'var(--color-success)' : 'var(--color-danger)' }}>
          {formatMoney(city.treasury)}
        </div>
        <div style={{ fontSize: '10px',
          color: balance >= 0 ? 'var(--color-success)' : 'var(--color-danger)' }}>
          {balance >= 0 ? '+' : ''}{formatMoney(balance)}/hil
        </div>
      </div>

      <div style={{ width: '1px', height: '36px', background: 'var(--color-border)' }} />

      {/* Puntuazioa */}
      <div style={{ minWidth: '80px' }}>
        <div style={{ fontSize: '11px', color: 'var(--color-text-muted)', marginBottom: '1px' }}>★ Puntuak</div>
        <div style={{ fontSize: '14px', fontWeight: 700, color: 'var(--color-warning)' }}>
          {gameState.score.toLocaleString()}
        </div>
      </div>

      <div style={{ width: '1px', height: '36px', background: 'var(--color-border)' }} />

      {/* Onarpena */}
      <div style={{ minWidth: '70px' }}>
        <div style={{ fontSize: '11px', color: 'var(--color-text-muted)', marginBottom: '1px' }}>👍 Onarp.</div>
        <div style={{ fontSize: '14px', fontWeight: 700,
          color: city.approval_rating >= 50 ? 'var(--color-success)' : 'var(--color-danger)' }}>
          {city.approval_rating}%
        </div>
      </div>

      <div style={{ width: '1px', height: '36px', background: 'var(--color-border)' }} />

      {/* RCI Eskaria */}
      <div>
        <div style={{ fontSize: '11px', color: 'var(--color-text-muted)', marginBottom: '2px' }}>RKI Eskaria</div>
        <RCIDemandBar />
      </div>

      {/* Tartea */}
      <div style={{ flex: 1 }} />

      {/* Gainazal / Lurpea */}
      <div style={{ display: 'flex', gap: '4px' }}>
        <button onClick={() => setViewMode('surface')} style={{
          padding: '5px 12px', fontSize: '11px', fontWeight: 600, borderRadius: 'var(--radius)',
          background: viewMode === 'surface' ? 'var(--color-info)' : 'var(--color-bg-card)',
          border: '1px solid var(--color-border)', color: viewMode === 'surface' ? '#000' : 'var(--color-text)',
        }}>
          ↑ Gainazal
        </button>
        <button onClick={() => setViewMode('underground')} style={{
          padding: '5px 12px', fontSize: '11px', fontWeight: 600, borderRadius: 'var(--radius)',
          background: viewMode === 'underground' ? '#00bcd4' : 'var(--color-bg-card)',
          border: '1px solid var(--color-border)', color: viewMode === 'underground' ? '#000' : 'var(--color-text)',
        }}>
          ↓ Lurpea
        </button>
      </div>

      {/* AI txanda abiadura */}
      <div style={{ display: 'flex', gap: '4px' }}>
        <button onClick={() => setAiTurnSpeed('normal')} style={{
          padding: '5px 10px', fontSize: '11px', fontWeight: 600, borderRadius: 'var(--radius)',
          background: aiTurnSpeed === 'normal' ? 'var(--color-primary)' : 'var(--color-bg-card)',
          border: '1px solid var(--color-border)', color: aiTurnSpeed === 'normal' ? '#000' : 'var(--color-text)',
        }}>
          1x
        </button>
        <button onClick={() => setAiTurnSpeed('fast')} style={{
          padding: '5px 10px', fontSize: '11px', fontWeight: 600, borderRadius: 'var(--radius)',
          background: aiTurnSpeed === 'fast' ? 'var(--color-primary)' : 'var(--color-bg-card)',
          border: '1px solid var(--color-border)', color: aiTurnSpeed === 'fast' ? '#000' : 'var(--color-text)',
        }}>
          2x
        </button>
        <button onClick={() => setAiTurnSpeed('instant')} style={{
          padding: '5px 10px', fontSize: '11px', fontWeight: 600, borderRadius: 'var(--radius)',
          background: aiTurnSpeed === 'instant' ? 'var(--color-primary)' : 'var(--color-bg-card)',
          border: '1px solid var(--color-border)', color: aiTurnSpeed === 'instant' ? '#000' : 'var(--color-text)',
        }}>
          ∞
        </button>
      </div>

      {/* Gorde */}
      <button onClick={handleSave} disabled={saving}
        style={{ padding: '7px 14px', fontSize: '12px', fontWeight: 600,
          background: 'var(--color-bg-card)', border: '1px solid var(--color-border)',
          borderRadius: 'var(--radius)', color: 'var(--color-text)' }}>
        {saving ? '✓ Gordeta' : '💾 Gorde'}
      </button>

      {/* Hilabetea amaitu */}
      <button onClick={onEndMonth} disabled={isLoading}
        className="btn-primary"
        style={{ padding: '8px 18px', fontSize: '13px', fontWeight: 700, minWidth: '160px' }}>
        {isLoading ? '⏳ Prozesatzen...' : '⏭ Hilabetea Amaitu'}
      </button>
    </div>
  );
}
