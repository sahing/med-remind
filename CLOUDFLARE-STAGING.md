# MedRemind on Cloudflare Workers Free

This is an authenticated test-only deployment, not an approved pharmacy production environment. It uses the original business routes with Workers static assets, SQLite-backed Durable Objects (one per pharmacy and a separate control database), and a five-minute queue-generation schedule. The existing Node and Supabase modes remain available and unchanged in scope. No real reminders, payments, customer information, Google OAuth or Supabase provisioning are enabled in this Worker. Keep the sample data fictional. Do not import production data.

## Deploy

Use a Wrangler release supporting SQLite Durable Objects and asset bindings (tested target: 4.176.0). In your Cloudflare account enable Workers Free; do not upgrade. The prescribed deployment name is `med-remind`. Keep `workers.dev` and preview URLs disabled. Install/use Wrangler in a trusted authenticated shell or connect a GitHub branch specifically for this project.

Define five unique private secrets in the Worker: `DATA_KEY`, `PASSWORD_PEPPER`, `SETUP_TOKEN`, `STAGING_GATE`, and `CRON_SECRET`. Generate each separately with Node `randomBytes(32).toString('hex')` from a trusted terminal or password manager. Keep the values in a private vault, never Git or chat. Loss of the data key prevents existing test data from opening; do not rotate keys over a populated database without a migration. The app fails closed when the secrets are missing.

Run `wrangler deploy` and attach exactly `medremind.gpage.in` as a Workers custom domain after checking no conflicting record exists. Leave other DNS records and apps alone. The configured origin must exactly match this domain. Unauthenticated requests should receive 401; the separate staging browser prompt username is `review` with the `STAGING_GATE` value as its password. Then visit `/setup` and create a fictional `@example.test` owner using the one-time `SETUP_TOKEN` and an independent app password. Open a different browser profile for a fictional pharmacy. The app stores a Secure session cookie and locks first-run setup after the first success.

## Checks

Verify the staging banner, browser gate, owner setup and one-time lock, pharmacy sign-in, separate tenant states, test sale, internal confirmation link, opt-out, payment reference approval and suspension. Confirm the same test records survive a Worker restart. Verify scheduled jobs in the hosted environment; the five-minute schedule is approximate and only builds the internal queue. Worker and SQLite Free limits apply; this version bounds state blobs and is intended for small fictional datasets.

## Reproduce localhost Workers checks

In an ignored `.dev.vars` file, set the five staging secrets to independently generated test-only values. Set `APP_ORIGIN=https://127.0.0.1:18760`. Start `wrangler dev` on loopback with the local HTTPS protocol and a locally trusted test certificate for 127.0.0.1; pass a unique `--persist-to` directory. If needed set `NODE_EXTRA_CA_CERTS` to that test certificate. Run `node test/worker-smoke.mjs`, restart the same local Worker against that same isolated persistence directory, and run `node test/worker-smoke.mjs --after-restart`. Never run this script against production or a real pharmacy. It creates fictional accounts and transactions and expects a fresh local database for its first invocation.

For Git-backed builds of the existing Worker, select `feature/byod-dynamic-pricing` as the production branch of **this staging Worker**. Keep the application's `main` branch unchanged.

Pricing is set by Super Admin as a default for new pharmacies or individually for existing pharmacies. ₹0 requires no payment and respects suspension. Saving a new default does not reprice existing pharmacies. A submitted payment reference records the price at submission, and approval remains manual and simulated in staging.
