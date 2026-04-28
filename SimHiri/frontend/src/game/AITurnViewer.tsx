import React, { useState, useEffect } from 'react';
import { useGameStore } from '../store/gameStore';
import { formatDate, formatMoney } from '../utils/isometric';

interface Props { onClose: () => void; }

export default function AITurnViewer({ onClose }: Props) {
  const { aiTurnPlaying, gameState, lastEndMonthResult, aiTurnSpeed } = useGameStore();
  const [step,    setStep]    = useState(0);
  const [paused,  setPaused]  = useState(false);
  const [mode, setMode]       = useState<'full' | 'split'>('split');
  const [actions, setActions] = useState<{ city: string; action: string; reasoning?: string }[]>([]);

  const speedMs = aiTurnSpeed === 'instant' ? 50 : aiTurnSpeed === 'fast' ? 500 : 1200;

  useEffect(() => {
    // AI ekintzak lehentasunez endMonth emaitzatik hartu.
    const resultActions = lastEndMonthResult?.ai_turn?.actions ?? [];
    const resultReasoning = lastEndMonthResult?.ai_turn?.reasoning;
    let built = resultActions.map((a) => ({
      city: gameState?.ai_city.name ?? 'AA Hiria',
      action: `${a.type}${Object.keys(a.params ?? {}).length ? ` ${JSON.stringify(a.params)}` : ''}`,
      reasoning: resultReasoning,
    }));

    if (built.length === 0 && gameState?.rival_cities) {
      built = gameState.rival_cities.flatMap(r =>
        (r.last_actions ?? []).map((a: string) => ({
          city: r.name,
          action: a,
          reasoning: r.reasoning,
        }))
      );
    }
    setActions(built);
    setStep(0);
  }, [gameState, lastEndMonthResult]);

  useEffect(() => {
    if (!aiTurnPlaying || paused || actions.length === 0) return;
    if (step >= actions.length) return;
    const timer = setTimeout(() => setStep(s => s + 1), speedMs);
    return () => clearTimeout(timer);
  }, [aiTurnPlaying, paused, step, actions.length, speedMs]);

  const current = actions[step - 1];
  const progress = actions.length > 0 ? Math.round((step / actions.length) * 100) : 0;

  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)',
      zIndex: 450, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
    }}>
      <div style={{
        background: 'var(--color-bg-panel)', border: '1px solid var(--color-border)',
        borderRadius: 'var(--radius)', padding: '28px', width: mode === 'full' ? '680px' : '960px', maxWidth: '94vw',
      }}>
        {/* Goiburua */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <div>
            <div style={{ fontSize: '16px', fontWeight: 700 }}>🤖 IA Txanda</div>
            <div className="text-xs text-muted">
              {gameState ? formatDate(gameState.current_date.year, gameState.current_date.month) : ''}
            </div>
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button onClick={() => setMode('full')} style={{
              padding: '4px 8px', fontSize: '11px', borderRadius: 'var(--radius)',
              background: mode === 'full' ? 'var(--color-primary)' : 'var(--color-bg-card)',
              border: '1px solid var(--color-border)',
            }}>Osoa</button>
            <button onClick={() => setMode('split')} style={{
              padding: '4px 8px', fontSize: '11px', borderRadius: 'var(--radius)',
              background: mode === 'split' ? 'var(--color-primary)' : 'var(--color-bg-card)',
              border: '1px solid var(--color-border)',
            }}>Zatitua</button>
            <button onClick={onClose} style={{ background: 'none', fontSize: '18px', color: 'var(--color-text-muted)' }}>✕</button>
          </div>
        </div>

        {/* Barra */}
        <div style={{ height: '6px', background: 'var(--color-bg)', borderRadius: '3px',
          overflow: 'hidden', marginBottom: '20px' }}>
          <div style={{ width: `${progress}%`, height: '100%', background: 'var(--color-info)',
            transition: 'width 0.5s ease', borderRadius: '3px' }} />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: mode === 'split' ? '1fr 1fr' : '1fr', gap: '14px' }}>
          {mode === 'split' && gameState && (
            <div style={{ minHeight: '100px', background: 'var(--color-bg-card)', borderRadius: 'var(--radius)', padding: '16px' }}>
              <div style={{ fontSize: '13px', color: 'var(--color-info)', fontWeight: 700, marginBottom: '8px' }}>Jokalariaren egoera</div>
              <div className="text-xs text-muted">Populazioa: {gameState.player_city.population.toLocaleString()}</div>
              <div className="text-xs text-muted">Altxorra: {formatMoney(gameState.player_city.treasury)}</div>
              <div className="text-xs text-muted">Puntuazioa: {gameState.score.toLocaleString()}</div>
            </div>
          )}

          {/* Uneko ekintza */}
          <div style={{ minHeight: '100px', background: 'var(--color-bg-card)', borderRadius: 'var(--radius)', padding: '16px', marginBottom: '16px' }}>
            {current ? (
              <>
                <div style={{ fontSize: '13px', color: 'var(--color-info)', fontWeight: 600, marginBottom: '6px' }}>
                  🏙 {current.city}
                </div>
                <div style={{ fontSize: '14px', fontWeight: 600 }}>{current.action}</div>
                {current.reasoning && (
                  <div className="text-xs text-muted" style={{ marginTop: '8px', fontStyle: 'italic' }}>
                    "{current.reasoning}"
                  </div>
                )}
              </>
            ) : step === 0 ? (
              <div className="text-muted" style={{ textAlign: 'center', paddingTop: '20px' }}>
                Abiatzen...
              </div>
            ) : (
              <div style={{ textAlign: 'center', paddingTop: '20px', color: 'var(--color-success)', fontWeight: 600 }}>
                ✓ IA txanda amaitua ({actions.length} ekintza)
              </div>
            )}
          </div>
        </div>

        {/* Ekintza zerrenda */}
        <div style={{ maxHeight: '140px', overflowY: 'auto', marginBottom: '16px' }}>
          {actions.map((a, i) => (
            <div key={i} style={{
              display: 'flex', gap: '8px', padding: '5px 8px', borderRadius: 'var(--radius)',
              background: i === step - 1 ? 'rgba(33,150,243,0.15)' : 'transparent',
              opacity: i < step ? 1 : 0.4,
              fontSize: '12px',
            }}>
              <span style={{ minWidth: '16px', color: 'var(--color-info)' }}>
                {i < step ? '✓' : i === step ? '▶' : '○'}
              </span>
              <span style={{ color: 'var(--color-text-muted)', minWidth: '100px' }}>{a.city}</span>
              <span>{a.action}</span>
            </div>
          ))}
          {actions.length === 0 && (
            <div className="text-xs text-muted" style={{ textAlign: 'center', padding: '10px' }}>
              Ez dago AI ekintza erregistraturik.
            </div>
          )}
        </div>

        {/* Kontrolak */}
        <div style={{ display: 'flex', gap: '8px' }}>
          <button onClick={() => setPaused(!paused)} style={{
            flex: 1, padding: '8px', fontWeight: 600, borderRadius: 'var(--radius)',
            background: 'var(--color-bg-card)', border: '1px solid var(--color-border)', color: 'var(--color-text)',
          }}>
            {paused ? '▶ Jarraitu' : '⏸ Pausatu'}
          </button>
          <button onClick={() => setStep(actions.length)} style={{
            flex: 1, padding: '8px', fontWeight: 600, borderRadius: 'var(--radius)',
            background: 'var(--color-bg-card)', border: '1px solid var(--color-border)', color: 'var(--color-text)',
          }}>
            ⏭ Saltatu
          </button>
          <button onClick={onClose} disabled={step < actions.length} style={{
            flex: 1, padding: '8px', fontWeight: 700, borderRadius: 'var(--radius)',
            background: step >= actions.length ? 'var(--color-primary)' : 'var(--color-bg-card)',
            border: '1px solid var(--color-border)',
            color: step >= actions.length ? '#000' : 'var(--color-text-muted)',
          }}>
            Itxi
          </button>
        </div>
      </div>
    </div>
  );
}
