const express = require('express');
const router  = express.Router();
const db      = require('../db');
const { encrypt, decrypt } = require('../crypto');

function decryptMedia(m) {
  return {
    id:           m.id,
    created_at:   m.created_at,
    patient_id:   m.patient_id,
    treatment_id: m.treatment_id,
    file_url:     decrypt(m.file_url_enc),
    file_type:    m.file_type,
    source:       m.source,
    caption:      decrypt(m.caption_enc),
    uploaded_by:  m.uploaded_by,
  };
}

// GET /api/media?patient_id=:id
router.get('/', async (req, res) => {
  try {
    const { patient_id, treatment_id } = req.query;
    let query = db.from('media').select('*').order('created_at', { ascending: false });
    if (patient_id)   query = query.eq('patient_id', patient_id);
    if (treatment_id) query = query.eq('treatment_id', treatment_id);

    const { data, error } = await query;
    if (error) throw error;
    res.json({ success: true, data: data.map(decryptMedia), meta: { count: data.length } });
  } catch (err) {
    res.status(500).json({ success: false, error: { code: 'SERVER_ERROR', message: err.message } });
  }
});

// POST /api/media
router.post('/', async (req, res) => {
  try {
    const { patient_id, treatment_id, file_url, file_type, source, caption, uploaded_by } = req.body;
    if (!patient_id || !file_url || !file_type || !source)
      return res.status(400).json({ success: false, error: { code: 'BAD_REQUEST', message: 'patient_id, file_url, file_type, and source are required' } });

    const row = {
      patient_id,
      treatment_id:  treatment_id || null,
      file_url_enc:  encrypt(file_url),
      file_type,
      source,
      caption_enc:   encrypt(caption),
      uploaded_by:   uploaded_by || null,
    };

    const { data, error } = await db.from('media').insert(row).select().single();
    if (error) throw error;
    res.status(201).json({ success: true, data: decryptMedia(data) });
  } catch (err) {
    res.status(500).json({ success: false, error: { code: 'SERVER_ERROR', message: err.message } });
  }
});

module.exports = router;
