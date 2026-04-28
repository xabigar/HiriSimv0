import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function LandingPage() {
  const navigate = useNavigate();

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #0a0a1a 0%, #1a1a3e 50%, #0a1a2e 100%)',
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Hiri silueta */}
      <div style={{
        position: 'absolute', bottom: 0, left: 0, right: 0, height: '180px',
        display: 'flex', alignItems: 'flex-end', gap: '3px',
        padding: '0 10%', pointerEvents: 'none',
      }}>
        {[45,62,80,55,100,72,90,58,76,65,48,84,62,52,70,44,88,60,50,68].map((h, i) => (
          <div key={i} style={{
            flex: 1, height: `${h}px`,
            background: i % 3 === 0 ? '#1a3060' : i % 3 === 1 ? '#162850' : '#0f2040',
            borderTop: '2px solid #2a4a80', opacity: 0.7,
          }} />
        ))}
      </div>

      <div style={{ textAlign: 'center', zIndex: 1, padding: '20px' }}>
        <div style={{ fontSize: '13px', letterSpacing: '6px', color: '#8a9bb5',
          textTransform: 'uppercase', marginBottom: '14px' }}>
          Hiri Eraikuntza Estrategia Jokoa
        </div>

        <h1 style={{
          fontSize: '80px', fontWeight: 900, margin: '0 0 10px',
          background: 'linear-gradient(135deg, #4caf50, #2196f3, #e94560)',
          WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', lineHeight: 1,
        }}>SimHiri</h1>

        <p style={{ color: '#8a9bb5', fontSize: '16px', maxWidth: '460px',
          margin: '0 auto 42px', lineHeight: 1.7 }}>
          Eraiki hiri bikaina. Lehiatu AA-ren kontra biztanleria, ekonomia
          eta hondamendi sistemarekin.
        </p>

        <div style={{ display: 'flex', gap: '14px', justifyContent: 'center' }}>
          <button className="btn-primary" style={{ fontSize: '16px', padding: '14px 36px' }}
            onClick={() => navigate('/login')}>🏙️ Hasi Jokoa</button>
          <button className="btn-secondary" style={{ fontSize: '16px', padding: '14px 36px' }}
            onClick={() => navigate('/register')}>📝 Erregistratu</button>
        </div>

        <div style={{ marginTop: '56px', display: 'flex', gap: '36px',
          justifyContent: 'center', flexWrap: 'wrap', color: '#8a9bb5', fontSize: '13px' }}>
          {[['🏗️','Zona sistema'], ['⚡','Energia & Ura'], ['🌪️','Hondamendiak'], ['🤖','AA aurkaria']].map(([icon, text]) => (
            <div key={text} style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '26px', marginBottom: '6px' }}>{icon}</div>
              <div>{text}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
