import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import ScreenHeader   from '../../components/ScreenHeader';
import StatusChip     from '../../components/StatusChip';
import BalanceChip    from '../../components/BalanceChip';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorBanner    from '../../components/ErrorBanner';
import { api } from '../../api/client';

const TABS = ['Timeline', 'Payments', 'Notes'];

export default function PatientDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [ctx, setCtx]       = useState(null);
  const [tab, setTab]       = useState('Timeline');
  const [loading, setLoading] = useState(true);
  const [error, setError]   = useState(null);
  const [payments, setPayments] = useState([]);
  const [treatments, setTreatments] = useState([]);
  const [appts, setAppts]   = useState([]);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const [ctxRes, payRes, txRes, apptRes] = await Promise.all([
        api.getPatientCtx(id),
        api.getPayments(id),
        api.getTreatments(id),
        api.getAppointments({ patient_id: id }),
      ]);
      setCtx(ctxRes.data);
      setPayments(payRes.data);
      setTreatments(txRes.data);
      setAppts(apptRes.data.sort((a, b) => new Date(b.scheduled_at) - new Date(a.scheduled_at)));
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, [id]);

  if (loading) return <div className="screen"><LoadingSpinner /></div>;

  const patient = ctx?.patient;
  const balance = ctx?.total_paid || 0;

  function maskPhone(p) {
    return p?.replace(/(\d{2})\d{6}(\d{2})/, '$1xxxxxx$2') || '';
  }

  return (
    <div className="screen">
      <ScreenHeader title={patient?.name || 'Patient'} />
      {error && <ErrorBanner message={error} onRetry={load} />}

      {/* Hero card */}
      <div style={{ background: 'var(--primary)', padding: '16px 16px 20px', color: '#fff', flexShrink: 0 }}>
        <div style={{ fontSize: 20, fontWeight: 700, marginBottom: 4 }}>{patient?.name}</div>
        <div style={{ opacity: 0.8, fontSize: 14, marginBottom: 12 }}>
          {maskPhone(patient?.phone)}
          {patient?.gender && ` · ${patient.gender}`}
          {patient?.dob && ` · DOB: ${format(new Date(patient.dob), 'd MMM yyyy')}`}
        </div>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <BalanceChip amount={balance} />
          <button
            onClick={() => navigate('/payments/new', { state: { patient_id: id, patient_name: patient?.name } })}
            style={{ background: 'rgba(255,255,255,0.2)', border: 'none', color: '#fff', borderRadius: 8, padding: '6px 14px', fontSize: 13, fontWeight: 600 }}
          >
            + Payment
          </button>
          <button
            onClick={() => navigate('/appointments/new', { state: { patient_id: id, patient_name: patient?.name } })}
            style={{ background: 'rgba(255,255,255,0.2)', border: 'none', color: '#fff', borderRadius: 8, padding: '6px 14px', fontSize: 13, fontWeight: 600 }}
          >
            + Appt
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', background: '#fff', borderBottom: '1px solid #E8E8E8', flexShrink: 0 }}>
        {TABS.map(t => (
          <button key={t} onClick={() => setTab(t)} style={{
            flex: 1, padding: '12px 0', border: 'none', background: 'none',
            fontWeight: tab === t ? 700 : 400,
            color: tab === t ? 'var(--accent)' : 'var(--text-muted)',
            borderBottom: tab === t ? '2px solid var(--accent)' : '2px solid transparent',
            fontSize: 14,
          }}>{t}</button>
        ))}
      </div>

      <div className="screen-body">
        {tab === 'Timeline' && (
          <>
            {treatments.map(tx => (
              <div key={tx.id} className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                  <span style={{ fontWeight: 600 }}>Treatment Plan</span>
                  <StatusChip status={tx.status} />
                </div>
                {tx.plan.map((p, i) => (
                  <div key={i} style={{ display: 'flex', gap: 10, marginBottom: 6, alignItems: 'flex-start' }}>
                    <span style={{ fontSize: 18 }}>{p.status === 'completed' ? '✅' : p.status === 'in-progress' ? '🔵' : '⬜'}</span>
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 500 }}>Phase {p.phase}: {p.procedure}</div>
                      {p.notes && <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{p.notes}</div>}
                    </div>
                  </div>
                ))}
                {tx.started_at && <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 8 }}>Started: {format(new Date(tx.started_at), 'd MMM yyyy')}</div>}
              </div>
            ))}
            <div style={{ marginTop: 8, fontWeight: 600, color: 'var(--text-muted)', fontSize: 13, marginBottom: 8 }}>APPOINTMENTS</div>
            {appts.map(a => (
              <div key={a.id} className="card" onClick={() => navigate(`/appointments/${a.id}`)} style={{ cursor: 'pointer' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ fontWeight: 600 }}>{format(new Date(a.scheduled_at), 'd MMM yyyy · h:mm a')}</span>
                  <StatusChip status={a.status} />
                </div>
                <div style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 4 }}>{a.type}</div>
              </div>
            ))}
          </>
        )}

        {tab === 'Payments' && (
          <>
            <div className="card" style={{ background: balance > 0 ? '#FEF9E7' : '#D5F5E3', border: 'none' }}>
              <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 4 }}>Total Paid</div>
              <div style={{ fontSize: 22, fontWeight: 700 }}>₹{balance.toLocaleString('en-IN')}</div>
            </div>
            {payments.map(p => (
              <div key={p.id} className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ fontWeight: 600 }}>₹{Number(p.amount).toLocaleString('en-IN')}</span>
                  <span style={{ color: 'var(--text-muted)', fontSize: 13 }}>{format(new Date(p.payment_date), 'd MMM yyyy')}</span>
                </div>
                <div style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 4, textTransform: 'capitalize' }}>{p.method}{p.notes && ` · ${p.notes}`}</div>
              </div>
            ))}
          </>
        )}

        {tab === 'Notes' && (
          <div className="card">
            <div style={{ whiteSpace: 'pre-wrap', fontSize: 14, lineHeight: 1.6 }}>{patient?.notes || 'No notes.'}</div>
          </div>
        )}
      </div>
    </div>
  );
}
