import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import ScreenHeader from '../../components/ScreenHeader';
import FormField    from '../../components/FormField';
import ErrorBanner  from '../../components/ErrorBanner';
import { useAppointmentStore } from '../../store/appointmentStore';
import { useDoctorStore }      from '../../store/doctorStore';
import { usePatientStore }     from '../../store/patientStore';

export default function AddAppointment() {
  const navigate  = useNavigate();
  const location  = useLocation();
  const state     = location.state || {};
  const { createAppt }     = useAppointmentStore();
  const { doctors, fetchDoctors, primaryDoctor } = useDoctorStore();
  const { patients, fetchPatients } = usePatientStore();
  const [saving, setSaving] = useState(false);
  const [error, setError]   = useState(null);
  const [form, setForm]     = useState({
    patient_id:   state.patient_id || '',
    doctor_id:    '',
    scheduled_at: '',
    duration_mins:'30',
    type:         'follow-up',
    notes:        '',
  });

  useEffect(() => {
    Promise.all([fetchDoctors(), fetchPatients()]).then(([{ primary }]) => {
      if (primary) setForm(f => ({ ...f, doctor_id: primary.id }));
    });
  }, []);

  function set(field) { return val => setForm(f => ({ ...f, [field]: val })); }

  async function submit(e) {
    e.preventDefault();
    if (!form.patient_id || !form.doctor_id || !form.scheduled_at)
      return setError('Patient, doctor, and time are required.');
    setSaving(true);
    setError(null);
    try {
      const appt = await createAppt({
        patient_id:    form.patient_id,
        doctor_id:     form.doctor_id,
        scheduled_at:  new Date(form.scheduled_at).toISOString(),
        duration_mins: Number(form.duration_mins),
        type:          form.type,
        notes:         form.notes || undefined,
      });
      navigate(`/appointments/${appt.id}`, { replace: true });
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  }

  const patientOptions = patients.map(p => ({ value: p.id, label: p.name }));
  const doctorOptions  = doctors.map(d => ({ value: d.id, label: d.name }));

  return (
    <div className="screen">
      <ScreenHeader title="Add Appointment" />
      <div className="screen-body">
        {error && <ErrorBanner message={error} />}
        <form onSubmit={submit}>
          <FormField label="Patient"  value={form.patient_id}   onChange={set('patient_id')}   type="select" options={patientOptions}  required />
          <FormField label="Doctor"   value={form.doctor_id}    onChange={set('doctor_id')}    type="select" options={doctorOptions}   required />
          <FormField label="Date & Time" value={form.scheduled_at} onChange={set('scheduled_at')} type="datetime-local" required />
          <FormField label="Duration (min)" value={form.duration_mins} onChange={set('duration_mins')} type="number" />
          <FormField label="Type"     value={form.type}         onChange={set('type')}         type="select" options={[
            { value: 'first-visit',  label: 'First Visit' },
            { value: 'follow-up',    label: 'Follow-up' },
            { value: 'procedure',    label: 'Procedure' },
            { value: 'consultation', label: 'Consultation' },
          ]} />
          <FormField label="Notes"    value={form.notes}        onChange={set('notes')}        type="textarea" placeholder="Optional..." />
          <button type="submit" className="btn btn-primary btn-full" disabled={saving}>
            {saving ? 'Saving...' : 'Book Appointment'}
          </button>
        </form>
      </div>
    </div>
  );
}
