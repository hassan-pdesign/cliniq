# CLINIQ — Claude Code Rules

## Dev Docs
After completing every task or conversation, update `dev-docs/progress.md` with:
- Date
- What was done (concise bullets)
- Any new file paths, URLs, IDs, or commands that were used or created
- Any decisions made and why

The dev-docs folder is git-ignored. It is a running log for internal reference only.

## Project Context
- API: https://cliniq-unmo.onrender.com
- PWA: https://cliniq-phi.vercel.app
- GitHub: https://github.com/hassan-pdesign/cliniq
- Supabase project: https://yvdsjxolavfnprfzrvje.supabase.co

## Conventions
- All PII fields in DB are encrypted (AES-256-GCM) via `api/src/crypto.js`
- `phone_hash` (SHA-256) stored separately for lookup
- `amount`/`method` stored plaintext for SQL aggregation
- All deletes are soft (is_active=false or status=cancelled)
- API responses always use `{ success, data, meta }` envelope
- Never hardcode secrets — use `.env` files (git-ignored)
