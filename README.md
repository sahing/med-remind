# MedRemind — Pharmacy SaaS

A runnable, mobile-first MVP based on the supplied Medicine Refill Reminder PWA PRD. Configured for Sahin Ahmed, with an editable default monthly price (initially ₹99), per-pharmacy pricing, a 7-day trial on paid plans, manual payment verification, automatic registration, and separate pharmacy databases. No admin email or credentials are hard-coded. No production account has been created.

## Start locally (Windows, macOS or Linux)

1. Install Node.js 22.13 or newer (Node 22.16 was used for testing).
2. Extract this ZIP. Open the `MedRemind` folder in VS Code and open its terminal.
3. Run `npm run init`. This creates `.env` with a random one-time setup token, encryption key and scheduler secret. Keep all three private. The token is printed once in your terminal.
4. Run `npm start`. No npm dependency installation is required.
5. Open `http://localhost:3000/setup`. Enter your own Google email, the private setup token and a new password of at least 12 characters. Your name is prefilled. The setup endpoint locks after successful creation.
6. You will reach `/admin`. To test the pharmacy journey, open a separate incognito browser window and visit `http://localhost:3000/register`. Create a test pharmacy using a fictional email and password. Complete the profile. A separate SQLite database is created automatically.
7. Add a fictional customer and a medicine purchase, then review the refill queue. Do not send real messages using test numbers.
8. Run `npm test` to reproduce the automated tests.

Local mode listens only on loopback. It is not a public deployment. Do not use it for real patient records.

## Included workflows

- Public marketing page, pricing, registration, login, protected one-time Super Admin setup.
- Owner dashboard, pharmacy status, manual payment reference review, subscription extension/suspension, migration action and audit events. The admin view contains only business metadata, not customer records.
- Pharmacy profile, customer search and edit, explicit opt-in, three-step multi-medicine sale, refill date calculation and override, repeat purchase, course stop, dashboard with due/upcoming/overdue.
- Scheduled refill and daily reminder queue (Asia/Kolkata), consent checks, duplicate prevention, WhatsApp deep links, explicit manual sent confirmation, tokenized customer confirmation and opt-out.
- Monthly activity reports, customer CSV, JSON backup, PWA manifest/icons/service worker, optional encrypted IndexedDB offline cache and queued sales with idempotent sync.
- Separate tenant databases; local SQLite and a Supabase provisioning adapter. Application data and secrets are encrypted at rest using AES-256-GCM. Passwords use salted scrypt; sessions are random, hashed, HttpOnly and SameSite. Production cookies are Secure. Server enforces tenant ownership and subscription status; RLS blocks direct browser access.

## Production configuration — staging required first

The Supabase path is implemented but has **not been tested against a real Supabase or Google account**. Do not sell this as production-ready until the following checks pass. Never paste keys into a chat or commit them to Git.

1. Create a central Supabase project under your own account. In its SQL editor run `sql/control.sql`. This stores control-plane metadata and encrypted credentials, not pharmacy customer records.
2. Create a Google OAuth web client. Add the exact callback `https://YOUR_DOMAIN/api/oauth/google/callback` and configure consent. Only verified Google emails are accepted; the Super Admin email is allow-listed by first-run setup. In production, pharmacy registration uses Google; admin password login remains available.
3. Publish a Supabase Management API OAuth application. Add callback `https://YOUR_DOMAIN/api/oauth/supabase/callback`. Verify the required scopes/permissions for listing organizations/projects, creating projects, executing database queries, and reading/creating server API keys. See https://supabase.com/docs/guides/integrations/build-a-supabase-oauth-integration and https://supabase.com/docs/reference/api/introduction. OAuth state and PKCE are implemented; verify provider behavior in staging.
4. Set the following private environment variables on a persistent Node hosting service (a VPS or managed Node service with HTTPS): `MODE=supabase`, `APP_ORIGIN=https://YOUR_DOMAIN`, `PORT`, `SETUP_TOKEN`, `DATA_KEY`, `CRON_SECRET`, `CONTROL_SUPABASE_URL`, `CONTROL_SUPABASE_SECRET_KEY`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `SUPABASE_OAUTH_CLIENT_ID`, `SUPABASE_OAUTH_CLIENT_SECRET`, `SUPABASE_REGION`. Use `.env.example` as the reference. `DATA_KEY` must be 64 hex characters and backed up securely. Losing it makes encrypted records unreadable.
5. Start `node server.mjs` behind an HTTPS reverse proxy. Use a single persistent process for this version. Protect setup with a high-entropy token and preferably an IP restriction until the owner account is created. Configure monitoring and backups. Do not expose local mode to the internet.
6. Complete setup with your actual admin Google email. Test a new pharmacy account: Google sign-in → profile → Supabase OAuth → select organization and confirm possible provider charges → provisioning progress. The provisioner uses a deterministic project name, persists project reference, applies the idempotent tenant SQL and retrieves a server key. If provisioning fails, retry; review project list before retrying after a network timeout. The organization selection is necessary when an owner has multiple organizations. Confirm current Supabase plan limits, regions, project billing and pause rules; Supabase provider charges are separate from the MedRemind subscription.
7. The scheduler runs every minute in the Node process. You can additionally POST to `/api/cron` with `Authorization: Bearer <CRON_SECRET>` from a trusted scheduler. This is a queue generator, not automatic message delivery. Run only one instance until distributed job locking and durable provisioning jobs are added.
8. Test trial expiry, suspension, manual payment review, cross-tenant denial, OAuth revocation/reconnection, token refresh, paused project recovery, retry, backups and restore. Configure your actual payment instructions and legal/privacy contact before selling.

