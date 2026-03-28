const express = require('express');
const router  = express.Router();
const db      = require('../db');
const { encrypt, decrypt } = require('../crypto');

function decryptDoctor(d) {
  return {
    id:          d.id,
    created_at:  d.created_at,
    name:        decrypt(d.name_enc),
    phone:       decrypt(d.phone_enc),
    email:       decrypt(d.email_enc),
    speciality:  d.speciality,
    is_visiting: d.is_visiting,
    is_active:   d.is_active,
  };
}

// GET /api/doctors
router.get('/', async (req, res) => {
  try {
    const { data, error } = await db.from('doctors').select('*').eq('is_active', true).order('created_at');
    if (error) throw error;
    res.json({ success: true, data: data.map(decryptDoctor), meta: { count: data.length } });
  } catch (err) {
    res.status(500).json({ success: false, error: { code: 'SERVER_ERROR', message: err.message } });
  }
});

// GET /api/doctors/:id
router.get('/:id', async (req, res) => {
  try {
    const { data, error } = await db.from('doctors').select('*').eq('id', req.params.id).single();
    if (error || !data) return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Doctor not found' } });
    res.json({ success: true, data: decryptDoctor(data) });
  } catch (err) {
    res.status(500).json({ success: false, error: { code: 'SERVER_ERROR', message: err.message } });
  }
});

// GET /api/doctors/:id/schedule?date=YYYY-MM-DD
router.get('/:id/schedule', async (req, res) => {
  try {
    const { date } = req.query;
    const targetDate = date || new Date().toISOString().split('T')[0];
    const start = `${targetDate}T00:00:00.000Z`;
    const end   = `${targetDate}T23:59:59.999Z`;

    const { data, error } = await db
      .from('appointments')
      .select('*, patients(name_enc, phone_enc)')
      .eq('doctor_id', req.params.id)
      .gte('scheduled_at', start)
      .lte('scheduled_at', end)
      .order('scheduled_at');

    if (error) throw error;

    const appointments = data.map(a => ({
      id:           a.id,
      scheduled_at: a.scheduled_at,
      duration_mins: a.duration_mins,
      type:         a.type,
      status:       a.status,
      notes:        decrypt(a.notes_enc),
      patient_name: a.patients ? decrypt(a.patients.name_enc) : null,
      patient_phone: a.patients ? decrypt(a.patients.phone_enc) : null,
    }));

    res.json({ success: true, data: appointments, meta: { count: appointments.length } });
  } catch (err) {
    res.status(500).json({ success: false, error: { code: 'SERVER_ERROR', message: err.message } });
  }
});

// POST /api/doctors
router.post('/', async (req, res) => {
  try {
    const { name, phone, email, speciality, is_visiting } = req.body;
    if (!name || !speciality) return res.status(400).json({ success: false, error: { code: 'BAD_REQUEST', message: 'name and speciality are required' } });

    const row = {
      name_enc:    encrypt(name),
      phone_enc:   encrypt(phone),
      email_enc:   encrypt(email),
      speciality,
      is_visiting: is_visiting || false,
    };

    const { data, error } = await db.from('doctors').insert(row).select().single();
    if (error) throw error;
    res.status(201).json({ success: true, data: decryptDoctor(data) });
  } catch (err) {
    res.status(500).json({ success: false, error: { code: 'SERVER_ERROR', message: err.message } });
  }
});

// PATCH /api/doctors/:id
router.patch('/:id', async (req, res) => {
  try {
    const updates = {};
    const { name, phone, email, speciality, is_visiting, is_active } = req.body;

    if (name !== undefined)        updates.name_enc    = encrypt(name);
    if (phone !== undefined)       updates.phone_enc   = encrypt(phone);
    if (email !== undefined)       updates.email_enc   = encrypt(email);
    if (speciality !== undefined)  updates.speciality  = speciality;
    if (is_visiting !== undefined) updates.is_visiting = is_visiting;
    if (is_active !== undefined)   updates.is_active   = is_active;

    const { data, error } = await db.from('doctors').update(updates).eq('id', req.params.id).select().single();
    if (error) throw error;
    res.json({ success: true, data: decryptDoctor(data) });
  } catch (err) {
    res.status(500).json({ success: false, error: { code: 'SERVER_ERROR', message: err.message } });
  }
});

module.exports = router;
