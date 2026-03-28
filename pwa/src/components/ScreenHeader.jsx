import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function ScreenHeader({ title, backAction, rightAction }) {
  const navigate = useNavigate();

  return (
    <header style={{
      background: 'var(--primary)',
      color: '#fff',
      padding: '12px 16px',
      display: 'flex',
      alignItems: 'center',
      gap: 12,
      paddingTop: 'max(12px, env(safe-area-inset-top))',
      flexShrink: 0,
    }}>
      {backAction !== false && (
        <button
          onClick={backAction || (() => navigate(-1))}
          style={{ background: 'none', border: 'none', color: '#fff', fontSize: 22, lineHeight: 1, padding: '0 4px' }}
          aria-label="Back"
        >
          ←
        </button>
      )}
      <h1 style={{ flex: 1, fontSize: 18, fontWeight: 700, margin: 0 }}>{title}</h1>
      {rightAction && (
        <div style={{ marginLeft: 'auto' }}>{rightAction}</div>
      )}
    </header>
  );
}
