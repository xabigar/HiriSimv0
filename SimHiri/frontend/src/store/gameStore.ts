/**
 * store/gameStore.ts — Zustand store nagusia
 * SPECS.md §4.3 GameStore interfazea inplementatzen du.
 */
import { create } from 'zustand';
import { api } from '../services/api';
import type {
  GameState, ToolType, OverlayType, OverlayData,
  ZoneType, BuildingType, InfraType, DisasterType,
  InfraSegment, Position, Size, EndMonthResult, DisasterHistoryEntry, AITurnSpeed,
} from '../types/game';

interface GameStore {
  // ── Egoera ──────────────────────────────────
  gameState:     GameState | null;
  selectedTool:  ToolType | null;
  activeOverlay: OverlayType | null;
  viewMode:      'surface' | 'underground';
  aiTurnPlaying: boolean;
  overlayData:   OverlayData | null;
  isLoading:     boolean;
  error:         string | null;
  lastEndMonthResult: EndMonthResult | null;
  disasterHistory: DisasterHistoryEntry[];
  aiTurnSpeed: AITurnSpeed;
  manualDisasterType: DisasterType | null;

  // ── Ekintza sortzaileak ──────────────────────
  setSelectedTool:  (tool: ToolType | null) => void;
  setViewMode:      (mode: 'surface' | 'underground') => void;
  setActiveOverlay: (overlay: OverlayType | null) => void;
  setAiTurnPlaying: (v: boolean) => void;
  setAiTurnSpeed: (speed: AITurnSpeed) => void;
  setManualDisasterType: (disasterType: DisasterType | null) => void;
  clearError:       () => void;
  refreshGameState: (gameId: string) => Promise<void>;

  // ── API ekintzak (SPECS §4.3) ────────────────
  loadGame(gameId: string): Promise<void>;
  placeZone(type: ZoneType, pos: Position, size: Size): Promise<void>;
  placeInfrastructure(type: InfraType, segments: InfraSegment[]): Promise<void>;
  buildStructure(type: BuildingType, pos: Position): Promise<void>;
  demolish(pos: Position): Promise<void>;
  updateBudget(budget: object): Promise<void>;
  toggleOrdinance(id: string, action: 'enact' | 'repeal'): Promise<void>;
  issueBond(amount: number): Promise<void>;
  attackRival(disasterType: DisasterType): Promise<unknown>;
  attackRivalCity(rivalId: string, disasterType: DisasterType): Promise<void>;
  triggerManualDisaster(disasterType: DisasterType, x: number, y: number): Promise<void>;
  loadDisasterHistory(): Promise<void>;
  endMonth(): Promise<void>;
  submitCheat(code: string): Promise<unknown>;
  applyCheat(code: string): Promise<string | undefined>;
  saveGame(name?: string): Promise<void>;
  loadOverlay(type: OverlayType): Promise<void>;
}

