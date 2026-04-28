import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import type { GameSummary } from '../types/game';
import { formatDate, formatPop } from '../utils/isometric';

export default function GameListPage() {
  const navigate = useNavigate();
  const [games, setGames]       = useState<GameSummary[]>([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState('');
  const [deleting, setDeleting] = useState<string | null>(null);
  const username = localStorage.getItem('username') ?? 'Erabiltzailea';

  useEffect(() => {
    api.listGames()
      .then(res => setGames((res as { games: GameSummary[] }).games ?? []))
      .catch(e => setError((e as Error).message))
      .finally(() => setLoading(false));
  }, []);

  async function handleDelete(id: string) {
    if (!confirm('Partida ezabatu nahi duzu?')) return;
    setDeleting(id);
    try { await api.deleteGame(id); setGames(gs => gs.filter(g => g.id !== id)); }
    catch (e) { setError((e as Error).message); }
    finally { setDeleting(null); }
  }

  function logout() {
    localStorage.removeItem('token'); localStorage.removeItem('username'); navigate('/');
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--color-bg)', padding: '24px' }}>
      <div style={{ maxWidth: '800px', margin: '0 auto' }}>
        <div className="flex justify-between items-center" style={{ marginBottom: '28px' }}>
          <div>
            <h1 style={{ fontSize: '26px', marginBottom: '4px' }}>🏙️ SimHiri</h1>
            <p className="text-muted text-sm">Kaixo, <strong>{username}</strong></p>
          </div>
          <div className="flex gap-2">
            <button className="btn-primary" onClick={() => navigate('/games/new')}>＋ Partida Berria</button>
            <button className="btn-ghost" onClick={logout}>Irten</button>
          </div>
        </div>

        {error && (
          <div style={{ background: 'rgba(244,67,54,0.15)', border: '1px solid var(--color-danger)',
            borderRadius: 'var(--radius)', padding: '12px', marginBottom: '16px', color: 'var(--color-danger)' }}>
            ⚠ {error}
          </div>
        )}

        {loading && <div className="text-muted" style={{ textAlign: 'center', padding: '60px' }}>Kargatzen...</div>}

        {!loading && games.length === 0 && (
          <div style={{ textAlign: 'center', padding: '80px 20px' }}>
            <div style={{ fontSize: '64px', marginBottom: '16px' }}>🌱</div>
            <p style={{ fontSize: '18px', marginBottom: '8px' }}>Oraindik ez dago partidarik</p>
            <p className="text-muted text-sm" style={{ marginBottom: '24px' }}>Sortu zure lehen hiri berria</p>
            <button className="btn-primary" style={{ padding: '12px 32px' }}
              onClick={() => navigate('/games/new')}>🏗️ Partida Berria Sortu</button>
          </div>
        )}

        {!loading && games.length > 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {games.map(game => (
              <div key={game.id} className="panel" style={{ padding: '16px' }}>
                <div className="flex justify-between items-center">
                  <div>
                    <div className="flex items-center gap-2" style={{ marginBottom: '6px' }}>
                      <span style={{ fontSize: '16px', fontWeight: 600 }}>{game.name}</span>
                      {game.is_autosave && (
                        <span className="tag" style={{ background: '#1a3060', color: '#8a9bb5' }}>Auto-gordeta</span>
                      )}
                    </div>
                    <div className="flex gap-3 text-sm text-muted">
                      <span>📅 {formatDate(game.current_date.year, game.current_date.month)}</span>
                      <span>👥 {formatPop(game.player_population)}</span>
                      <span>🤖 {formatPop(game.ai_population)}</span>
                      <span>💾 {new Date(game.last_saved).toLocaleDateString('eu')}</span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button className="btn-secondary" onClick={() => navigate(`/game/${game.id}`)}>▶ Kargatu</button>
                    <button className="btn-danger" disabled={deleting === game.id}
                      onClick={() => handleDelete(game.id)}>🗑</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
