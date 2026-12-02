# YouDecide Studio · Creator Onboarding

Invitation-only, multi-stage creator onboarding, built on the "Tides in Motion" scroll-story choreography
(pixel-icon headline morph, card fan → scatter → pile → wheel, sky panel + camera zoom, horizontal manifesto).

## Files
- `index.html` – the whole front end (inline CSS + vanilla JS). Rebuild from `src/` with `node build.mjs`.
- `supabase/migrations/0001_init.sql` – tables, RLS (deny-all to anon), private storage bucket, `admin_create_invitation()`.
- `supabase/functions/invite-api/index.ts` – the only thing the browser talks to (validate / save / sign_upload / submit); holds the service-role key server-side.
- `scripts/generate-invites.mjs` – CSV → personalised links.

## Demo mode
With `YD_CONFIG.supabaseUrl` empty (top of `index.html`) everything runs in localStorage: open `index.html?demo=rahul`.

## Go live
1. `supabase db push` (runs the migration). 2. `supabase functions deploy invite-api` and set `ALLOWED_ORIGINS=https://your-domain`.
3. Put `supabaseUrl` + the public **anon** key in `YD_CONFIG`. Never the service-role key.
4. Host `index.html` with a rewrite of `/invite/*` → `/index.html` (Vercel/Netlify/Cloudflare).
5. Generate links: `SUPABASE_URL=… SUPABASE_SERVICE_ROLE_KEY=… SITE_URL=https://… node scripts/generate-invites.mjs creators.csv`
   → `https://site/invite/rahul?t=<secret>`. The `?t=` token is stored hashed; links without it are rejected (set `require_token=false` per invite to allow bare `/invite/rahul`).

## CRM / n8n
Every start and submission inserts a row in `outbox_events`. Add a Database Webhook (INSERT on that table) pointing at an n8n Webhook node, or poll `delivered_at is null`.
Submitted profiles also have denormalised columns (`primary_category`, `ig_followers`, …) in `creator_profiles`.
