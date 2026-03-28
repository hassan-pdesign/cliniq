import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import ScreenHeader   from '../../components/ScreenHeader';
import StatusChip     from '../../components/StatusChip';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorBanner    from '../../components/ErrorBanner';
import { useAppointmentStore } from '../../store/appointmentStore';

export default function AppointmentDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { selected, fetchAppointment, updateAppt, cancelAppt } = useAppointmentStore();
  const [loading, setLoading]   = useState(true);
  const [acting, setActing]     = useState(false);
  const [error, setError]       = useState(null);
  const [noteInput, setNoteInput] = useState('');
  const [showNote, setShowNote] = useState(false);

  async function load() {
    setLoading(true);
    try { const a = await fetchAppointment(id); setNoteInput(a.notes || ''); }
    catch (e) { setError(e.message); }
    finally { setLoading(false); }
  }

  useEffect(() => { load(); }, [id]);

  async function action(status) {
    setActing(true);
    try { await updateAppt(id, { status }); await load(); }
    catch (e) { setError(e.message); }
    finally { setActing(false); }
  }

  async function saveNote() {
    setActing(true);
    try { await updateAppt(id, { notes: noteInput }); setShowNote(false); }
    catch (e) { setError(e.message); }
    finally { setActing(false); }
  }

  async function doCancel() {
    if (!confirm('Cancel this appointment?')) return;
    setActing(true);
    try { await cancelAppt(id); navigate(-1); }
    catch (e) { setError(e.message); setActing(false); }
  }

  if (loading) return <div className="screen"><LoadingSpinner /></div>;

  const a = selected;
  if (!a) return <div className="screen"><ErrorBanner message="Appointment not found." /></div>;

  const isDone = ['completed', 'cancelled', 'no-show'].includes(a.status);

  return (
    <div className="screen">
      <ScreenHeader title="Appointment" />
      <div className="screen-body">
        {error && <ErrorBanner message={error} onRetry={load} />}

        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
            <span style={{ fontWeight: 700, fontSize: 16 }}>
              {format(new Date(a.scheduled_at), 'EEEE, d MMM · h:mm a')}
            </span>
            <StatusChip status={a.status} />
          </div>
          <div style={{ fontWeight: 600, fontSize: 15, marginBottom: 4 }}>{a.patient_name}</div>
          <div style={{ color: 'var(--text-muted)', fontSize: 13 }}>
            {a.type} · {a.duration_mins} min
          </div>
          {a.notes && <div style={{ marginTop: 12, fontSize: 14, background: '#F4F6F8', borderRadius: 8, padding: 10 }}>{a.notes}</div>}
        </div>

        {/* Quick actions */}
        {!isDone && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <button className="btn btn-primary btn-full" onClick={() => action('completed')} disabled={acting}>
              ✓ Mark Completed
            </button>
            <button className="btn btn-ghost btn-full" onClick={() => action('no-show')} disabled={acting}>
              No-show
            </button>
            <button className="btn btn-ghost btn-full" onClick={() => setShowNote(v => !v)} disabled={acting}>
              + Add Note
            </button>
            <button className="btn btn-danger btn-full" onClick={doCancel} disabled={acting}>
              Cancel Appointment
            </button>
          </div>
        )}

        {showNote && (
          <div className="card" style={{ marginTop: 12 }}>
            <textarea
              value={noteInput}
              onChange={e => setNoteInput(e.target.value)}
              rows={3}
              style={{ width: '100%', border: '1.5px solid #D5D8DC', borderRadius: 8, padding: 10, fontSize: 14 }}
              placeholder="Add a note..."
            />
            <button className="btn btn-primary btn-full" onClick={saveNote} disabled={acting} style={{ marginTop: 8 }}>
              Save Note
            </button>
          </div>
        )}

        {/* Patient link */}
        <button
          onClick={() => navigate(`/patients/${a.patient_id}`)}
          className="btn btn-ghost btn-full"
          style={{ marginTop: 12 }}
        >
          View Patient →
        </button>
      </div>
    </div>
  );
}
