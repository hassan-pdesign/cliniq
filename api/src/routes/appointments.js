const express = require('express');
const router  = express.Router();
const db      = require('../db');
const { encrypt, decrypt } = require('../crypto');

function decryptAppointment(a, patient) {
  return {
    id:            a.id,
    created_at:    a.created_at,
    patient_id:    a.patient_id,
    doctor_id:     a.doctor_id,
    scheduled_at:  a.scheduled_at,
    duration_mins: a.duration_mins,
    type:          a.type,
    status:        a.status,
    notes:         decrypt(a.notes_enc),
    reminder_sent: a.reminder_sent,
    patient_name:  patient ? decrypt(patient.name_enc) : null,
    patient_phone: patient ? decrypt(patient.phone_enc) : null,
  };
}

// GET /api/appointments/today?doctor_id=:id
router.get('/today', async (req, res) => {
  try {
    const { doctor_id } = req.query;
    const today = new Date().toISOString().split('T')[0];
    const start = `${today}T00:00:00.000Z`;
    const end   = `${today}T23:59:59.999Z`;

    let query = db
      .from('appointments')
      .select('*, patients(name_enc, phone_enc)')
      .gte('scheduled_at', start)
      .lte('scheduled_at', end)
      .order('scheduled_at');

    if (doctor_id) query = query.eq('doctor_id', doctor_id);

    const { data, error } = await query;
    if (error) throw error;

    const appointments = data.map(a => decryptAppointment(a, a.patients));
    res.json({ success: true, data: appointments, meta: { count: appointments.length, date: today } });
  } catch (err) {
    res.status(500).json({ success: false, error: { code: 'SERVER_ERROR', message: err.message } });
  }
});

// GET /api/appointments?doctor_id=:id&date=:YYYY-MM-DD  OR  ?patient_id=:id
router.get('/', async (req, res) => {
  try {
    const { doctor_id, patient_id, date } = req.query;

    let query = db
      .from('appointments')
      .select('*, patients(name_enc, phone_enc)')
      .order('scheduled_at');

    if (doctor_id) query = query.eq('doctor_id', doctor_id);
    if (patient_id) query = query.eq('patient_id', patient_id);
    if (date) {
      query = query
        .gte('scheduled_at', `${date}T00:00:00.000Z`)
        .lte('scheduled_at', `${date}T23:59:59.999Z`);
    }

    const { data, error } = await query;
    if (error) throw error;

    const appointments = data.map(a => decryptAppointment(a, a.patients));
    res.json({ success: true, data: appointments, meta: { count: appointments.length } });
  } catch (err) {
    res.status(500).json({ success: false, error: { code: 'SERVER_ERROR', message: err.message } });
  }
});

// GET /api/appointments/:id
router.get('/:id', async (req, res) => {
  try {
    const { data, error } = await db
      .from('appointments')
      .select('*, patients(name_enc, phone_enc)')
      .eq('id', req.params.id)
      .single();

    if (error || !data) return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Appointment not found' } });
    res.json({ success: true, data: decryptAppointment(data, data.patients) });
  } catch (err) {
    res.status(500).json({ success: false, error: { code: 'SERVER_ERROR', message: err.message } });
  }
});

// POST /api/appointments
router.post('/', async (req, res) => {
  try {
    const { patient_id, doctor_id, scheduled_at, duration_mins, type, notes } = req.body;
    if (!patient_id || !doctor_id || !scheduled_at)
      return res.status(400).json({ success: false, error: { code: 'BAD_REQUEST', message: 'patient_id, doctor_id, and scheduled_at are required' } });

    const row = {
      patient_id,
      doctor_id,
      scheduled_at,
      duration_mins: duration_mins || 30,
      type:          type || 'follow-up',
      status:        'scheduled',
      notes_enc:     encrypt(notes),
    };

    const { data, error } = await db.from('appointments').insert(row).select('*, patients(name_enc, phone_enc)').single();
    if (error) throw error;
    res.status(201).json({ success: true, data: decryptAppointment(data, data.patients) });
  } catch (err) {
    res.status(500).json({ success: false, error: { code: 'SERVER_ERROR', message: err.message } });
  }
});

// PATCH /api/appointments/:id
router.patch('/:id', async (req, res) => {
  try {
    const updates = {};
    const { status, notes, scheduled_at, duration_mins, type, reminder_sent } = req.body;

    if (status !== undefined)        updates.status        = status;
    if (notes !== undefined)         updates.notes_enc     = encrypt(notes);
    if (scheduled_at !== undefined)  updates.scheduled_at  = scheduled_at;
    if (duration_mins !== undefined) updates.duration_mins = duration_mins;
    if (type !== undefined)          updates.type          = type;
    if (reminder_sent !== undefined) updates.reminder_sent = reminder_sent;

    const { data, error } = await db
      .from('appointments')
      .update(updates)
      .eq('id', req.params.id)
      .select('*, patients(name_enc, phone_enc)')
      .single();

    if (error) throw error;
    res.json({ success: true, data: decryptAppointment(data, data.patients) });
  } catch (err) {
    res.status(500).json({ success: false, error: { code: 'SERVER_ERROR', message: err.message } });
  }
});

// DELETE /api/appointments/:id — soft delete (cancel)
router.delete('/:id', async (req, res) => {
  try {
    const { data, error } = await db
      .from('appointments')
      .update({ status: 'cancelled' })
      .eq('id', req.params.id)
      .select()
      .single();

    if (error) throw error;
    res.json({ success: true, data: { id: data.id, status: data.status } });
  } catch (err) {
    res.status(500).json({ success: false, error: { code: 'SERVER_ERROR', message: err.message } });
  }
});

module.exports = router;
