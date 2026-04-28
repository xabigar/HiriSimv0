import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api } from '../services/api';

export default function RegisterPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: '', email: '', password: '', confirm: '' });
  const [error, setError]     = useState('');
  const [loading, setLoading] = useState(false);

  function validate(): string | null {
    if (!form.username || !form.email || !form.password || !form.confirm) return 'Bete eremu guztiak';
    if (form.username.length < 3 || form.username.length > 30) return 'Erabiltzaile-izena 3-30 karaktere';
    if (!/^\S+@\S+\.\S+$/.test(form.email)) return 'Email formatua okerra';
    if (form.password.length < 8) return 'Pasahitzak gutxienez 8 karaktere';
    if (!/[a-zA-Z]/.test(form.password) || !/[0-9]/.test(form.password)) return 'Pasahitzak letra eta zenbaki bat';
    if (form.password !== form.confirm) return 'Pasahitzak ez datoz bat';
    return null;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const err = validate(); if (err) { setError(err); return; }
    setLoading(true); setError('');
    try {
      await api.register(form.username, form.email, form.password);
      const res = await api.login(form.username, form.password) as { token: string; user: { username: string } };
      localStorage.setItem('token', res.token);
      localStorage.setItem('username', res.user.username);
      navigate('/games');
    } catch (err) {
      setError((err as Error).message || 'Erregistrazioan errorea gertatu da');
    } finally { setLoading(false); }
  }

  const upd = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm(f => ({ ...f, [k]: e.target.value }));

  return (
    <div className="page-center">
      <div className="auth-card" style={{ maxWidth: '440px' }}>
        <h1>🏙️ SimHiri</h1>
        <p className="subtitle">Sortu kontu berria SimHiri jokatzeko</p>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Erabiltzaile-izena <span className="text-muted">(3-30 karaktere)</span></label>
            <input type="text" value={form.username} onChange={upd('username')}
              placeholder="hiri_eraikitzailea" autoFocus />
          </div>
          <div className="form-group">
            <label>Emaila</label>
            <input type="email" value={form.email} onChange={upd('email')}
              placeholder="helbidea@adibidea.com" />
          </div>
          <div className="form-group">
            <label>Pasahitza <span className="text-muted">(8+, letra+zenbaki)</span></label>
            <input type="password" value={form.password} onChange={upd('password')} placeholder="••••••••" />
          </div>
          <div className="form-group">
            <label>Pasahitza berretsi</label>
            <input type="password" value={form.confirm} onChange={upd('confirm')} placeholder="••••••••" />
          </div>
          {error && <p className="form-error">⚠ {error}</p>}
          <button type="submit" className="btn-primary w-full"
            style={{ marginTop: '8px', padding: '12px' }} disabled={loading}>
            {loading ? 'Sortzen...' : 'Kontu Berria Sortu'}
          </button>
        </form>
        <p style={{ marginTop: '20px', textAlign: 'center', fontSize: '13px', color: 'var(--color-text-muted)' }}>
          Dagoeneko kontua?{' '}<Link to="/login" style={{ color: 'var(--color-info)' }}>Sartu hemen</Link>
        </p>
      </div>
    </div>
  );
}