export const useGameStore = create<GameStore>((set, get) => ({
  gameState:          null,
  selectedTool:       null,
  activeOverlay:      null,
  viewMode:           'surface',
  aiTurnPlaying:      false,
  overlayData:        null,
  isLoading:          false,
  disasterHistory:    [],
  aiTurnSpeed:        'normal',
  manualDisasterType: null,
  error:              null,
  lastEndMonthResult: null,

  setSelectedTool:  (tool) => set({ selectedTool: tool }),
  setViewMode:      (mode) => set({ viewMode: mode }),
  setActiveOverlay: (overlay) => set({ activeOverlay: overlay, overlayData: null }),
  setAiTurnPlaying: (v) => set({ aiTurnPlaying: v }),
  setAiTurnSpeed:   (speed) => set({ aiTurnSpeed: speed }),
  setManualDisasterType: (disasterType) => set({ manualDisasterType: disasterType }),
  clearError:       () => set({ error: null }),

  async refreshGameState(gameId) {
    const loaded = await api.loadGame(gameId) as { game_state?: GameState } | GameState;
    const state = (loaded as { game_state?: GameState }).game_state ?? loaded as GameState;
    set({ gameState: state });
  },

  async loadGame(gameId) {
    set({ isLoading: true, error: null });
    try {
      const loaded = await api.loadGame(gameId) as { game_state?: GameState } | GameState;
      const gs = (loaded as { game_state?: GameState }).game_state ?? loaded as GameState;
      set({ gameState: gs });
    } catch (e) {
      set({ error: (e as Error).message });
    } finally {
      set({ isLoading: false });
    }
  },

  async placeZone(type, pos, size) {
    const { gameState, refreshGameState } = get();
    if (!gameState) return;
    set({ isLoading: true, error: null });
    try {
      const res = await api.placeZone(gameState._id, { zone_type: type, position: pos, size }) as { game_state?: GameState };
      if (res.game_state) set({ gameState: res.game_state });
      else await refreshGameState(gameState._id);
    } catch (e) {
      set({ error: (e as Error).message });
    } finally {
      set({ isLoading: false });
    }
  },

  async placeInfrastructure(type, segments) {
    const { gameState, refreshGameState } = get();
    if (!gameState) return;
    set({ isLoading: true, error: null });
    try {
      const res = await api.placeInfrastructure(gameState._id, { type, segments }) as { game_state?: GameState };
      if (res.game_state) set({ gameState: res.game_state });
      else await refreshGameState(gameState._id);
    } catch (e) {
      set({ error: (e as Error).message });
    } finally {
      set({ isLoading: false });
    }
  },

  async buildStructure(type, pos) {
    const { gameState, refreshGameState } = get();
    if (!gameState) return;
    set({ isLoading: true, error: null });
    try {
      const res = await api.build(gameState._id, { building_type: type, position: pos }) as { game_state?: GameState };
      if (res.game_state) set({ gameState: res.game_state });
      else await refreshGameState(gameState._id);
    } catch (e) {
      set({ error: (e as Error).message });
    } finally {
      set({ isLoading: false });
    }
  },

  async demolish(pos) {
    const { gameState, refreshGameState } = get();
    if (!gameState) return;
    set({ isLoading: true, error: null });
    try {
      const res = await api.demolish(gameState._id, { position: pos }) as { game_state?: GameState };
      if (res.game_state) set({ gameState: res.game_state });
      else await refreshGameState(gameState._id);
    } catch (e) {
      set({ error: (e as Error).message });
    } finally {
      set({ isLoading: false });
    }
  },

  async updateBudget(budget) {
    const { gameState, refreshGameState } = get();
    if (!gameState) return;
    set({ isLoading: true, error: null });
    try {
      const res = await api.updateBudget(gameState._id, budget) as { game_state?: GameState };
      if (res.game_state) set({ gameState: res.game_state });
      else await refreshGameState(gameState._id);
    } catch (e) {
      set({ error: (e as Error).message });
    } finally {
      set({ isLoading: false });
    }
  },

  async toggleOrdinance(id, action) {
    const { gameState, refreshGameState } = get();
    if (!gameState) return;
    set({ isLoading: true, error: null });
    try {
      const res = await api.toggleOrdinance(gameState._id, id, action) as { game_state?: GameState };
      if (res.game_state) set({ gameState: res.game_state });
      else await refreshGameState(gameState._id);
    } catch (e) {
      set({ error: (e as Error).message });
    } finally {
      set({ isLoading: false });
    }
  },

  async issueBond(amount) {
    const { gameState, refreshGameState } = get();
    if (!gameState) return;
    set({ isLoading: true, error: null });
    try {
      const res = await api.issueBond(gameState._id, amount) as { game_state?: GameState };
      if (res.game_state) set({ gameState: res.game_state });
      else await refreshGameState(gameState._id);
    } catch (e) {
      set({ error: (e as Error).message });
    } finally {
      set({ isLoading: false });
    }
  },

  async attackRival(disasterType) {
    const { gameState, refreshGameState } = get();
    if (!gameState) return;
    set({ isLoading: true, error: null });
    try {
      const res = await api.attackRival(gameState._id, disasterType, 'ai') as { game_state?: GameState };
      if (res.game_state) set({ gameState: res.game_state });
      else await refreshGameState(gameState._id);
      return res;
    } catch (e) {
      set({ error: (e as Error).message });
    } finally {
      set({ isLoading: false });
    }
  },

  async endMonth() {
    const { gameState } = get();
    if (!gameState) return;
    set({ isLoading: true, error: null });
    try {
      const res = await api.endMonth(gameState._id) as EndMonthResult;
      set({
        gameState: res.game_state,
        aiTurnPlaying: true,
        lastEndMonthResult: res,
      });
    } catch (e) {
      set({ error: (e as Error).message });
    } finally {
      set({ isLoading: false });
    }
  },

  async submitCheat(code) {
    const { gameState } = get();
    if (!gameState) return;
    set({ isLoading: true, error: null });
    try {
      const res = await api.submitCheat(gameState._id, code);
      const typed = res as { game_state: GameState };
      set({ gameState: typed.game_state });
      return res;
    } catch (e) {
      set({ error: (e as Error).message });
    } finally {
      set({ isLoading: false });
    }
  },

  async saveGame(name) {
    const { gameState } = get();
    if (!gameState) return;
    set({ isLoading: true, error: null });
    try {
      await api.saveGame(gameState._id, name);
    } catch (e) {
      set({ error: (e as Error).message });
    } finally {
      set({ isLoading: false });
    }
  },

  async loadOverlay(type) {
    const { gameState } = get();
    if (!gameState) return;
    set({ error: null });
    try {
      const data = await api.getOverlay(gameState._id, type) as OverlayData;
      set({ overlayData: data, activeOverlay: type });
    } catch (e) {
      set({ error: (e as Error).message });
    }
  },

  async attackRivalCity(rivalId, disasterType) {
    const { gameState, refreshGameState } = get();
    if (!gameState) return;
    set({ isLoading: true, error: null });
    try {
      const res = await api.attackRival(gameState._id, disasterType, rivalId) as { game_state?: GameState };
      if (res.game_state) set({ gameState: res.game_state });
      else await refreshGameState(gameState._id);
    } catch (e) {
      set({ error: (e as Error).message });
    } finally {
      set({ isLoading: false });
    }
  },

  async triggerManualDisaster(disasterType, x, y) {
    const { gameState, refreshGameState } = get();
    if (!gameState) return;
    set({ isLoading: true, error: null });
    try {
      const res = await api.manualDisaster(gameState._id, disasterType, { x, y }) as { game_state: GameState };
      if (res.game_state) set({ gameState: res.game_state });
      else await refreshGameState(gameState._id);
    } catch (e) {
      set({ error: (e as Error).message });
    } finally {
      set({ isLoading: false });
    }
  },

  async loadDisasterHistory() {
    const { gameState } = get();
    if (!gameState) return;
    set({ isLoading: true, error: null });
    try {
      const res = await api.getDisasterHistory(gameState._id) as { disasters?: DisasterHistoryEntry[] };
      set({ disasterHistory: res.disasters ?? [] });
    } catch (e) {
      set({ error: (e as Error).message });
    } finally {
      set({ isLoading: false });
    }
  },

  async applyCheat(code) {
    const { gameState, refreshGameState } = get();
    if (!gameState) return undefined;
    set({ isLoading: true, error: null });
    try {
      const res = await api.submitCheat(gameState._id, code) as { game_state: GameState; message?: string };
      if (res.game_state) set({ gameState: res.game_state });
      else await refreshGameState(gameState._id);
      return res.message;
    } catch (e) {
      set({ error: (e as Error).message });
      return `✗ Errorea: ${(e as Error).message}`;
    } finally {
      set({ isLoading: false });
    }
  },
}));
