import React from 'react';

export default function EmptyState({ icon, title, message, action }) {
  return (
    <div style={{ textAlign: 'center', padding: '48px 24px' }}>
      {icon && <div style={{ fontSize: 48, marginBottom: 16 }}>{icon}</div>}
      <div style={{ fontWeight: 700, fontSize: 17, marginBottom: 8 }}>{title}</div>
      {message && <div style={{ color: 'var(--text-muted)', fontSize: 14, marginBottom: 20 }}>{message}</div>}
      {action && action}
    </div>
  );
}
