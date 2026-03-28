import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { format, addDays, startOfWeek, isSameDay } from 'date-fns';
import ScreenHeader    from '../../components/ScreenHeader';
import AppointmentCard from '../../components/AppointmentCard';
import LoadingSpinner  from '../../components/LoadingSpinner';
import EmptyState      from '../../components/EmptyState';
import ErrorBanner     from '../../components/ErrorBanner';
import { useDoctorStore }      from '../../store/doctorStore';
import { api } from '../../api/client';

export default function DoctorSchedule() {
  const navigate = useNavigate();
  const { primaryDoctor, fetchDoctors } = useDoctorStore();
  const [selectedDay, setSelectedDay] = useState(new Date());
  const [appts, setAppts]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]   = useState(null);

  const weekStart = startOfWeek(new Date(), { weekStartsOn: 1 });
  const weekDays  = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

  async function loadDoctor() {
    const { primary } = await fetchDoctors();
    return primary;
  }

  async function loadAppts(doctor, date) {
    if (!doctor) return;
    setLoading(true);
    setError(null);
    try {
      const dateStr = format(date, 'yyyy-MM-dd');
      const res = await api.getDoctorSched(doctor.id, dateStr);
      setAppts(res.data);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDoctor().then(doc => loadAppts(doc, selectedDay));
  }, []);

  useEffect(() => {
    if (primaryDoctor) loadAppts(primaryDoctor, selectedDay);
  }, [selectedDay]);

  return (
    <div className="screen">
      <ScreenHeader
        title="Schedule"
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

      {/* Week strip */}
      <div style={{ background: 'var(--primary)', padding: '8px 8px 16px', overflowX: 'auto', flexShrink: 0 }}>
        <div style={{ display: 'flex', gap: 6, minWidth: 'max-content' }}>
          {weekDays.map(day => {
            const active = isSameDay(day, selectedDay);
            return (
              <button
                key={day.toISOString()}
                onClick={() => setSelectedDay(day)}
                style={{
                  background: active ? '#fff' : 'rgba(255,255,255,0.15)',
                  border: 'none',
                  borderRadius: 10,
                  padding: '8px 14px',
                  color: active ? 'var(--primary)' : '#fff',
                  fontWeight: active ? 700 : 400,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 2,
                  cursor: 'pointer',
                  minWidth: 48,
                }}
              >
                <span style={{ fontSize: 11 }}>{format(day, 'EEE')}</span>
                <span style={{ fontSize: 16, fontWeight: 700 }}>{format(day, 'd')}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="screen-body">
        <div style={{ color: 'var(--text-muted)', fontSize: 13, fontWeight: 500, marginBottom: 12 }}>
          {format(selectedDay, 'EEEE, d MMMM yyyy')}
        </div>
        {error && <ErrorBanner message={error} onRetry={() => loadAppts(primaryDoctor, selectedDay)} />}
        {loading ? (
          <LoadingSpinner inline />
        ) : appts.length === 0 ? (
          <EmptyState icon="🗓" title="No appointments" message="Nothing scheduled for this day." action={
            <button className="btn btn-primary" onClick={() => navigate('/appointments/new')}>+ Book Appointment</button>
          } />
        ) : (
          appts.map(a => (
            <AppointmentCard key={a.id} appointment={a} onTap={() => navigate(`/appointments/${a.id}`)} />
          ))
        )}
      </div>
    </div>
  );
}
