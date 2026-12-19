# Private MedRemind test site on Netlify

Deploy a **new test site** from the GitHub branch `feature/byod-dynamic-pricing`. Use the root `netlify.toml`, choose the Free plan, and avoid enabling paid add-ons or auto-recharge. Do not change the GitHub default branch or the existing Cloudflare deployment. Use Netlify’s generated HTTPS site address.

## Runtime settings

Set these as **secret runtime environment variables for Functions**, not in the repository or the browser app:

- `DATA_KEY`: 32 random bytes encoded as 64 hex characters. Preserve the same key across redeploys so the stored staging data remains readable.
- `STAGING_GATE`, `SETUP_TOKEN`, `CRON_SECRET`: independently generated random values, each 32–128 URL-safe characters. Store them securely. A local password manager or `node:crypto` random byte generation in a trusted terminal is suitable.
- `APP_ORIGIN`: the exact HTTPS site origin, with no trailing slash (for example `https://your-test-site.netlify.app`). If not provided, the function tries Netlify’s `URL`. Alternate deployment URLs do not share the gate.
- Do not provide Google, Supabase, payment, or WhatsApp credentials to this private test deployment.

Redeploy after setting the variables. Verify the canonical URL returns a Basic Authentication challenge (HTTP 401). Enter username `review` and the staging gate password via the browser, then visit `/setup`. Choose a fictional `@example.test` email and a separate strong app password. Use the one-time setup token, then verify `/setup` cannot create a second admin.

## Storage and tests

This Netlify adapter uses a separate encrypted blob key per pharmacy and a separate control key, with strong reads and conditional updates. It does not use a writable server disk. It does not create a pharmacy-owned Supabase project. The existing Node Supabase mode and Cloudflare staging files remain unchanged. This is staging only: no real patient records, payments, calls, WhatsApp, or SMS. The hourly Netlify scheduler generates internal refill reminders only and is active on the published staging site; opening a pharmacy dashboard also refreshes its queue.

Run `npm ci && npm test` locally. The Netlify tests use an in-memory implementation of the documented Blob API and do not validate a real Netlify account, billing plan, or hosted schedule. After publishing, verify the hosted gate and setup page, then create fictional pharmacies and test different prices, sign-in, sale, refill, approval, cross-pharmacy denial, and persistence across a redeploy.
