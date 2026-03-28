require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const { createClient } = require('@supabase/supabase-js');
const crypto = require('crypto');

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

const ALGORITHM = 'aes-256-gcm';
const KEY = Buffer.from(process.env.ENCRYPTION_KEY, 'hex');

function encrypt(plaintext) {
  if (plaintext === null || plaintext === undefined) return null;
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv(ALGORITHM, KEY, iv);
  const encrypted = Buffer.concat([cipher.update(String(plaintext), 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `${iv.toString('hex')}:${tag.toString('hex')}:${encrypted.toString('base64')}`;
}

function hashPhone(phone) {
  const normalised = String(phone).replace(/[\s\-]/g, '');
  return crypto.createHash('sha256').update(normalised).digest('hex');
}

function daysFromNow(n) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toISOString();
}

function todayAt(hour, minute = 0) {
  const d = new Date();
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}

function daysAgo(n, hour = 10) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  d.setHours(hour, 0, 0, 0);
  return d.toISOString();
}

async function seed() {
  console.log('🌱 Seeding CLINIQ database...\n');

  // ─── Doctors ───────────────────────────────────────────────
  console.log('Creating doctors...');
  const { data: doctors, error: drErr } = await supabase
    .from('doctors')
    .insert([
      {
        name_enc:    encrypt('Dr. Pavethy'),
        phone_enc:   encrypt('+91 98400 00001'),
        email_enc:   encrypt('pavethy@cliniq.in'),
        speciality:  'Orthodontist',
        is_visiting: false,
        is_active:   true,
      },
      {
        name_enc:    encrypt('Dr. Senthil'),
        phone_enc:   encrypt('+91 98400 00002'),
        email_enc:   encrypt('senthil@cliniq.in'),
        speciality:  'General Physician',
        is_visiting: true,
        is_active:   true,
      },
      {
        name_enc:    encrypt('Dr. Anitha Raj'),
        phone_enc:   encrypt('+91 98400 00003'),
        email_enc:   encrypt('anitha@cliniq.in'),
        speciality:  'Radiologist',
        is_visiting: true,
        is_active:   true,
      },
    ])
    .select();

  if (drErr) { console.error('Doctor error:', drErr); process.exit(1); }
  const [drPavethy, drSenthil, drAnitha] = doctors;
  console.log(`  ✓ ${doctors.length} doctors created`);

  // ─── Patients ──────────────────────────────────────────────
  console.log('Creating patients...');
  const { data: patients, error: ptErr } = await supabase
    .from('patients')
    .insert([
      {
        name_enc:             encrypt('Priya Ramesh'),
        dob_enc:              encrypt('1990-04-15'),
        phone_hash:           hashPhone('+919840000101'),
        phone_enc:            encrypt('+91 98400 00101'),
        email_enc:            encrypt('priya.ramesh@email.com'),
        gender:               'female',
        referring_doctor_id:  null,
        referring_source_enc: encrypt('Walk-in'),
        notes_enc:            encrypt('Long-term patient. 3 treatment phases planned.'),
        is_active:            true,
      },
      {
        name_enc:             encrypt('Ravi Kumar'),
        dob_enc:              encrypt('1985-08-22'),
        phone_hash:           hashPhone('+919840000102'),
        phone_enc:            encrypt('+91 98400 00102'),
        email_enc:            encrypt('ravi.kumar@email.com'),
        gender:               'male',
        referring_doctor_id:  drSenthil.id,
        referring_source_enc: encrypt('Dr. Senthil referral'),
        notes_enc:            encrypt('Referred by Dr. Senthil. New patient.'),
        is_active:            true,
      },
      {
        name_enc:             encrypt('Meena Krishnan'),
        dob_enc:              encrypt('1978-12-03'),
        phone_hash:           hashPhone('+919840000103'),
        phone_enc:            encrypt('+91 98400 00103'),
        email_enc:            encrypt('meena.krishnan@email.com'),
        gender:               'female',
        referring_doctor_id:  null,
        referring_source_enc: encrypt('Google'),
        notes_enc:            encrypt('Treatment complete. Slight overpayment — credit balance.'),
        is_active:            true,
      },
      {
        name_enc:             encrypt('Arjun Nair'),
        dob_enc:              encrypt('1995-06-18'),
        phone_hash:           hashPhone('+919840000104'),
        phone_enc:            encrypt('+91 98400 00104'),
        email_enc:            encrypt('arjun.nair@email.com'),
        gender:               'male',
        referring_doctor_id:  null,
        referring_source_enc: encrypt('Friend referral'),
        notes_enc:            encrypt('Missed last 2 appointments. Payment overdue. Treatment paused.'),
        is_active:            true,
      },
      {
        name_enc:             encrypt('Lakshmi Iyer'),
        dob_enc:              encrypt('1968-03-30'),
        phone_hash:           hashPhone('+919840000105'),
        phone_enc:            encrypt('+91 98400 00105'),
        email_enc:            encrypt('lakshmi.iyer@email.com'),
        gender:               'female',
        referring_doctor_id:  drPavethy.id,
        referring_source_enc: encrypt('Dr. Pavethy referred to consultant'),
        notes_enc:            encrypt('Referred by Dr. Pavethy to external consultant. Awaiting report.'),
        is_active:            true,
      },
      {
        name_enc:             encrypt('Siva Subramanian'),
        dob_enc:              encrypt('2000-01-10'),
        phone_hash:           hashPhone('+919840000106'),
        phone_enc:            encrypt('+91 98400 00106'),
        email_enc:            encrypt('siva.sub@email.com'),
        gender:               'male',
        referring_doctor_id:  null,
        referring_source_enc: encrypt('Instagram'),
        notes_enc:            encrypt('Brand new patient. First visit tomorrow.'),
        is_active:            true,
      },
    ])
    .select();

  if (ptErr) { console.error('Patient error:', ptErr); process.exit(1); }
  const [priya, ravi, meena, arjun, lakshmi, siva] = patients;
  console.log(`  ✓ ${patients.length} patients created`);

  // ─── Treatments ────────────────────────────────────────────
  console.log('Creating treatments...');
  const { data: treatments, error: txErr } = await supabase
    .from('treatments')
    .insert([
      // Priya — Phase 2 of 3 in progress
      {
        patient_id: priya.id,
        doctor_id:  drPavethy.id,
        plan_enc:   encrypt(JSON.stringify([
          { phase: 1, procedure: 'Scaling & cleaning', status: 'completed', notes: 'Done' },
          { phase: 2, procedure: 'Braces fitting', status: 'in-progress', notes: 'Upper arch done' },
          { phase: 3, procedure: 'Retainer fitting', status: 'pending', notes: '' },
        ])),
        status:     'active',
        started_at: new Date(Date.now() - 90 * 86400000).toISOString().split('T')[0],
      },
      // Ravi — Phase 1 just started
      {
        patient_id: ravi.id,
        doctor_id:  drPavethy.id,
        plan_enc:   encrypt(JSON.stringify([
          { phase: 1, procedure: 'Initial exam & X-ray', status: 'in-progress', notes: '' },
        ])),
        status:     'active',
        started_at: new Date(Date.now() - 7 * 86400000).toISOString().split('T')[0],
      },
      // Meena — completed
      {
        patient_id: meena.id,
        doctor_id:  drPavethy.id,
        plan_enc:   encrypt(JSON.stringify([
          { phase: 1, procedure: 'Root canal', status: 'completed', notes: 'Successful' },
          { phase: 2, procedure: 'Crown fitting', status: 'completed', notes: 'Permanent crown placed' },
        ])),
        status:     'completed',
        started_at: new Date(Date.now() - 180 * 86400000).toISOString().split('T')[0],
      },
      // Arjun — paused
      {
        patient_id: arjun.id,
        doctor_id:  drPavethy.id,
        plan_enc:   encrypt(JSON.stringify([
          { phase: 1, procedure: 'Cavity filling x3', status: 'completed', notes: '' },
          { phase: 2, procedure: 'Deep cleaning', status: 'pending', notes: 'Paused — patient no-show' },
        ])),
        status:     'paused',
        started_at: new Date(Date.now() - 60 * 86400000).toISOString().split('T')[0],
      },
      // Lakshmi — awaiting consultant report
      {
        patient_id: lakshmi.id,
        doctor_id:  drPavethy.id,
        plan_enc:   encrypt(JSON.stringify([
          { phase: 1, procedure: 'Consultation with radiologist', status: 'pending', notes: 'Awaiting Dr. Anitha report' },
        ])),
        status:     'active',
        started_at: new Date(Date.now() - 14 * 86400000).toISOString().split('T')[0],
      },
      // Siva — plan created, not started
      {
        patient_id: siva.id,
        doctor_id:  drPavethy.id,
        plan_enc:   encrypt(JSON.stringify([
          { phase: 1, procedure: 'Initial exam', status: 'pending', notes: '' },
          { phase: 2, procedure: 'Treatment plan to be determined', status: 'pending', notes: '' },
        ])),
        status:     'active',
        started_at: null,
      },
    ])
    .select();

  if (txErr) { console.error('Treatment error:', txErr); process.exit(1); }
  console.log(`  ✓ ${treatments.length} treatments created`);

  // ─── Payments ──────────────────────────────────────────────
  console.log('Creating payments...');
  // Priya: total treatment ₹30,000 — paid ₹22,000 (₹8,000 outstanding)
  // Ravi: fully settled
  // Meena: overpaid by ₹500 (credit)
  // Arjun: 1 partial, ₹15,000 outstanding
  // Lakshmi: fully settled
  // Siva: no payments
  const { error: pyErr } = await supabase
    .from('payments')
    .insert([
      { patient_id: priya.id, amount: 10000, method: 'cash',  notes_enc: encrypt('Initial deposit'), recorded_by: drPavethy.id, payment_date: new Date(Date.now() - 85 * 86400000).toISOString().split('T')[0] },
      { patient_id: priya.id, amount: 8000,  method: 'upi',   notes_enc: encrypt('Phase 1 settlement'), recorded_by: drPavethy.id, payment_date: new Date(Date.now() - 40 * 86400000).toISOString().split('T')[0] },
      { patient_id: priya.id, amount: 4000,  method: 'card',  notes_enc: encrypt('Partial phase 2'), recorded_by: drPavethy.id, payment_date: new Date(Date.now() - 10 * 86400000).toISOString().split('T')[0] },
      // Ravi: ₹5,000 fully settled
      { patient_id: ravi.id,  amount: 5000,  method: 'upi',   notes_enc: encrypt('Full payment'), recorded_by: drPavethy.id, payment_date: new Date(Date.now() - 5 * 86400000).toISOString().split('T')[0] },
      // Meena: ₹15,500 paid for ₹15,000 treatment (₹500 credit)
      { patient_id: meena.id, amount: 8000,  method: 'cash',  notes_enc: encrypt('Phase 1 payment'), recorded_by: drPavethy.id, payment_date: new Date(Date.now() - 170 * 86400000).toISOString().split('T')[0] },
      { patient_id: meena.id, amount: 7500,  method: 'card',  notes_enc: encrypt('Final payment + ₹500 excess'), recorded_by: drPavethy.id, payment_date: new Date(Date.now() - 30 * 86400000).toISOString().split('T')[0] },
      // Arjun: ₹5,000 paid, ₹15,000 outstanding
      { patient_id: arjun.id, amount: 5000,  method: 'cash',  notes_enc: encrypt('Initial payment'), recorded_by: drPavethy.id, payment_date: new Date(Date.now() - 55 * 86400000).toISOString().split('T')[0] },
      // Lakshmi: ₹8,000 fully settled
      { patient_id: lakshmi.id, amount: 8000, method: 'upi',  notes_enc: encrypt('Consultation + X-ray fee'), recorded_by: drPavethy.id, payment_date: new Date(Date.now() - 10 * 86400000).toISOString().split('T')[0] },
    ]);

  if (pyErr) { console.error('Payment error:', pyErr); process.exit(1); }
  console.log('  ✓ Payments created');

  // ─── Appointments ──────────────────────────────────────────
  console.log('Creating appointments...');
  const appts = [];

  // Today — 3 appointments for Dr. Pavethy (morning schedule)
  appts.push(
    { patient_id: priya.id,   doctor_id: drPavethy.id, scheduled_at: todayAt(9, 0),  type: 'follow-up',   status: 'confirmed', notes_enc: encrypt('Check braces tightening'), duration_mins: 30 },
    { patient_id: ravi.id,    doctor_id: drPavethy.id, scheduled_at: todayAt(10, 0), type: 'first-visit', status: 'scheduled', notes_enc: encrypt('New patient exam'), duration_mins: 45 },
    { patient_id: meena.id,   doctor_id: drPavethy.id, scheduled_at: todayAt(11, 0), type: 'follow-up',   status: 'scheduled', notes_enc: encrypt('Post-treatment review'), duration_mins: 20 }
  );

  // Upcoming this week
  appts.push(
    { patient_id: lakshmi.id, doctor_id: drPavethy.id, scheduled_at: daysFromNow(2), type: 'consultation', status: 'scheduled', notes_enc: encrypt('Review consultant report'), duration_mins: 30 },
    { patient_id: siva.id,    doctor_id: drPavethy.id, scheduled_at: daysFromNow(1), type: 'first-visit',  status: 'scheduled', notes_enc: encrypt('Brand new patient — first visit'), duration_mins: 45 }
  );

  // Past completed — Priya
  appts.push(
    { patient_id: priya.id, doctor_id: drPavethy.id, scheduled_at: daysAgo(30, 9),  type: 'follow-up',   status: 'completed', notes_enc: encrypt('Progress check'), duration_mins: 30 },
    { patient_id: priya.id, doctor_id: drPavethy.id, scheduled_at: daysAgo(60, 9),  type: 'procedure',   status: 'completed', notes_enc: encrypt('Braces fitted'), duration_mins: 60 },
    { patient_id: priya.id, doctor_id: drPavethy.id, scheduled_at: daysAgo(85, 10), type: 'first-visit', status: 'completed', notes_enc: encrypt('Initial exam'), duration_mins: 45 }
  );

  // Past completed — Ravi
  appts.push(
    { patient_id: ravi.id, doctor_id: drSenthil.id, scheduled_at: daysAgo(10, 11), type: 'consultation', status: 'completed', notes_enc: encrypt('Referred to Dr. Pavethy'), duration_mins: 20 },
    { patient_id: ravi.id, doctor_id: drPavethy.id, scheduled_at: daysAgo(7, 10),  type: 'first-visit',  status: 'completed', notes_enc: encrypt('First visit with Dr. Pavethy'), duration_mins: 45 },
    { patient_id: ravi.id, doctor_id: drPavethy.id, scheduled_at: daysAgo(3, 9),   type: 'follow-up',   status: 'completed', notes_enc: encrypt('X-ray review'), duration_mins: 30 }
  );

  // Past completed — Meena
  appts.push(
    { patient_id: meena.id, doctor_id: drPavethy.id, scheduled_at: daysAgo(175, 9),  type: 'first-visit', status: 'completed', notes_enc: encrypt('Root canal start'), duration_mins: 90 },
    { patient_id: meena.id, doctor_id: drPavethy.id, scheduled_at: daysAgo(120, 10), type: 'procedure',   status: 'completed', notes_enc: encrypt('Crown prep'), duration_mins: 60 },
    { patient_id: meena.id, doctor_id: drPavethy.id, scheduled_at: daysAgo(28, 9),   type: 'follow-up',   status: 'completed', notes_enc: encrypt('Crown placement'), duration_mins: 45 }
  );

  // Arjun — 2 no-shows + 1 completed
  appts.push(
    { patient_id: arjun.id, doctor_id: drPavethy.id, scheduled_at: daysAgo(55, 9),  type: 'first-visit', status: 'completed', notes_enc: encrypt('Cavity filling session 1'), duration_mins: 60 },
    { patient_id: arjun.id, doctor_id: drPavethy.id, scheduled_at: daysAgo(25, 10), type: 'follow-up',   status: 'no-show',   notes_enc: encrypt('Patient did not show up'), duration_mins: 30 },
    { patient_id: arjun.id, doctor_id: drPavethy.id, scheduled_at: daysAgo(10, 9),  type: 'follow-up',   status: 'no-show',   notes_enc: encrypt('Second no-show. Called — no answer.'), duration_mins: 30 }
  );

  // Lakshmi — past + radiology
  appts.push(
    { patient_id: lakshmi.id, doctor_id: drPavethy.id,  scheduled_at: daysAgo(14, 10), type: 'first-visit',  status: 'completed', notes_enc: encrypt('Initial assessment'), duration_mins: 45 },
    { patient_id: lakshmi.id, doctor_id: drAnitha.id,   scheduled_at: daysAgo(7, 11),  type: 'consultation', status: 'completed', notes_enc: encrypt('Radiology consult'), duration_mins: 30 },
    { patient_id: lakshmi.id, doctor_id: drPavethy.id,  scheduled_at: daysAgo(3, 9),   type: 'follow-up',    status: 'completed', notes_enc: encrypt('Post-radiology review'), duration_mins: 20 }
  );

  const { error: apErr } = await supabase.from('appointments').insert(appts);
  if (apErr) { console.error('Appointment error:', apErr); process.exit(1); }
  console.log(`  ✓ ${appts.length} appointments created`);

  console.log('\n✅ Seed complete!');
  console.log(`   Doctors: ${doctors.length}`);
  console.log(`   Patients: ${patients.length}`);
  console.log(`   Treatments: ${treatments.length}`);
  console.log(`   Appointments: ${appts.length}`);
  console.log('\nDoctor IDs (save for Render env vars):');
  console.log(`  DR_PAVETHY_ID=${drPavethy.id}`);
  console.log(`  DR_SENTHIL_ID=${drSenthil.id}`);
  console.log(`  DR_ANITHA_ID=${drAnitha.id}`);
}

seed().catch(err => { console.error(err); process.exit(1); });
