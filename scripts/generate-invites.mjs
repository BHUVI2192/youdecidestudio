#!/usr/bin/env node
// Usage: SUPABASE_URL=https://xxx.supabase.co SUPABASE_SERVICE_ROLE_KEY=... \
//        SITE_URL=https://onboard.youdecide.studio node scripts/generate-invites.mjs creators.csv
// creators.csv: name,email,source  (header row optional)
// Run this on YOUR machine / server only: it uses the service-role key.
import { readFileSync } from "node:fs";

const { SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, SITE_URL = "https://example.com" } = process.env;
if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) { console.error("Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY"); process.exit(1); }
const file = process.argv[2]; if (!file) { console.error("Pass a CSV file"); process.exit(1); }

const rows = readFileSync(file, "utf8").split(/\r?\n/).map((l) => l.trim()).filter(Boolean)
  .map((l) => l.split(",").map((c) => c.trim()))
  .filter((r, i) => !(i === 0 && /^name$/i.test(r[0])));

console.log("name,email,link");
for (const [name, email = null, source = "instagram"] of rows) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/admin_create_invitation`, {
    method: "POST",
    headers: { apikey: SUPABASE_SERVICE_ROLE_KEY, Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ p_name: name, p_email: email || null, p_source: source }),
  });
  if (!res.ok) { console.error(`! ${name}: ${res.status} ${await res.text()}`); continue; }
  const [row] = await res.json();
  console.log(`${name},${email ?? ""},${SITE_URL}${row.path}`);
}
