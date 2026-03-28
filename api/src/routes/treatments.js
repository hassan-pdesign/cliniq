const express = require('express');
const router  = express.Router();
const db      = require('../db');
const { encrypt, decrypt } = require('../crypto');

function decryptTreatment(t) {
  let plan = [];
  try { plan = JSON.parse(decrypt(t.plan_enc) || '[]'); } catch (_) {}
  return {
    id:         t.id,
    created_at: t.created_at,
    patient_id: t.patient_id,
    doctor_id:  t.doctor_id,
    plan,
    status:     t.status,
    started_at: t.started_at,
    updated_at: t.updated_at,
  };
}

// GET /api/treatments?patient_id=:id
router.get('/', async (req, res) => {
  try {
    const { patient_id } = req.query;
    let query = db.from('treatments').select('*').order('created_at', { ascending: false });
    if (patient_id) query = query.eq('patient_id', patient_id);

    const { data, error } = await query;
    if (error) throw error;

    res.json({ success: true, data: data.map(decryptTreatment), meta: { count: data.length } });
  } catch (err) {
    res.status(500).json({ success: false, error: { code: 'SERVER_ERROR', message: err.message } });
  }
});

// GET /api/treatments/:id
router.get('/:id', async (req, res) => {
  try {
    const { data, error } = await db.from('treatments').select('*').eq('id', req.params.id).single();
    if (error || !data) return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Treatment not found' } });
    res.json({ success: true, data: decryptTreatment(data) });
  } catch (err) {
    res.status(500).json({ success: false, error: { code: 'SERVER_ERROR', message: err.message } });
  }
});

// POST /api/treatments
router.post('/', async (req, res) => {
  try {
    const { patient_id, doctor_id, plan, status, started_at } = req.body;
    if (!patient_id || !doctor_id || !plan) return res.status(400).json({ success: false, error: { code: 'BAD_REQUEST', message: 'patient_id, doctor_id, and plan are required' } });

    const row = {
      patient_id,
      doctor_id,
      plan_enc:   encrypt(JSON.stringify(plan)),
      status:     status || 'active',
      started_at: started_at || null,
    };

    const { data, error } = await db.from('treatments').insert(row).select().single();
    if (error) throw error;
    res.status(201).json({ success: true, data: decryptTreatment(data) });
  } catch (err) {
    res.status(500).json({ success: false, error: { code: 'SERVER_ERROR', message: err.message } });
  }
});

// PATCH /api/treatments/:id
router.patch('/:id', async (req, res) => {
  try {
    const updates = { updated_at: new Date().toISOString() };
    const { plan, status, started_at } = req.body;

    if (plan !== undefined)       updates.plan_enc   = encrypt(JSON.stringify(plan));
    if (status !== undefined)     updates.status     = status;
    if (started_at !== undefined) updates.started_at = started_at;

    const { data, error } = await db.from('treatments').update(updates).eq('id', req.params.id).select().single();
    if (error) throw error;
    res.json({ success: true, data: decryptTreatment(data) });
  } catch (err) {
    res.status(500).json({ success: false, error: { code: 'SERVER_ERROR', message: err.message } });
  }
});

module.exports = router;
