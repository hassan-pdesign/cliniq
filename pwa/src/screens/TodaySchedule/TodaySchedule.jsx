import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import ScreenHeader    from '../../components/ScreenHeader';
import AppointmentCard from '../../components/AppointmentCard';
import LoadingSpinner  from '../../components/LoadingSpinner';
import EmptyState      from '../../components/EmptyState';
import ErrorBanner     from '../../components/ErrorBanner';
import { useAppointmentStore } from '../../store/appointmentStore';
import { useDoctorStore }      from '../../store/doctorStore';

export default function TodaySchedule() {
  const navigate      = useNavigate();
  const { todayAppts, fetchToday } = useAppointmentStore();
  const { primaryDoctor, fetchDoctors } = useDoctorStore();
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const { primary } = await fetchDoctors();
      await fetchToday(primary?.id);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  const today = format(new Date(), 'EEEE, d MMMM yyyy');

  return (
    <div className="screen">
      <ScreenHeader
        title="Today's Schedule"
        backAction={false}
        rightAction={
          <button
            onClick={() => navigate('/appointments/new')}
            style={{ background: 'rgba(255,255,255,0.2)', border: 'none', color: '#fff', borderRadius: 8, padding: '6px 12px', fontWeight: 600, fontSize: 13 }}
          >
            + Add
          </button>
        }
      />
      <div className="screen-body">
        <div style={{ color: 'var(--text-muted)', fontSize: 13, marginBottom: 16, fontWeight: 500 }}>{today}</div>
        {error && <ErrorBanner message={error} onRetry={load} />}
        {loading ? (
          <LoadingSpinner inline />
        ) : todayAppts.length === 0 ? (
          <EmptyState icon="📅" title="No appointments today" message="Schedule a new appointment to get started." action={
            <button className="btn btn-primary" onClick={() => navigate('/appointments/new')}>+ New Appointment</button>
          } />
        ) : (
          todayAppts.map(a => (
            <AppointmentCard key={a.id} appointment={a} onTap={() => navigate(`/appointments/${a.id}`)} />
          ))
        )}
      </div>
    </div>
  );
}
