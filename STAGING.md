# MedRemind temporary online test

This copy adds `MODE=staging` to the existing app. It is not a production release. It uses a separate encrypted local SQLite database per pharmacy, not real Supabase accounts. Google and Supabase OAuth are not configured. All test accounts must use fictional `@example.test` email addresses. Use invented customer names, medicines, phone numbers and payment references. Calls are disabled in the UI and WhatsApp actions open the internal confirmation page instead of sending external messages. The app displays a test-only notice and sends a noindex header (not access control).

## Hosting settings (Render or compatible persistent Node process)

- Choose a free web service only if the host currently offers one; do not purchase a plan or domain. A free instance may sleep or reset its filesystem, including the owner account and test records. Never use it for patient data.
- Runtime Node.js 22.16.0 (or compatible 22.x >=22.13); build command `npm ci` (lockfile included); start command `npm start`.
- Set `MODE=staging`. On Render the app reads `RENDER_EXTERNAL_URL` automatically if `APP_ORIGIN` is not set. Otherwise set `APP_ORIGIN` to the exact HTTPS URL, no trailing slash. The platform should terminate HTTPS and forward to its assigned `PORT`.
- Generate private random secrets in a trusted local terminal, e.g. `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` three separate times. Store one value each in the host's private `SETUP_TOKEN`, `DATA_KEY` and `CRON_SECRET` environment settings. Keep the setup token privately for the owner wizard. Do not put secrets in Git or chat. Do not run `npm run init` on the host.
- Deploy a single instance. If possible, restrict access to the owner/testers using the hosting provider's access controls. The app's first-run setup still requires the private token. No Google/Supabase credentials should be set in staging.
- Visit `/setup` and create your test owner account using `owner@example.test`, a new private password, and your setup token. In a separate browser session register `pharmacy@example.test` and test the pharmacy workflow. No credentials or data are preseeded.
- Run `npm test` to reproduce the 8 local tests, including the staging HTTP workflow with HTTPS origin and Secure cookie checks. These are not live deployment or browser tests.
- After testing, remove the staging service or restrict access and clear its fictional records. Do not upgrade to paid hosting without approval.
