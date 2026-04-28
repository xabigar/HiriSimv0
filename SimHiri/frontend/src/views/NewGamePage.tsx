import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import type { Scenario, Difficulty, AIPersonality } from '../types/game';

const DIFFICULTIES: { value: Difficulty; label: string; desc: string }[] = [
  { value: 'easy',   label: '🟢 Erraza',  desc: '§20.000 hasiera' },
  { value: 'medium', label: '🟡 Ertaina', desc: '§10.000 hasiera' },
  { value: 'hard',   label: '🔴 Zaila',   desc: '§5.000 hasiera' },
];
const AI_PERSONALITIES: { value: AIPersonality; label: string; icon: string }[] = [
  { value: 'expansionist',  label: 'Hedatzailea',    icon: '🚀' },
  { value: 'ecologist',     label: 'Ekologista',     icon: '🌿' },
  { value: 'industrialist', label: 'Industrialista', icon: '🏭' },
  { value: 'balanced',      label: 'Orekatua',       icon: '⚖️' },
  { value: 'tax_collector', label: 'Zerga-biltzailea', icon: '💰' },
];

export default function NewGamePage() {
  const navigate = useNavigate();
  const [scenarios, setScenarios] = useState<Scenario[]>([]);
  const [form, setForm] = useState({
    name: '', player_city_name: '', scenario_id: '',
    difficulty: 'medium' as Difficulty,
    ai_personality: 'balanced' as AIPersonality,
    disasters_enabled: true,
  });
  const [error, setError]     = useState('');
  const [loading, setLoading] = useState(false);
  const [scenLoading, setScenLoading] = useState(true);

  useEffect(() => {
    api.getScenarios()
      .then(res => {
        const s = (res as { scenarios?: Scenario[] }).scenarios ?? (res as Scenario[]);
        console.log('Fetched scenarios:', s); // Debug log
        setScenarios(s);
        if (s.length > 0) {
          const firstId = s[0].id ?? s[0]._id ?? '';
          setForm(f => ({ ...f, scenario_id: firstId }));
        }
      })
      .catch(e => setError((e as Error).message))
      .finally(() => setScenLoading(false));
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim() || !form.player_city_name.trim() || !form.scenario_id) {
      setError('Bete eremu guztiak'); return;
    }
    setLoading(true); setError('');
    try {
      const res = await api.createGame(form) as { game_id: string; game_state?: any };
      console.log('Game created:', res);
      if (res.game_state) {
        console.log('Map size:', res.game_state.map?.size);
        console.log('Tiles length:', res.game_state.map?.tiles?.length);
        if (res.game_state.map?.tiles?.length > 0) {
          console.log('First row tiles:', res.game_state.map.tiles[0]?.length);
        }
      }
      navigate(`/game/${res.game_id}`);
    } catch (e) { setError((e as Error).message); }
    finally { setLoading(false); }
  }

  const upd = (k: keyof typeof form) => (v: string | boolean) =>
    setForm(f => ({ ...f, [k]: v }));

  return (
    <div style={{ minHeight: '100vh', height: '100vh', background: 'var(--color-bg)', padding: '24px', overflow: 'auto' }}>
      <div style={{ maxWidth: '580px', margin: '0 auto', paddingBottom: '60px' }}>
        <div className="flex items-center gap-2" style={{ marginBottom: '24px' }}>
          <button className="btn-ghost" onClick={() => navigate('/games')}>← Atzera</button>
          <h1 style={{ fontSize: '22px' }}>🆕 Partida Berria</h1>
        </div>

        {error && (
          <div style={{ background: 'rgba(244,67,54,0.15)', border: '1px solid var(--color-danger)',
            borderRadius: 'var(--radius)', padding: '12px', marginBottom: '16px', color: 'var(--color-danger)' }}>
            ⚠ {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          {/* Oinarrizko datuak */}
          <div className="panel">
            <div className="panel-header">Partida Informazioa</div>
            <div className="panel-body" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div className="form-group" style={{ margin: 0 }}>
                <label>Partida izena</label>
                <input type="text" value={form.name} onChange={e => upd('name')(e.target.value)}
                  placeholder="Nire hiriaren historia" />
              </div>
              <div className="form-group" style={{ margin: 0 }}>
                <label>Hiriaren izena</label>
                <input type="text" value={form.player_city_name}
                  onChange={e => upd('player_city_name')(e.target.value)} placeholder="Berri-Landa" />
              </div>
            </div>
          </div>

          {/* Eszenatokia */}
          <div className="panel">
            <div className="panel-header">Eszenatokia</div>
            <div className="panel-body">
              {scenLoading ? <p className="text-muted text-sm">Kargatzen...</p> : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {scenarios.map(s => (
                        <label key={s.id ?? s._id} style={{
                      display: 'flex', alignItems: 'flex-start', gap: '10px', padding: '12px',
                      borderRadius: 'var(--radius)', cursor: 'pointer',
                          background: form.scenario_id === (s.id ?? s._id ?? '') ? 'rgba(33,150,243,0.15)' : 'transparent',
                          border: `1px solid ${form.scenario_id === (s.id ?? s._id ?? '') ? 'var(--color-info)' : 'var(--color-border)'}`,
                    }}>
                          <input type="radio" name="scenario" value={s.id ?? s._id ?? ''}
                            checked={form.scenario_id === (s.id ?? s._id ?? '')}
                            onChange={() => upd('scenario_id')(s.id ?? s._id ?? '')}
                        style={{ width: 'auto', marginTop: '3px' }} />
                      <div>
                        <div style={{ fontWeight: 600 }}>{s.name}</div>
                        <div className="text-muted text-xs">{s.description}</div>
                        <div className="text-xs text-muted">
                          {s.map_size.width}×{s.map_size.height} · {s.starting_year}. urtea
                        </div>
                      </div>
                    </label>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Zailtasuna */}
          <div className="panel">
            <div className="panel-header">Zailtasun Maila</div>
            <div className="panel-body">
              <div style={{ display: 'flex', gap: '8px' }}>
                {DIFFICULTIES.map(d => (
                  <button key={d.value} type="button" style={{
                    flex: 1, padding: '12px 8px', borderRadius: 'var(--radius)',
                    background: form.difficulty === d.value ? 'rgba(33,150,243,0.2)' : 'var(--color-bg-card)',
                    border: `1px solid ${form.difficulty === d.value ? 'var(--color-info)' : 'var(--color-border)'}`,
                    color: 'var(--color-text)', textAlign: 'center',
                  }} onClick={() => upd('difficulty')(d.value)}>
                    <div style={{ fontWeight: 600, marginBottom: '4px' }}>{d.label}</div>
                    <div className="text-xs text-muted">{d.desc}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* AA nortasuna */}
          <div className="panel">
            <div className="panel-header">AA Aurkariaren Nortasuna</div>
            <div className="panel-body">
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {AI_PERSONALITIES.map(p => (
                  <button key={p.value} type="button" style={{
                    padding: '8px 14px', borderRadius: 'var(--radius)', fontSize: '13px',
                    background: form.ai_personality === p.value ? 'rgba(233,69,96,0.2)' : 'var(--color-bg-card)',
                    border: `1px solid ${form.ai_personality === p.value ? 'var(--color-accent)' : 'var(--color-border)'}`,
                    color: 'var(--color-text)',
                  }} onClick={() => upd('ai_personality')(p.value)}>
                    {p.icon} {p.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Aukerak */}
          <div className="panel">
            <div className="panel-header">Aukerak</div>
            <div className="panel-body">
              <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}>
                <input type="checkbox" checked={form.disasters_enabled}
                  onChange={e => upd('disasters_enabled')(e.target.checked)}
                  style={{ width: 'auto' }} />
                <div>
                  <div style={{ fontWeight: 600 }}>🌪️ Hondamendiak aktibatu</div>
                  <div className="text-xs text-muted">Ausazko hondamendiak eta eraso sistema gaitu</div>
                </div>
              </label>
            </div>
          </div>

          <button type="submit" className="btn-primary" style={{ padding: '14px', fontSize: '16px', marginBottom: '40px' }}
            disabled={loading || scenLoading}>
            {loading ? '⏳ Sortzen...' : '🏙️ Jokoa Hasi!'}
          </button>
        </form>
      </div>
    </div>
  );
}
