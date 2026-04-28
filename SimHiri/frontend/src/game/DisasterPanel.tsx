import React, { useEffect, useState } from 'react';
import { useGameStore } from '../store/gameStore';
import { formatMoney, formatDate } from '../utils/isometric';
import type { DisasterType } from '../types/game';

// SPECS §1.8 — Hondamendiaren kostuak eta efektuak
const ATTACK_TYPES: {
  type: DisasterType; label: string; icon: string; cost: number; duration: number; desc: string;
}[] = [
  {
    type: 'earthquake', label: 'Lurrikara', icon: '🌍', cost: 200,
    duration: 1, desc: 'Eraikuntzak suntsitzen ditu, biztanleria ↓',
  },
  {
    type: 'tornado', label: 'Tornada', icon: '🌪️', cost: 150,
    duration: 2, desc: 'Zona bat suntsitzen du, trafikoa blokeatu',
  },
  {
    type: 'fire', label: 'Sua', icon: '🔥', cost: 50,
    duration: 3, desc: 'Lauki batzuk erretzen ditu, 3 hirutan hedatzen',
  },
  {
    type: 'flood', label: 'Uholdea', icon: '🌊', cost: 180,
    duration: 2, desc: 'Lur-balioa ↓, biztanleria desplazatu',
  },
];

