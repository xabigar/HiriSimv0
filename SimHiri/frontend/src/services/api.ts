/**
 * services/api.ts — Backend HTTP zerbitzu zentralizatua
 * AGENT-FRONTEND.md eskema zehatz jarraitzen du.
 */

const API_BASE = (import.meta.env.VITE_API_URL as string) || 'http://localhost:5000';

async function request<T = unknown>(method: string, path: string, body?: unknown): Promise<T> {
  const token = localStorage.getItem('token');
  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (res.status === 401) {
    localStorage.removeItem('token');
    window.location.href = '/login';
  }

  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: 'Eskaera huts egin du' }));
    throw new Error(err.error || `HTTP ${res.status}`);
  }

  return res.json() as Promise<T>;
}

export const api = {
  // ── Autentikazioa (SPECS §2.1) ──────────────────
  login: (username: string, password: string) =>
    request('POST', '/api/auth/login', { username, password }),

  register: (username: string, email: string, password: string) =>
    request('POST', '/api/auth/register', { username, email, password }),

  getProfile: () =>
    request('GET', '/api/auth/profile'),

  // ── Partiden kudeaketa (SPECS §2.2) ─────────────
  listGames: () =>
    request('GET', '/api/games'),

  createGame: (config: {
    name: string;
    scenario_id: string;
    difficulty: string;
    player_city_name: string;
    ai_personality: string;
    disasters_enabled: boolean;
  }) => request('POST', '/api/games', config),

  loadGame: (gameId: string) =>
    request('GET', `/api/games/${gameId}`),

  saveGame: (gameId: string, name?: string) =>
    request('POST', `/api/games/${gameId}/save`, { name }),

  deleteGame: (gameId: string) =>
    request('DELETE', `/api/games/${gameId}`),

  getScenarios: () =>
    request('GET', '/api/scenarios'),

  // ── Hiri ekintzak (SPECS §2.3) ──────────────────
  placeZone: (gameId: string, data: { zone_type: string; position: object; size: object }) =>
    request('POST', `/api/games/${gameId}/zone`, data),

  placeInfrastructure: (gameId: string, data: { type: string; segments: object[] }) =>
    request('POST', `/api/games/${gameId}/infrastructure`, data),

  build: (gameId: string, data: { building_type: string; position: object }) =>
    request('POST', `/api/games/${gameId}/build`, data),

  demolish: (gameId: string, data: { position: object }) =>
    request('POST', `/api/games/${gameId}/demolish`, data),

  updateBudget: (gameId: string, data: object) =>
    request('POST', `/api/games/${gameId}/budget`, data),

  toggleOrdinance: (gameId: string, ordinance_id: string, action: 'enact' | 'repeal') =>
    request('POST', `/api/games/${gameId}/ordinance`, { ordinance_id, action }),

  issueBond: (gameId: string, amount: number) =>
    request('POST', `/api/games/${gameId}/bond`, { amount }),

  // ── Hondamendiak (SPECS §2.3 & §6.1) — Taldea 1 ─
  attackRival: (gameId: string, disaster_type: string, target: string) =>
    request('POST', `/api/games/${gameId}/attack`, { disaster_type, target }),

  manualDisaster: (gameId: string, disaster_type: string, position: { x: number; y: number }) =>
    request('POST', `/api/games/${gameId}/disaster/manual`, { disaster_type, position }),

  getDisasterHistory: (gameId: string) =>
    request('GET', `/api/games/${gameId}/disaster/history`),

  // ── Hilabetea amaitu (SPECS §2.3) ───────────────
  endMonth: (gameId: string) =>
    request('POST', `/api/games/${gameId}/endMonth`),

  submitCheat: (gameId: string, cheat_code: string) =>
    request('POST', `/api/games/${gameId}/cheat`, { cheat_code }),

  // ── Kontsultak (SPECS §2.4) ──────────────────────
  getOverlay: (gameId: string, type: string) =>
    request('GET', `/api/games/${gameId}/overlay/${type}`),

  getStats: (gameId: string) =>
    request('GET', `/api/games/${gameId}/stats`),
};
