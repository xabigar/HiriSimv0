import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api } from '../services/api';

export default function LoginPage() {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError]       = useState('');
  const [loading, setLoading]   = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!username.trim() || !password) { setError('Bete eremu guztiak'); return; }
    setLoading(true); setError('');
    try {
      const res = await api.login(username, password) as { token: string; user: { username: string } };
      localStorage.setItem('token', res.token);
      localStorage.setItem('username', res.user.username);
      navigate('/games');
    } catch (err) {
      setError((err as Error).message || 'Sartzean errorea gertatu da');
    } finally { setLoading(false); }
  }

  return (
    <div className="page-center">
      <div className="auth-card">
        <h1>🏙️ SimHiri</h1>
        <p className="subtitle">Sartu zure kontuan jokatzen jarraitzeko</p>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Erabiltzaile-izena</label>
            <input type="text" value={username} onChange={e => setUsername(e.target.value)}
              placeholder="zure_izena" autoFocus />
          </div>
          <div className="form-group">
            <label>Pasahitza</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)}
              placeholder="••••••••" />
          </div>
          {error && <p className="form-error">⚠ {error}</p>}
          <button type="submit" className="btn-primary w-full"
            style={{ marginTop: '8px', padding: '12px' }} disabled={loading}>
            {loading ? 'Sartzen...' : 'Sartu'}
          </button>
        </form>
        <p style={{ marginTop: '20px', textAlign: 'center', fontSize: '13px', color: 'var(--color-text-muted)' }}>
          Konturik ez?{' '}<Link to="/register" style={{ color: 'var(--color-info)' }}>Erregistratu hemen</Link>
        </p>
      </div>
    </div>
  );
}
