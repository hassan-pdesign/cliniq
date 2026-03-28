import React, { useEffect } from 'react';
import ScreenHeader from '../../components/ScreenHeader';
import { useDoctorStore } from '../../store/doctorStore';

export default function Settings() {
  const { primaryDoctor, fetchDoctors } = useDoctorStore();

  useEffect(() => { fetchDoctors(); }, []);

  const apiUrl = import.meta.env.VITE_API_URL;

  return (
    <div className="screen">
      <ScreenHeader title="Settings" backAction={false} />
      <div className="screen-body">
        <div style={{ fontWeight: 700, color: 'var(--text-muted)', fontSize: 12, letterSpacing: 1, marginBottom: 8 }}>DOCTOR PROFILE</div>
        <div className="card">
          <div style={{ fontWeight: 700, fontSize: 18, marginBottom: 4 }}>{primaryDoctor?.name || '—'}</div>
          <div style={{ color: 'var(--text-muted)', fontSize: 14 }}>{primaryDoctor?.speciality}</div>
          {primaryDoctor?.phone && <div style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 4 }}>{primaryDoctor.phone}</div>}
        </div>

        <div style={{ fontWeight: 700, color: 'var(--text-muted)', fontSize: 12, letterSpacing: 1, marginBottom: 8, marginTop: 20 }}>API CONFIGURATION</div>
        <div className="card">
          <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 4 }}>API URL</div>
          <div style={{ fontSize: 14, fontFamily: 'monospace', wordBreak: 'break-all' }}>{apiUrl}</div>
        </div>

        <div style={{ fontWeight: 700, color: 'var(--text-muted)', fontSize: 12, letterSpacing: 1, marginBottom: 8, marginTop: 20 }}>ABOUT</div>
        <div className="card">
          <div style={{ fontWeight: 600, marginBottom: 4 }}>CLINIQ</div>
          <div style={{ color: 'var(--text-muted)', fontSize: 13 }}>v1.0.0 · Clinic management system</div>
          <div style={{ color: 'var(--text-muted)', fontSize: 12, marginTop: 8 }}>
            All patient data is encrypted end-to-end using AES-256-GCM before storage.
          </div>
        </div>
      </div>
    </div>
  );
}
