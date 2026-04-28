import React, { useEffect, useCallback, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useGameStore } from '../store/gameStore';
import GameHUD from '../game/GameHUD';
import CityMapView from '../game/CityMapView';
import UndergroundView from '../game/UndergroundView';
import ZoneToolbar from '../game/ZoneToolbar';
import BuildToolbar from '../game/BuildToolbar';
import InfraToolbar from '../game/InfraToolbar';
import BudgetPanel from '../game/BudgetPanel';
import OrdinancePanel from '../game/OrdinancePanel';
import DataOverlaySelector from '../game/DataOverlaySelector';
import RivalCityView from '../game/RivalCityView';
import DisasterPanel from '../game/DisasterPanel';
import AITurnViewer from '../game/AITurnViewer';
import CheatConsole from '../game/CheatConsole';
import NewspaperModal from '../game/NewspaperModal';
import type { EndMonthResult } from '../types/game';

type LeftTab  = 'zone' | 'build' | 'infra';
type RightTab = 'budget' | 'ordinance' | 'disaster' | 'rival' | 'overlay';

export default function GamePage() {
  const { id } = useParams<{ id: string }>();
  const navigate  = useNavigate();
  const { gameState, isLoading, error, viewMode, aiTurnPlaying, loadGame, endMonth, saveGame, clearError, setAiTurnPlaying } = useGameStore();
  const [leftTab,  setLeftTab]  = useState<LeftTab>('zone');
  const [rightTab, setRightTab] = useState<RightTab>('budget');
  const [showCheat, setShowCheat] = useState(false);
  const [newspaper, setNewspaper] = useState<EndMonthResult | null>(null);

  // Kargatu partida
  useEffect(() => { 
    if (id) {
      loadGame(id).then(() => {
        const state = useGameStore.getState().gameState;
        console.log('Game loaded:', state);
        if (state) {
          console.log('Map size:', state.map?.size);
          console.log('Tiles:', state.map?.tiles?.length);
        }
      });
    }
  }, [id]);

  // Ctrl+Tab → trikimailu kontsola (SPECS §4.4)
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.ctrlKey && e.key === 'Tab') { e.preventDefault(); setShowCheat(s => !s); }
    if (e.key === 'Escape' && showCheat) setShowCheat(false);
  }, [showCheat]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  async function handleEndMonth() {
    await endMonth();
    // lastEndMonthResult gordetzen da store-an
    const res = useGameStore.getState().lastEndMonthResult as EndMonthResult | null;
    if (res) {
      setAiTurnPlaying(true);
      setNewspaper(res);
    }
  }

  if (isLoading && !gameState) {
    return (
      <div className="page-center">
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '48px', marginBottom: '16px' }}>🏙️</div>
          <p className="text-muted">Jokoa kargatzen...</p>
        </div>
      </div>
    );
  }

  if (!gameState) {
    return (
      <div className="page-center">
        <div style={{ textAlign: 'center' }}>
          <p className="text-danger" style={{ marginBottom: '16px' }}>Partida ez da aurkitu</p>
          <button className="btn-secondary" onClick={() => navigate('/games')}>← Partida zerrenda</button>
        </div>
      </div>
    );
  }

  const TAB_BTN = (label: string, val: string, cur: string, set: (v: string) => void) => (
    <button key={val} onClick={() => set(val)} style={{
      flex: 1, padding: '8px 4px', fontSize: '11px', fontWeight: 600,
      background: cur === val ? 'var(--color-bg-card)' : 'transparent',
      color: cur === val ? 'var(--color-text)' : 'var(--color-text-muted)',
      borderBottom: cur === val ? '2px solid var(--color-info)' : '2px solid transparent',
      borderRadius: 0,
    }}>{label}</button>
  );

  return (
    <div style={{ width: '100vw', height: '100vh', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      {/* HUD (goiko barra) */}
      <GameHUD onEndMonth={handleEndMonth} onSave={() => saveGame()} />

      {/* Gorputza */}
      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>

        {/* ── Ezkerreko tresna-barra ── */}
        <div style={{
          width: '220px', background: 'var(--color-bg-panel)',
          borderRight: '1px solid var(--color-border)',
          display: 'flex', flexDirection: 'column',
        }}>
          {/* Tabak */}
          <div style={{ display: 'flex', borderBottom: '1px solid var(--color-border)' }}>
            {TAB_BTN('🏘 Zona', 'zone', leftTab, v => setLeftTab(v as LeftTab))}
            {TAB_BTN('🏗 Eraikin', 'build', leftTab, v => setLeftTab(v as LeftTab))}
            {TAB_BTN('🛣 Infra', 'infra', leftTab, v => setLeftTab(v as LeftTab))}
          </div>
          <div style={{ flex: 1, overflowY: 'auto' }}>
            {leftTab === 'zone'  && <ZoneToolbar />}
            {leftTab === 'build' && <BuildToolbar />}
            {leftTab === 'infra' && <InfraToolbar />}
          </div>
        </div>

        {/* ── Mapa (erdigunea) ── */}
        <div style={{ flex: 1, position: 'relative', overflow: 'hidden' }}>
          {error && (
            <div style={{
              position: 'absolute', top: '8px', left: '50%', transform: 'translateX(-50%)',
              background: 'rgba(244,67,54,0.9)', color: '#fff', padding: '8px 16px',
              borderRadius: 'var(--radius)', zIndex: 100, fontSize: '13px',
              display: 'flex', alignItems: 'center', gap: '8px',
            }}>
              ⚠ {error}
              <button onClick={clearError} style={{ background: 'none', color: '#fff', padding: '0 4px', fontSize: '16px' }}>×</button>
            </div>
          )}
          {viewMode === 'surface' ? <CityMapView /> : <UndergroundView />}
        </div>

        {/* ── Eskuineko panela ── */}
        <div style={{
          width: '260px', background: 'var(--color-bg-panel)',
          borderLeft: '1px solid var(--color-border)',
          display: 'flex', flexDirection: 'column',
        }}>
          {/* Tabak */}
          <div style={{ display: 'flex', flexWrap: 'wrap', borderBottom: '1px solid var(--color-border)' }}>
            {TAB_BTN('💰', 'budget', rightTab, v => setRightTab(v as RightTab))}
            {TAB_BTN('📋', 'ordinance', rightTab, v => setRightTab(v as RightTab))}
            {TAB_BTN('🌪', 'disaster', rightTab, v => setRightTab(v as RightTab))}
            {TAB_BTN('🤖', 'rival', rightTab, v => setRightTab(v as RightTab))}
            {TAB_BTN('🗺', 'overlay', rightTab, v => setRightTab(v as RightTab))}
          </div>
          <div style={{ flex: 1, overflowY: 'auto' }}>
            {rightTab === 'budget'    && <BudgetPanel />}
            {rightTab === 'ordinance' && <OrdinancePanel />}
            {rightTab === 'disaster'  && <DisasterPanel />}
            {rightTab === 'rival'     && <RivalCityView />}
            {rightTab === 'overlay'   && <DataOverlaySelector />}
          </div>
        </div>
      </div>

      {/* AI Turn Viewer gainjarria */}
      {aiTurnPlaying && <AITurnViewer onClose={() => setAiTurnPlaying(false)} />}

      {/* Newspaper modal (urtarrileko lehena) */}
      {newspaper && <NewspaperModal result={newspaper} onClose={() => setNewspaper(null)} />}

      {/* Cheat Console gainjarria */}
      {showCheat && <CheatConsole onClose={() => setShowCheat(false)} />}
    </div>
  );
}
