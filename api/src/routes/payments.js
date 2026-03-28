const express = require('express');
const router  = express.Router();
const db      = require('../db');
const { encrypt, decrypt } = require('../crypto');

function decryptPayment(p) {
  return {
    id:           p.id,
    created_at:   p.created_at,
    patient_id:   p.patient_id,
    amount:       Number(p.amount),
    method:       p.method,
    notes:        decrypt(p.notes_enc),
    recorded_by:  p.recorded_by,
    payment_date: p.payment_date,
  };
}

// GET /api/payments?patient_id=:id
router.get('/', async (req, res) => {
  try {
    const { patient_id } = req.query;
    let query = db.from('payments').select('*').order('payment_date', { ascending: false });
    if (patient_id) query = query.eq('patient_id', patient_id);

    const { data, error } = await query;
    if (error) throw error;

    const payments = data.map(decryptPayment);
    const totalPaid = payments.reduce((s, p) => s + p.amount, 0);

    res.json({ success: true, data: payments, meta: { count: payments.length, total_paid: totalPaid } });
  } catch (err) {
    res.status(500).json({ success: false, error: { code: 'SERVER_ERROR', message: err.message } });
  }
});

// GET /api/payments/:patient_id/balance
router.get('/:patient_id/balance', async (req, res) => {
  try {
    const { data, error } = await db
      .from('payments')
      .select('amount')
      .eq('patient_id', req.params.patient_id);

    if (error) throw error;

    const totalPaid = (data || []).reduce((s, p) => s + Number(p.amount), 0);
    res.json({ success: true, data: { patient_id: req.params.patient_id, total_paid: totalPaid } });
  } catch (err) {
    res.status(500).json({ success: false, error: { code: 'SERVER_ERROR', message: err.message } });
  }
});

// POST /api/payments
router.post('/', async (req, res) => {
  try {
    const { patient_id, amount, method, notes, recorded_by, payment_date } = req.body;
    if (!patient_id || amount === undefined || !method)
      return res.status(400).json({ success: false, error: { code: 'BAD_REQUEST', message: 'patient_id, amount, and method are required' } });

    const row = {
      patient_id,
      amount:       Number(amount),
      method,
      notes_enc:    encrypt(notes),
      recorded_by:  recorded_by || null,
      payment_date: payment_date || new Date().toISOString().split('T')[0],
    };

    const { data, error } = await db.from('payments').insert(row).select().single();
    if (error) throw error;

    // Return updated balance
    const { data: allPays } = await db.from('payments').select('amount').eq('patient_id', patient_id);
    const totalPaid = (allPays || []).reduce((s, p) => s + Number(p.amount), 0);

    res.status(201).json({ success: true, data: { ...decryptPayment(data), balance: totalPaid } });
  } catch (err) {
    res.status(500).json({ success: false, error: { code: 'SERVER_ERROR', message: err.message } });
  }
});

module.exports = router;
