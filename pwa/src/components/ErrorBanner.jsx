import React from 'react';

export default function ErrorBanner({ message, onRetry }) {
  return (
    <div style={{
      background: '#FADBD8',
      color: 'var(--danger)',
      borderRadius: 8,
      padding: '12px 16px',
      margin: '8px 0',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      fontSize: 14,
    }}>
      <span>{message}</span>
      {onRetry && (
        <button
          onClick={onRetry}
          style={{ background: 'none', border: 'none', color: 'var(--danger)', fontWeight: 700, fontSize: 13 }}
        >
          Retry
        </button>
      )}
    </div>
  );
}
