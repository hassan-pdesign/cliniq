const express = require('express');
const router  = express.Router();
const db      = require('../db');
const { encrypt, decrypt, hashPhone } = require('../crypto');

function decryptPatient(p) {
  return {
    id:                  p.id,
    created_at:          p.created_at,
    name:                decrypt(p.name_enc),
    dob:                 decrypt(p.dob_enc),
    phone:               decrypt(p.phone_enc),
    email:               decrypt(p.email_enc),
    gender:              p.gender,
    referring_doctor_id: p.referring_doctor_id,
    referring_source:    decrypt(p.referring_source_enc),
    notes:               decrypt(p.notes_enc),
    is_active:           p.is_active,
  };
}

// GET /api/patients — list all active patients
router.get('/', async (req, res) => {
  try {
    const { data, error } = await db
      .from('patients')
      .select('*, appointments(scheduled_at, status), payments(amount)')
      .eq('is_active', true)
      .order('created_at', { ascending: false });

    if (error) throw error;

    const patients = data.map(p => {
      const totalPaid = (p.payments || []).reduce((s, pay) => s + Number(pay.amount), 0);
      const lastAppt  = (p.appointments || [])
        .filter(a => a.status === 'completed')
        .sort((a, b) => new Date(b.scheduled_at) - new Date(a.scheduled_at))[0];
      return {
        id:             p.id,
        name:           decrypt(p.name_enc),
        phone:          decrypt(p.phone_enc),
        gender:         p.gender,
        is_active:      p.is_active,
        balance:        totalPaid,
        last_visit:     lastAppt ? lastAppt.scheduled_at : null,
      };
    });

    res.json({ success: true, data: patients, meta: { count: patients.length } });
  } catch (err) {
    res.status(500).json({ success: false, error: { code: 'SERVER_ERROR', message: err.message } });
  }
});

// GET /api/patients/search?phone=:rawPhone
router.get('/search', async (req, res) => {
  try {
    const { phone } = req.query;
    if (!phone) return res.status(400).json({ success: false, error: { code: 'BAD_REQUEST', message: 'phone is required' } });

    const hash = hashPhone(phone);
    const { data, error } = await db.from('patients').select('*').eq('phone_hash', hash).eq('is_active', true);
    if (error) throw error;

    res.json({ success: true, data: data.map(decryptPatient), meta: { count: data.length } });
  } catch (err) {
    res.status(500).json({ success: false, error: { code: 'SERVER_ERROR', message: err.message } });
  }
});

// GET /api/patients/:id
router.get('/:id', async (req, res) => {
  try {
    const { data, error } = await db.from('patients').select('*').eq('id', req.params.id).single();
    if (error || !data) return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Patient not found' } });

    // Balance
    const { data: pays } = await db.from('payments').select('amount').eq('patient_id', req.params.id);
    const totalPaid = (pays || []).reduce((s, p) => s + Number(p.amount), 0);

    res.json({ success: true, data: { ...decryptPatient(data), total_paid: totalPaid } });
  } catch (err) {
    res.status(500).json({ success: false, error: { code: 'SERVER_ERROR', message: err.message } });
  }
});

// GET /api/patients/:id/context — AI context packet
router.get('/:id/context', async (req, res) => {
  try {
    const { id } = req.params;

    const [patientRes, treatmentsRes, paymentsRes, apptRes] = await Promise.all([
      db.from('patients').select('*').eq('id', id).single(),
      db.from('treatments').select('*').eq('patient_id', id).order('created_at', { ascending: false }).limit(3),
      db.from('payments').select('*').eq('patient_id', id).order('payment_date', { ascending: false }).limit(3),
      db.from('appointments').select('*').eq('patient_id', id).gte('scheduled_at', new Date().toISOString()).order('scheduled_at').limit(1),
    ]);

    if (patientRes.error || !patientRes.data)
      return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Patient not found' } });

    const { data: allPays } = await db.from('payments').select('amount').eq('patient_id', id);
    const totalPaid = (allPays || []).reduce((s, p) => s + Number(p.amount), 0);

    const treatments = (treatmentsRes.data || []).map(t => ({
      id:        t.id,
      status:    t.status,
      started_at: t.started_at,
      plan:      JSON.parse(decrypt(t.plan_enc) || '[]'),
    }));

    const payments = (paymentsRes.data || []).map(p => ({
      id:           p.id,
      amount:       p.amount,
      method:       p.method,
      payment_date: p.payment_date,
      notes:        decrypt(p.notes_enc),
    }));

    const nextAppt = apptRes.data && apptRes.data[0] ? {
      id:           apptRes.data[0].id,
      scheduled_at: apptRes.data[0].scheduled_at,
      type:         apptRes.data[0].type,
      status:       apptRes.data[0].status,
      notes:        decrypt(apptRes.data[0].notes_enc),
    } : null;

    res.json({
      success: true,
      data: {
        patient:          decryptPatient(patientRes.data),
        total_paid:       totalPaid,
        last_treatments:  treatments,
        last_payments:    payments,
        next_appointment: nextAppt,
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: { code: 'SERVER_ERROR', message: err.message } });
  }
});

// POST /api/patients
router.post('/', async (req, res) => {
  try {
    const { name, dob, phone, email, gender, referring_doctor_id, referring_source, notes } = req.body;
    if (!name || !phone) return res.status(400).json({ success: false, error: { code: 'BAD_REQUEST', message: 'name and phone are required' } });

    const row = {
      name_enc:             encrypt(name),
      dob_enc:              encrypt(dob),
      phone_hash:           hashPhone(phone),
      phone_enc:            encrypt(phone),
      email_enc:            encrypt(email),
      gender,
      referring_doctor_id:  referring_doctor_id || null,
      referring_source_enc: encrypt(referring_source),
      notes_enc:            encrypt(notes),
    };

    const { data, error } = await db.from('patients').insert(row).select().single();
    if (error) throw error;

    res.status(201).json({ success: true, data: decryptPatient(data) });
  } catch (err) {
    res.status(500).json({ success: false, error: { code: 'SERVER_ERROR', message: err.message } });
  }
});

// PATCH /api/patients/:id
router.patch('/:id', async (req, res) => {
  try {
    const updates = {};
    const { name, dob, phone, email, gender, referring_doctor_id, referring_source, notes, is_active } = req.body;

    if (name !== undefined)              updates.name_enc             = encrypt(name);
    if (dob !== undefined)               updates.dob_enc              = encrypt(dob);
    if (phone !== undefined) {           updates.phone_enc            = encrypt(phone);
                                         updates.phone_hash           = hashPhone(phone); }
    if (email !== undefined)             updates.email_enc            = encrypt(email);
    if (gender !== undefined)            updates.gender               = gender;
    if (referring_doctor_id !== undefined) updates.referring_doctor_id = referring_doctor_id;
    if (referring_source !== undefined)  updates.referring_source_enc = encrypt(referring_source);
    if (notes !== undefined)             updates.notes_enc            = encrypt(notes);
    if (is_active !== undefined)         updates.is_active            = is_active;

    const { data, error } = await db.from('patients').update(updates).eq('id', req.params.id).select().single();
    if (error) throw error;

    res.json({ success: true, data: decryptPatient(data) });
  } catch (err) {
    res.status(500).json({ success: false, error: { code: 'SERVER_ERROR', message: err.message } });
  }
});

module.exports = router;
