import React, { useState, useEffect } from 'react';
import { useGameStore } from '../store/gameStore';
import type { EndMonthResult } from '../types/game';

interface Props { result: EndMonthResult; onClose: () => void; }

// Albiste-titularrak lagin batzuk biztanleriaren aldaketaren arabera
function generateHeadlines(result: EndMonthResult): string[] {
  const lines: string[] = [];
  const pp = result.player_simulation?.population_change ?? 0;
  const dp = result.player_simulation?.treasury_change ?? 0;
  const events = result.player_simulation?.events ?? [];

  if (pp > 1000)  lines.push(`"Hiribildua hazten doa: ${pp.toLocaleString()} biztanle gehitu!"`);
  else if (pp < -500) lines.push(`"Biztanleria alde egiten ari da: ${Math.abs(pp).toLocaleString()} pertsona galduta"`);
  else lines.push('"Hiribildua lasai hazten jarraitzen du"');

  if (dp > 5000)  lines.push(`"Diru-sarrerak gora: altxorra §${dp.toLocaleString()} handitu"`);
  else if (dp < -5000) lines.push(`"Aurrekontu krisialdia: §${Math.abs(dp).toLocaleString()} galdu"`);

  const disasterEvent = events.find(e => e.toLowerCase().includes('disaster') || e.toLowerCase().includes('hondamendi'));
  if (disasterEvent) lines.push(`"HONDAMENDI ALERTA: ${disasterEvent}"`);

  if (events.length > 0 && !disasterEvent) lines.push(`"${events[0]}"`);

  if (lines.length < 2) lines.push('"Bizilagun berriek etxe erosoak aurkitzen dituzte"');

  return lines.slice(0, 4);
}

function PollBar({ label, value }: { label: string; value: number }) {
  return (
    <div style={{ marginBottom: '8px' }}>
      <div className="flex justify-between text-xs" style={{ marginBottom: '3px' }}>
        <span>{label}</span>
        <span className="mono">{value}%</span>
      </div>
      <div style={{ height: '8px', background: 'var(--color-bg)', borderRadius: '4px', overflow: 'hidden' }}>
        <div style={{ width: `${value}%`, height: '100%', borderRadius: '4px',
          background: value >= 50 ? 'var(--color-success)' : 'var(--color-danger)',
          transition: 'width 0.6s ease' }} />
      </div>
    </div>
  );
}

export default function NewspaperModal({ result, onClose }: Props) {
  const { gameState } = useGameStore();
  const [visible, setVisible] = useState(false);

  useEffect(() => { setVisible(true); }, []);

  const headlines = generateHeadlines(result);
  const city = gameState?.player_city;
  const date = gameState?.current_date;

  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)',
      zIndex: 500, display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '20px',
    }} onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div style={{
        background: '#fdf6e3', color: '#2c1810', maxWidth: '580px', width: '100%',
        borderRadius: '4px', boxShadow: '0 8px 40px rgba(0,0,0,0.6)',
        transform: visible ? 'scale(1)' : 'scale(0.8)',
        opacity: visible ? 1 : 0, transition: 'all 0.3s ease',
        maxHeight: '90vh', overflowY: 'auto',
      }}>
        {/* Egunkariko goiburua */}
        <div style={{ borderBottom: '4px double #2c1810', padding: '16px 20px 10px', textAlign: 'center' }}>
          <div style={{ fontSize: '11px', letterSpacing: '4px', textTransform: 'uppercase',
            marginBottom: '6px', opacity: 0.6 }}>
            {city?.name ?? 'SimHiri'} · Albisteak
          </div>
          <div style={{ fontSize: '32px', fontWeight: 900, fontFamily: 'Georgia, serif',
            letterSpacing: '-1px', lineHeight: 1 }}>
            The SimHiri Tribune
          </div>
          <div style={{ fontSize: '11px', marginTop: '6px', opacity: 0.7 }}>
            {date ? `${date.year}ko ${date.month}. Hilabetea` : ''}
            {' · '}Prezioa: §0.05
          </div>
        </div>

        {/* Titularrak */}
        <div style={{ padding: '16px 20px', borderBottom: '2px solid #2c1810' }}>
          {headlines.map((h, i) => (
            <div key={i} style={{
              fontFamily: 'Georgia, serif',
              fontSize: i === 0 ? '18px' : '14px',
              fontWeight: i === 0 ? 700 : 500,
              marginBottom: i === 0 ? '10px' : '6px',
              lineHeight: 1.4,
              borderBottom: i === 0 ? '1px solid #2c1810' : 'none',
              paddingBottom: i === 0 ? '10px' : '0',
            }}>
              {h}
            </div>
          ))}
        </div>

        {/* Estatistikak */}
        <div style={{ padding: '14px 20px', borderBottom: '2px solid #2c1810',
          display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', fontSize: '13px' }}>
          <div>
            <div style={{ fontWeight: 700, marginBottom: '4px', opacity: 0.7 }}>ALDAKETAK</div>
            <div>👥 Biztanleria: <strong>{result.player_simulation?.population_change >= 0 ? '+' : ''}{(result.player_simulation?.population_change ?? 0).toLocaleString()}</strong></div>
            <div>💰 Altxorra: <strong style={{ color: (result.player_simulation?.treasury_change ?? 0) >= 0 ? '#2e7d32' : '#c62828' }}>
              {(result.player_simulation?.treasury_change ?? 0) >= 0 ? '+' : ''}§{(result.player_simulation?.treasury_change ?? 0).toLocaleString()}
            </strong></div>
          </div>
          <div>
            <div style={{ fontWeight: 700, marginBottom: '4px', opacity: 0.7 }}>PUNTUAZIOA</div>
            <div>★ IA ekintzak: <strong>{result.ai_turn?.actions?.length ?? 0}</strong></div>
            <div>Pop ΔAI: <strong>{result.ai_turn?.simulation?.population_change ?? 0}</strong></div>
          </div>
        </div>

        {/* Inkesta */}
        {city && (
          <div style={{ padding: '14px 20px', borderBottom: '2px solid #2c1810' }}>
            <div style={{ fontWeight: 700, marginBottom: '8px', opacity: 0.7 }}>HERRITARREN INKESTA</div>
            <PollBar label="Alkatearekiko onarpena" value={city.approval_rating} />
            <PollBar label="Segurtasun pertzepzioa" value={Math.max(0, 100 - (result.player_simulation?.zones_abandoned ?? 0))} />
            <PollBar label="Bizitza kalitatea" value={city.approval_rating} />
          </div>
        )}

        {/* Albiste laburra */}
        {result.ai_turn?.reasoning && (
          <div style={{ padding: '10px 20px', borderBottom: '2px solid #2c1810',
            fontSize: '12px', fontStyle: 'italic', opacity: 0.8 }}>
            <strong>AI Hiriak:</strong> {result.ai_turn.reasoning}
          </div>
        )}

        {/* Itxi botoia */}
        <div style={{ padding: '14px 20px', textAlign: 'center' }}>
          <button onClick={onClose} style={{
            padding: '10px 40px', fontFamily: 'Georgia, serif',
            background: '#2c1810', color: '#fdf6e3', borderRadius: '2px',
            fontSize: '14px', fontWeight: 600, letterSpacing: '1px',
          }}>
            Irakurria — Itxi
          </button>
        </div>
      </div>
    </div>
  );
}
