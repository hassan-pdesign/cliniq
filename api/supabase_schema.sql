-- CLINIQ Database Schema
-- Run this in the Supabase SQL Editor in order.

-- doctors (no foreign key dependencies)
CREATE TABLE doctors (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at   TIMESTAMPTZ DEFAULT NOW(),
  name_enc     TEXT NOT NULL,
  phone_enc    TEXT,
  email_enc    TEXT,
  speciality   TEXT NOT NULL,
  is_visiting  BOOLEAN DEFAULT FALSE,
  is_active    BOOLEAN DEFAULT TRUE
);

-- patients
CREATE TABLE patients (
  id                   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at           TIMESTAMPTZ DEFAULT NOW(),
  name_enc             TEXT NOT NULL,
  dob_enc              TEXT,
  phone_hash           TEXT NOT NULL,
  phone_enc            TEXT NOT NULL,
  email_enc            TEXT,
  gender               TEXT,
  referring_doctor_id  UUID REFERENCES doctors(id),
  referring_source_enc TEXT,
  notes_enc            TEXT,
  is_active            BOOLEAN DEFAULT TRUE
);
CREATE INDEX idx_patients_phone_hash ON patients(phone_hash);

-- treatments
CREATE TABLE treatments (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  patient_id  UUID NOT NULL REFERENCES patients(id),
  doctor_id   UUID NOT NULL REFERENCES doctors(id),
  plan_enc    TEXT NOT NULL,
  status      TEXT NOT NULL DEFAULT 'active',
  started_at  DATE,
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);

-- payments
CREATE TABLE payments (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at   TIMESTAMPTZ DEFAULT NOW(),
  patient_id   UUID NOT NULL REFERENCES patients(id),
  amount       NUMERIC(10,2) NOT NULL,
  method       TEXT NOT NULL,
  notes_enc    TEXT,
  recorded_by  UUID REFERENCES doctors(id),
  payment_date DATE NOT NULL DEFAULT CURRENT_DATE
);

-- appointments
CREATE TABLE appointments (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at     TIMESTAMPTZ DEFAULT NOW(),
  patient_id     UUID NOT NULL REFERENCES patients(id),
  doctor_id      UUID NOT NULL REFERENCES doctors(id),
  scheduled_at   TIMESTAMPTZ NOT NULL,
  duration_mins  INT DEFAULT 30,
  type           TEXT DEFAULT 'follow-up',
  status         TEXT DEFAULT 'scheduled',
  notes_enc      TEXT,
  reminder_sent  BOOLEAN DEFAULT FALSE
);
CREATE INDEX idx_appointments_scheduled ON appointments(scheduled_at);
CREATE INDEX idx_appointments_patient   ON appointments(patient_id);
CREATE INDEX idx_appointments_doctor    ON appointments(doctor_id);

-- media
CREATE TABLE media (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at    TIMESTAMPTZ DEFAULT NOW(),
  patient_id    UUID NOT NULL REFERENCES patients(id),
  treatment_id  UUID REFERENCES treatments(id),
  file_url_enc  TEXT NOT NULL,
  file_type     TEXT NOT NULL,
  source        TEXT NOT NULL,
  caption_enc   TEXT,
  uploaded_by   UUID REFERENCES doctors(id)
);

-- Row Level Security
ALTER TABLE patients     ENABLE ROW LEVEL SECURITY;
ALTER TABLE doctors      ENABLE ROW LEVEL SECURITY;
ALTER TABLE treatments   ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments     ENABLE ROW LEVEL SECURITY;
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE media        ENABLE ROW LEVEL SECURITY;

-- Deny all direct access (API service role bypasses this)
CREATE POLICY deny_all ON patients     FOR ALL USING (false);
CREATE POLICY deny_all ON doctors      FOR ALL USING (false);
CREATE POLICY deny_all ON treatments   FOR ALL USING (false);
CREATE POLICY deny_all ON payments     FOR ALL USING (false);
CREATE POLICY deny_all ON appointments FOR ALL USING (false);
CREATE POLICY deny_all ON media        FOR ALL USING (false);