export default function DisasterPanel() {
  const {
    gameState,
    selectedTool, setSelectedTool,
    setManualDisasterType,
    attackRivalCity,
    loadDisasterHistory,
    disasterHistory,
    isLoading,
  } = useGameStore();

  const [target, setTarget]           = useState<string>('');
  const [manualType, setManualType]   = useState<DisasterType | null>(null);
  const [mode, setMode]               = useState<'attack' | 'manual' | 'history'>('attack');
  const [attackMsg, setAttackMsg]     = useState<string | null>(null);
  const [cooldownLeft, setCooldownLeft] = useState(0);

  const rivals = gameState?.rival_cities ?? [];

  useEffect(() => {
    if (mode === 'history') loadDisasterHistory();
  }, [mode]);

  // Cooldown kontadorea (sekundo berria bakoitzean)
  useEffect(() => {
    if (!gameState) return;
    const last = gameState.player_city.last_attack_month;
    // last_attack_month + 6 vs current_month
    const diff = last != null
      ? Math.max(0, 6 - ((gameState.current_date.year * 12 + gameState.current_date.month) - (last.year * 12 + last.month)))
      : 0;
    setCooldownLeft(diff);
  }, [gameState]);

  async function handleAttack(dtype: DisasterType) {
    if (!target) { setAttackMsg('Lehiakide bat hautatu.'); return; }
    if (cooldownLeft > 0) { setAttackMsg(`Cooldown: ${cooldownLeft} hil geratzen.`); return; }
    setAttackMsg(null);
    await attackRivalCity(target, dtype);
    setAttackMsg(`✓ ${dtype} erabilita!`);
    setTimeout(() => setAttackMsg(null), 3000);
  }

  async function handleManual() {
    if (!manualType) { setAttackMsg('Hondamendi mota hautatu.'); return; }
    if (selectedTool !== 'manual_disaster') {
      // Lanabesa aktibatu — mapan klikatzeko
      setManualDisasterType(manualType);
      setSelectedTool('manual_disaster');
      setAttackMsg('Mapan klikatu hondamendi kokapena aukeratzeko.');
      return;
    }

    // bigarren klikak mapan egin behar dira, ez panel honetan
    setAttackMsg('Mapan klik egin kokapena hautatzeko.');
  }

  function cancelManualMode() {
    setSelectedTool(null);
    setManualDisasterType(null);
    setAttackMsg(null);
  }

  const treasury = gameState?.player_city.treasury ?? 0;

  return (
    <div style={{ padding: '10px' }}>
      {/* ---- Fitxa txandakatzaileak ---- */}
      <div className="flex" style={{ gap: '4px', marginBottom: '12px' }}>
        {(['attack', 'manual', 'history'] as const).map(m => (
          <button key={m} onClick={() => setMode(m)} style={{
            flex: 1, padding: '6px 0', fontSize: '11px', fontWeight: 600,
            borderRadius: 'var(--radius)', border: 'none',
            background: mode === m ? 'var(--color-danger)' : 'var(--color-bg-card)',
            color: mode === m ? '#fff' : 'var(--color-text-muted)',
          }}>
            {m === 'attack' ? '⚔ Eraso' : m === 'manual' ? '🎯 Eskuz' : '📜 Historia'}
          </button>
        ))}
      </div>

      {/* ============ ERASO MODUA ============ */}
      {mode === 'attack' && (
        <>
          {/* Cooldown oharra */}
          {cooldownLeft > 0 && (
            <div style={{ background: 'rgba(244,67,54,0.15)', border: '1px solid var(--color-danger)',
              borderRadius: 'var(--radius)', padding: '8px 12px', marginBottom: '10px', fontSize: '12px', textAlign: 'center' }}>
              ⏱ Cooldown: <strong>{cooldownLeft} hilabete</strong> geratzen dira
            </div>
          )}

          {/* Helburua */}
          <div style={{ marginBottom: '12px' }}>
            <label className="text-xs text-muted" style={{ display: 'block', marginBottom: '4px' }}>
              Helburu hiribildua:
            </label>
            <select value={target} onChange={e => setTarget(e.target.value)} style={{
              width: '100%', padding: '7px 10px', fontSize: '12px',
              background: 'var(--color-bg-card)', border: '1px solid var(--color-border)',
              borderRadius: 'var(--radius)', color: 'var(--color-text)',
            }}>
              <option value="">— Hautatu —</option>
              {rivals.map(r => (
                <option key={r.id} value={r.id}>{r.name}</option>
              ))}
            </select>
          </div>

          {/* Eraso motak */}
          {ATTACK_TYPES.map(at => {
            const canAfford = treasury >= at.cost;
            return (
              <div key={at.type} style={{
                background: 'var(--color-bg-card)', border: '1px solid var(--color-border)',
                borderRadius: 'var(--radius)', padding: '10px', marginBottom: '6px',
              }}>
                <div className="flex items-center" style={{ gap: '10px' }}>
                  <span style={{ fontSize: '24px' }}>{at.icon}</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '13px', fontWeight: 600 }}>{at.label}</div>
                    <div className="text-xs text-muted">{at.desc}</div>
                    <div className="text-xs text-muted">
                      Kostua: <span className="mono text-danger">{formatMoney(at.cost)}</span>
                      {' · '}{at.duration} hil iraupena
                    </div>
                  </div>
                  <button disabled={!canAfford || cooldownLeft > 0 || isLoading}
                    onClick={() => handleAttack(at.type)}
                    style={{
                      padding: '6px 12px', borderRadius: 'var(--radius)', fontSize: '12px', fontWeight: 700,
                      background: canAfford && cooldownLeft === 0 ? 'rgba(244,67,54,0.8)' : 'var(--color-bg)',
                      border: '1px solid var(--color-danger)',
                      color: canAfford && cooldownLeft === 0 ? '#fff' : 'var(--color-text-muted)',
                    }}>
                    ⚔
                  </button>
                </div>
              </div>
            );
          })}
        </>
      )}

      {/* ============ ESKUZKO HONDAMENDI MODUA ============ */}
      {mode === 'manual' && (
        <>
          <p className="text-xs text-muted" style={{ marginBottom: '10px', lineHeight: 1.4 }}>
            Zure hiriari hondamendi bat eragin diezaiokezu (testa edo aurkezpena).
          </p>
          <div style={{ marginBottom: '10px' }}>
            {ATTACK_TYPES.map(at => (
              <button key={at.type} onClick={() => setManualType(at.type)} style={{
                width: '100%', marginBottom: '5px', padding: '9px 12px',
                display: 'flex', alignItems: 'center', gap: '10px',
                background: manualType === at.type ? 'rgba(244,67,54,0.2)' : 'var(--color-bg-card)',
                border: `1px solid ${manualType === at.type ? 'var(--color-danger)' : 'var(--color-border)'}`,
                borderRadius: 'var(--radius)', color: 'var(--color-text)', textAlign: 'left',
              }}>
                <span style={{ fontSize: '22px' }}>{at.icon}</span>
                <div>
                  <div style={{ fontSize: '13px', fontWeight: 600 }}>{at.label}</div>
                  <div className="text-xs text-muted">{at.desc}</div>
                </div>
                {manualType === at.type && <span style={{ marginLeft: 'auto', color: 'var(--color-danger)' }}>✓</span>}
              </button>
            ))}
          </div>
          <button onClick={handleManual} disabled={!manualType || isLoading}
            className="btn-primary w-full"
            style={{ background: 'var(--color-danger)', borderColor: 'var(--color-danger)' }}>
            {selectedTool === 'manual_disaster' ? '🗺 Mapan hautatu kokapena' : '🎯 Abiarazi'}
          </button>
          {selectedTool === 'manual_disaster' && (
            <button className="btn-ghost w-full" style={{ marginTop: '6px' }} onClick={cancelManualMode}>
              ✕ Utzi
            </button>
          )}
        </>
      )}

      {/* ============ HISTORIA ============ */}
      {mode === 'history' && (
        <>
          {isLoading && <p className="text-xs text-muted" style={{ textAlign: 'center' }}>Kargatzen...</p>}
          {!isLoading && disasterHistory.length === 0 && (
            <p className="text-xs text-muted" style={{ textAlign: 'center', marginTop: '20px' }}>
              Oraindik ez dago hondamendi historikorik.
            </p>
          )}
          {disasterHistory.map((d, i) => (
            <div key={i} style={{
              background: 'var(--color-bg-card)', border: '1px solid var(--color-border)',
              borderRadius: 'var(--radius)', padding: '10px', marginBottom: '6px',
            }}>
              <div className="flex justify-between items-center">
                <div>
                  <span style={{ fontSize: '16px', marginRight: '6px' }}>
                    {ATTACK_TYPES.find(a => a.type === d.type)?.icon ?? '💥'}
                  </span>
                  <span style={{ fontSize: '13px', fontWeight: 600 }}>
                    {ATTACK_TYPES.find(a => a.type === d.type)?.label ?? d.type}
                  </span>
                </div>
                <span className="text-xs text-muted">{d.date ? formatDate(d.date.year, d.date.month) : ''}</span>
              </div>
              {d.source && (
                <div className="text-xs text-muted" style={{ marginTop: '4px' }}>
                  Iturria: <strong>{d.source}</strong>
                </div>
              )}
              {d.affected_tiles != null && (
                <div className="text-xs text-muted">Kalteak: {d.affected_tiles} lauki</div>
              )}
            </div>
          ))}
        </>
      )}

      {/* Mezu-flasha */}
      {attackMsg && (
        <div style={{ marginTop: '10px', padding: '8px 12px', borderRadius: 'var(--radius)', fontSize: '12px',
          background: attackMsg.startsWith('✓') ? 'rgba(76,175,80,0.2)' : 'rgba(244,67,54,0.2)',
          border: `1px solid ${attackMsg.startsWith('✓') ? 'var(--color-success)' : 'var(--color-danger)'}`,
          color: attackMsg.startsWith('✓') ? 'var(--color-success)' : 'var(--color-danger)',
          textAlign: 'center' }}>
          {attackMsg}
        </div>
      )}
    </div>
  );
}
