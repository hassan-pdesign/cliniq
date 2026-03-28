import React from 'react';
import BalanceChip from './BalanceChip';
import { format } from 'date-fns';

function maskPhone(phone) {
  if (!phone) return '';
  return phone.replace(/(\d{2})\d{6}(\d{2})/, '$1xxxxxx$2');
}

export default function PatientCard({ patient, onTap }) {
  return (
    <div className="card" onClick={onTap} style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 12 }}>
      <div style={{
        width: 44, height: 44, borderRadius: '50%',
        background: 'var(--accent)', color: '#fff',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontWeight: 700, fontSize: 18, flexShrink: 0,
      }}>
        {patient.name?.[0] || '?'}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontWeight: 600, fontSize: 15, marginBottom: 2 }}>{patient.name}</div>
        <div style={{ color: 'var(--text-muted)', fontSize: 13 }}>
          {maskPhone(patient.phone)}
          {patient.last_visit && ` · Last: ${format(new Date(patient.last_visit), 'd MMM')}`}
        </div>
      </div>
      <BalanceChip amount={patient.balance} />
    </div>
  );
}
