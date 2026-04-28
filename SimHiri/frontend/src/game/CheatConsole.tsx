import React, { useState, useRef, useEffect } from 'react';
import { useGameStore } from '../store/gameStore';

const CHEATS = [
  { code: 'funds',    usage: 'funds <zenbatekoa>', desc: 'Diru gehitu (adib. funds 50000)' },
  { code: 'year',     usage: 'year <urtea>',       desc: 'Urtea ezarri (adib. year 2050)' },
  { code: 'pop',      usage: 'pop <zenbatekoa>',   desc: 'Biztanleria ezarri' },
  { code: 'score',    usage: 'score <puntuak>',    desc: 'Puntuazioa ezarri' },
  { code: 'unlock',   usage: 'unlock all',         desc: 'Eraikin guztiak desblokeatu' },
  { code: 'nodisaster',usage: 'nodisaster',        desc: 'Hondamendiak desgaitu' },
  { code: 'reveal',   usage: 'reveal',             desc: 'Mapa osoa agerian' },
];

interface Props { onClose: () => void; }

export default function CheatConsole({ onClose }: Props) {
  const { applyCheat } = useGameStore();
  const [input, setInput]   = useState('');
  const [lines, setLines]   = useState<string[]>(['SimHiri Txeat Kontsola. "help" idatzi zerrenda ikusteko.']);
  const endRef  = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [lines]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const cmd = input.trim();
    if (!cmd) return;
    setLines(prev => [...prev, `> ${cmd}`]);
    setInput('');

    if (cmd === 'help') {
      setLines(prev => [...prev, ...CHEATS.map(c => `  ${c.usage.padEnd(25)} — ${c.desc}`)]);
      return;
    }
    if (cmd === 'clear') { setLines([]); return; }

    try {
      const result = await applyCheat(cmd);
      setLines(prev => [...prev, result ?? '✓ Txeata aplikatu da.']);
    } catch {
      setLines(prev => [...prev, '✗ Ezezaguna edo errorea.']);
    }
  }

  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)',
      zIndex: 999, display: 'flex', alignItems: 'flex-end', justifyContent: 'stretch',
    }} onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div style={{
        width: '100%', maxHeight: '40vh', background: '#0d0d0d',
        border: '1px solid #444', borderTop: 'none', display: 'flex', flexDirection: 'column',
        fontFamily: 'monospace',
      }}>
        {/* Goiburua */}
        <div style={{
          padding: '6px 14px', background: '#1a1a1a',
          borderBottom: '1px solid #333', display: 'flex', justifyContent: 'space-between',
          fontSize: '12px', color: '#00ff41',
        }}>
          <span>⌨ TXEAT KONTSOLA [Ctrl+Tab ixteko]</span>
          <button onClick={onClose} style={{ background: 'none', color: '#888', fontSize: '14px' }}>✕</button>
        </div>

        {/* Output */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '8px 14px', fontSize: '12px',
          lineHeight: '1.6', color: '#00ff41' }}>
          {lines.map((l, i) => (
            <div key={i} style={{ color: l.startsWith('>') ? '#fff' : l.startsWith('✗') ? '#ef5350' : '#00ff41' }}>
              {l}
            </div>
          ))}
          <div ref={endRef} />
        </div>

        {/* Input */}
        <form onSubmit={handleSubmit} style={{ display: 'flex', borderTop: '1px solid #333' }}>
          <span style={{ padding: '8px 12px', fontSize: '12px', color: '#00ff41', userSelect: 'none' }}>$</span>
          <input ref={inputRef} value={input} onChange={e => setInput(e.target.value)}
            placeholder="Txeat komandoa idatzi..."
            style={{
              flex: 1, background: 'transparent', border: 'none', outline: 'none',
              padding: '8px 0', fontSize: '12px', color: '#fff', fontFamily: 'monospace',
            }} />
          <button type="submit" style={{ padding: '8px 16px', background: 'none',
            color: '#00ff41', fontSize: '12px', fontFamily: 'monospace' }}>↵</button>
        </form>
      </div>
    </div>
  );
}