## Architecture and deliberate deviations from the PRD

- This self-contained build uses native ES modules, CSS and Node HTTP rather than the requested Vite/React/TypeScript/Tailwind/Dexie stack. It needs no third-party dependencies and runs locally without downloading packages. It is not a Vercel serverless deployment; the scheduler/provisioning use a persistent Node process.
- Separate Supabase projects remain the production architecture. This version stores an encrypted, revisioned JSON aggregate per tenant in its own database, with optimistic compare-and-swap. The customer/medicine/purchase/reminder objects follow the PRD conceptually, but are **not normalized PostgreSQL tables**. This is appropriate for a small MVP only; normalize and paginate before large-scale rollout. A pharmacy can export readable JSON from the app; it cannot decrypt the raw Supabase aggregate independently without the SaaS encryption key. Export before disconnecting. Consider per-tenant encryption and owner-controlled recovery keys before launch.
- Reminder scheduling is centralized instead of deploying a separate Edge Function and cron into each tenant. No automatic WhatsApp Cloud API, SMS or web push delivery is configured. A deep link does not prove delivery; the pharmacy manually confirms sending. Public confirmation is self-reported. No clinical recommendations are generated.
- Offline vault is opt-in, encrypted with PBKDF2/AES-GCM, and must be unlocked with a separate passphrase after a reload. Only sale entry is queued offline. Cached data may be stale; subscription, identity and consent are checked on reconnect. Do not enable on shared devices. Clear the vault when retiring a device. No offline reminder sending.
- Bengali is the default for pharmacy screens and the main workflows are bilingual. Some secondary labels, settings, errors and admin screens are English. Full localization, bundled Noto Sans Bengali font, formal accessibility review, onboarding tutorial, custom logo upload, undo/delete and backup restore remain to be completed. The app is branded with the pharmacy name and initials.
- The manual subscription system is a reference submission and approval workflow, not a payment processor. No real payment instructions are prefilled. The Super Admin can set the default for new pharmacies and override any pharmacy's monthly price. ₹0 needs no payment and does not override suspension. A seven-day paid-plan trial includes the registration day. No automatic renewal or payment collection.
- Supabase disconnection removes local access credentials; the owner must also revoke the OAuth grant and rotate/delete the server key in Supabase. External revocation detection and remote key revocation are not fully automated. A disconnected project cannot be read/exported via the app until reconnected.
- Privacy page is a starter notice, not legal compliance certification. Before using real patient data, complete a privacy/security review, data retention and deletion workflow, grievance/contact information, consent records, incident response, backup/restore, penetration testing, rate limits behind the reverse proxy, and independent access controls. Do not claim compliance with Indian privacy law solely from this starter.

## Project structure

```
MedRemind/
  server.mjs          HTTP API, auth, OAuth, admin, provisioning, scheduler
  core.mjs            validation, encryption, store, sale and reminder logic
  init.mjs            private environment generator
  public/             responsive UI, PWA assets, encrypted offline vault
  sql/control.sql     central Supabase migration
  sql/tenant.sql      per-pharmacy Supabase migration
  test/               automated unit and local HTTP integration tests
  .env.example        deployment configuration reference
  README.md           setup and limitations
```

## Test status

Run `npm test` for the Node tests, including protected setup, two isolated pharmacies, a sale, reminders and opt-out, payment approval, duplicate approval prevention, suspension and read-only access. The Worker smoke test additionally checks ₹0/₹29/₹49/₹99 pricing and persistence across restart. A local pass does not verify the hosted environment, full offline PWA behavior or live OAuth/provisioning. No real data or credentials are bundled.

## Cloudflare Workers staging

See [CLOUDFLARE-STAGING.md](CLOUDFLARE-STAGING.md) for the separate Workers Free test build.
