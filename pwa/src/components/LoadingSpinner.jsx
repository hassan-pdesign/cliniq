import React from 'react';

export default function LoadingSpinner({ inline }) {
  if (inline) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: 24 }}>
        <div style={{
          width: 28, height: 28,
          border: '3px solid #D5D8DC',
          borderTop: '3px solid var(--accent)',
          borderRadius: '50%',
          animation: 'spin 0.7s linear infinite',
        }} />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  return (
    <div style={{
      position: 'fixed', inset: 0,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'rgba(244,246,248,0.85)',
      zIndex: 999,
    }}>
      <div style={{
        width: 40, height: 40,
        border: '4px solid #D5D8DC',
        borderTop: '4px solid var(--accent)',
        borderRadius: '50%',
        animation: 'spin 0.7s linear infinite',
      }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
