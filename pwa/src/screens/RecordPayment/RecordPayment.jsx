import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import ScreenHeader from '../../components/ScreenHeader';
import FormField    from '../../components/FormField';
import ErrorBanner  from '../../components/ErrorBanner';
import { usePaymentStore }  from '../../store/paymentStore';
import { usePatientStore }  from '../../store/patientStore';
import { useDoctorStore }   from '../../store/doctorStore';

export default function RecordPayment() {
  const navigate  = useNavigate();
  const location  = useLocation();
  const state     = location.state || {};
  const { createPayment } = usePaymentStore();
  const { patients, fetchPatients } = usePatientStore();
  const { primaryDoctor, fetchDoctors } = useDoctorStore();
  const [saving, setSaving] = useState(false);
  const [error, setError]   = useState(null);
  const [form, setForm]     = useState({
    patient_id:   state.patient_id || '',
    amount:       '',
    method:       'cash',
    notes:        '',
    payment_date: new Date().toISOString().split('T')[0],
  });

  useEffect(() => {
    Promise.all([fetchPatients(), fetchDoctors()]);
  }, []);

  function set(field) { return val => setForm(f => ({ ...f, [field]: val })); }

  async function submit(e) {
    e.preventDefault();
    if (!form.patient_id || !form.amount || !form.method)
      return setError('Patient, amount, and method are required.');
    setSaving(true);
    setError(null);
    try {
      const pay = await createPayment({
        patient_id:   form.patient_id,
        amount:       Number(form.amount),
        method:       form.method,
        notes:        form.notes || undefined,
        recorded_by:  primaryDoctor?.id,
        payment_date: form.payment_date,
      });
      navigate(`/patients/${form.patient_id}`, { replace: true });
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  }

  const patientOptions = patients.map(p => ({ value: p.id, label: p.name }));

  return (
    <div className="screen">
      <ScreenHeader title="Record Payment" />
      <div className="screen-body">
        {error && <ErrorBanner message={error} />}
        <form onSubmit={submit}>
          <FormField label="Patient" value={form.patient_id} onChange={set('patient_id')} type="select" options={patientOptions} required />
          <FormField label="Amount (₹)" value={form.amount} onChange={set('amount')} type="number" required placeholder="0" />
          <FormField label="Method" value={form.method} onChange={set('method')} type="select" options={[
            { value: 'cash',  label: 'Cash' },
            { value: 'card',  label: 'Card' },
            { value: 'upi',   label: 'UPI' },
            { value: 'other', label: 'Other' },
          ]} />
          <FormField label="Date" value={form.payment_date} onChange={set('payment_date')} type="date" />
          <FormField label="Notes" value={form.notes} onChange={set('notes')} type="textarea" placeholder="Optional..." />
          <button type="submit" className="btn btn-primary btn-full" disabled={saving}>
            {saving ? 'Saving...' : 'Record Payment'}
          </button>
        </form>
      </div>
    </div>
  );
}
