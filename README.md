# CLINIQ

Clinic management PWA — Supabase · Node/Express (Render) · React/Vite (Vercel)

## Setup

### 1. Generate secrets

```bash
openssl rand -hex 32        # → ENCRYPTION_KEY
openssl rand -base64 32     # → API_SECRET_KEY
```

### 2. API environment variables

Copy `api/.env.example` to `api/.env` and fill in:

| Variable | Description |
|---|---|
| `SUPABASE_URL` | Supabase project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | Service role key (never expose to frontend) |
| `ENCRYPTION_KEY` | 64-char hex string from `openssl rand -hex 32` |
| `API_SECRET_KEY` | Random string shared between API and PWA |
| `PORT` | Default `3001` |

### 3. Database schema

Run `api/supabase_schema.sql` in the Supabase SQL Editor.

### 4. Seed demo data

```bash
cd api
npm install
npm run seed
```

### 5. PWA environment variables

Copy `pwa/.env.example` to `pwa/.env`:

| Variable | Description |
|---|---|
| `VITE_API_URL` | Render URL once deployed (or `http://localhost:3001` locally) |
| `VITE_API_KEY` | Same value as `API_SECRET_KEY` above |

### 6. Run locally

```bash
# Terminal 1 — API
cd api && npm run dev

# Terminal 2 — PWA
cd pwa && npm install && npm run dev
```

---

## Deployment

### Render (API)

| Setting | Value |
|---|---|
| Root Directory | `api` |
| Build Command | `npm install` |
| Start Command | `npm start` |
| Branch | `main` |
| Auto-Deploy | Yes |

Add all `api/.env` variables as Render environment variables.

### Vercel (PWA)

| Setting | Value |
|---|---|
| Framework Preset | Vite |
| Root Directory | `pwa` |
| Build Command | `npm run build` |
| Output Directory | `dist` |
| Branch | `main` |
| Auto-Deploy | Yes |

Add `VITE_API_URL` and `VITE_API_KEY` as Vercel environment variables.

### cron-job.org (keep-alive)

Render free tier sleeps after 15 minutes. Set up a free cron at cron-job.org:

| Setting | Value |
|---|---|
| URL | `https://<render-url>.onrender.com/health` |
| Schedule | Every 10 minutes |
| Method | GET |

---

## Smoke tests

```bash
export API=https://<render-url>.onrender.com
export KEY=<API_SECRET_KEY>

# 1. Health
curl $API/health

# 2. Auth guard (expect 401)
curl $API/api/patients

# 3. Patient list (6 seeded patients)
curl -H "x-api-key: $KEY" $API/api/patients

# 4. Patient context
curl -H "x-api-key: $KEY" $API/api/patients/<id>/context

# 5. Today's schedule
curl -H "x-api-key: $KEY" "$API/api/appointments/today?doctor_id=<dr_pavethy_id>"

# 6. Record a payment
curl -X POST -H "x-api-key: $KEY" -H "Content-Type: application/json" \
  -d '{"patient_id":"<id>","amount":5000,"method":"cash"}' \
  $API/api/payments
```

---

## Security notes

- All PII fields are encrypted with AES-256-GCM before storage
- `phone_hash` (SHA-256) is stored separately for lookup without decryption
- `amount` and `method` are stored plaintext for SQL aggregation
- All deletes are soft deletes (`is_active=false` or `status=cancelled`)
- RLS set to `deny_all` — API uses service role key to bypass
- Never commit `.env` files
