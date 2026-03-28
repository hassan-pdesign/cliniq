import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import ScreenHeader from '../../components/ScreenHeader';
import FormField    from '../../components/FormField';
import ErrorBanner  from '../../components/ErrorBanner';
import { usePatientStore } from '../../store/patientStore';
import { useDoctorStore }  from '../../store/doctorStore';

export default function AddPatient() {
  const navigate = useNavigate();
  const { createPatient } = usePatientStore();
  const { doctors, fetchDoctors } = useDoctorStore();
  const [saving, setSaving] = useState(false);
  const [error, setError]   = useState(null);
  const [form, setForm]     = useState({
    name: '', phone: '', dob: '', gender: '',
    email: '', referring_doctor_id: '', referring_source: '', notes: '',
  });

  useEffect(() => { fetchDoctors(); }, []);

  function set(field) { return val => setForm(f => ({ ...f, [field]: val })); }

  async function submit(e) {
    e.preventDefault();
    if (!form.name || !form.phone) return setError('Name and phone are required.');
    setSaving(true);
    setError(null);
    try {
      const patient = await createPatient({
        name:                 form.name,
        phone:                form.phone,
        dob:                  form.dob || undefined,
        gender:               form.gender || undefined,
        email:                form.email || undefined,
        referring_doctor_id:  form.referring_doctor_id || undefined,
        referring_source:     form.referring_source || undefined,
        notes:                form.notes || undefined,
      });
      navigate(`/patients/${patient.id}`, { replace: true });
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  }

  const doctorOptions = doctors.map(d => ({ value: d.id, label: d.name }));

  return (
    <div className="screen">
      <ScreenHeader title="Add Patient" />
      <div className="screen-body">
        {error && <ErrorBanner message={error} />}
        <form onSubmit={submit}>
          <FormField label="Full Name"    value={form.name}    onChange={set('name')}    required placeholder="e.g. Priya Ramesh" />
          <FormField label="Phone"        value={form.phone}   onChange={set('phone')}   required type="tel" placeholder="+91 98400 00000" />
          <FormField label="Date of Birth" value={form.dob}   onChange={set('dob')}     type="date" />
          <FormField label="Gender"       value={form.gender}  onChange={set('gender')}  type="select" options={[{ value: 'male', label: 'Male' }, { value: 'female', label: 'Female' }, { value: 'other', label: 'Other' }]} />
          <FormField label="Email"        value={form.email}   onChange={set('email')}   type="email" placeholder="optional" />
          <FormField label="Referred by Doctor" value={form.referring_doctor_id} onChange={set('referring_doctor_id')} type="select" options={doctorOptions} />
          <FormField label="Referral Source" value={form.referring_source} onChange={set('referring_source')} placeholder="e.g. Google, Friend" />
          <FormField label="Notes"        value={form.notes}   onChange={set('notes')}   type="textarea" placeholder="Any relevant notes..." />
          <button type="submit" className="btn btn-primary btn-full" disabled={saving}>
            {saving ? 'Saving...' : 'Save Patient'}
          </button>
        </form>
      </div>
    </div>
  );
}
