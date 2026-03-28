const BASE = import.meta.env.VITE_API_URL;
const KEY  = import.meta.env.VITE_API_KEY;

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': KEY,
      ...options.headers,
    },
  });
  const json = await res.json();
  if (!json.success) throw new Error(json.error?.message || 'Request failed');
  return json;
}

export const api = {
  // Patients
  getPatients:    ()         => request('/api/patients'),
  getPatient:     (id)       => request(`/api/patients/${id}`),
  getPatientCtx:  (id)       => request(`/api/patients/${id}/context`),
  searchPatient:  (phone)    => request(`/api/patients/search?phone=${encodeURIComponent(phone)}`),
  createPatient:  (body)     => request('/api/patients',    { method: 'POST', body: JSON.stringify(body) }),
  updatePatient:  (id, body) => request(`/api/patients/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),

  // Treatments
  getTreatments:  (patientId) => request(`/api/treatments?patient_id=${patientId}`),
  getTreatment:   (id)        => request(`/api/treatments/${id}`),
  createTreatment:(body)      => request('/api/treatments', { method: 'POST', body: JSON.stringify(body) }),
  updateTreatment:(id, body)  => request(`/api/treatments/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),

  // Payments
  getPayments:    (patientId) => request(`/api/payments?patient_id=${patientId}`),
  getBalance:     (patientId) => request(`/api/payments/${patientId}/balance`),
  createPayment:  (body)      => request('/api/payments', { method: 'POST', body: JSON.stringify(body) }),

  // Appointments
  getTodayAppts:  (doctorId)  => request(`/api/appointments/today?doctor_id=${doctorId}`),
  getAppointments:(params)    => request(`/api/appointments?${new URLSearchParams(params)}`),
  getAppointment: (id)        => request(`/api/appointments/${id}`),
  createAppt:     (body)      => request('/api/appointments', { method: 'POST', body: JSON.stringify(body) }),
  updateAppt:     (id, body)  => request(`/api/appointments/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  cancelAppt:     (id)        => request(`/api/appointments/${id}`, { method: 'DELETE' }),

  // Doctors
  getDoctors:     ()          => request('/api/doctors'),
  getDoctor:      (id)        => request(`/api/doctors/${id}`),
  getDoctorSched: (id, date)  => request(`/api/doctors/${id}/schedule?date=${date}`),
};
