import React from 'react';
import StatusChip from './StatusChip';
import { format } from 'date-fns';

const TYPE_LABEL = {
  'first-visit':  'First Visit',
  'follow-up':    'Follow-up',
  'procedure':    'Procedure',
  'consultation': 'Consultation',
};

export default function AppointmentCard({ appointment, onTap }) {
  return (
    <div className="card" onClick={onTap} style={{ cursor: 'pointer' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
        <span style={{ fontWeight: 700, fontSize: 15 }}>
          {format(new Date(appointment.scheduled_at), 'h:mm a')}
        </span>
        <StatusChip status={appointment.status} />
      </div>
      <div style={{ fontWeight: 600, marginBottom: 2 }}>{appointment.patient_name}</div>
      <div style={{ color: 'var(--text-muted)', fontSize: 13 }}>
        {TYPE_LABEL[appointment.type] || appointment.type}
        {appointment.duration_mins && ` · ${appointment.duration_mins} min`}
      </div>
    </div>
  );
}
