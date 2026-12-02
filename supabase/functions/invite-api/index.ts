// YouDecide Studio · invite-api (Supabase Edge Function, Deno)
// Single endpoint: POST { action, slug, token?, ... }
// Uses the SERVICE ROLE key server-side only. The browser never sees it.
//
// Actions: validate · save · sign_upload · submit
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";
import nodemailer from "npm:nodemailer@6.9.15";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const GMAIL_USER = Deno.env.get("GMAIL_USER") ?? "";
const GMAIL_APP_PASSWORD = Deno.env.get("GMAIL_APP_PASSWORD") ?? "";
const GMAIL_FROM_NAME = Deno.env.get("GMAIL_FROM_NAME") ?? "YouDecide Studio";
const ALLOWED = (Deno.env.get("ALLOWED_ORIGINS") ?? "").split(",").map((s) => s.trim()).filter(Boolean);
const BUCKET = "creator-uploads";
const db = createClient(SUPABASE_URL, SERVICE_KEY, { auth: { persistSession: false } });

// ───────────── field whitelist (mirrors the front-end stage definitions) ─────────────
type Kind = "str" | "text" | "email" | "tel" | "url" | "num" | "date" | "list" | "enum" | "multi" | "file";
interface Spec { k: Kind; max?: number; req?: boolean; opts?: string[]; maxItems?: number; stage: number }
const AGES = ["13–17", "18–24", "25–34", "35–44", "45–54", "55+"];
const CATS = ["Lifestyle","Fashion","Beauty","Travel","Food","Technology","Education","Fitness","Gaming","Entertainment","Comedy","Photography","Business","Finance","Art and Design","Music","Parenting","Automotive","Other"];
const FORMATS = ["Instagram Reels","Instagram Stories","Static Posts","Carousel Posts","YouTube Videos","YouTube Shorts","UGC Content","Product Reviews","Event Appearances","Brand Ambassadorships","Other"];
const SPEC: Record<string, Spec> = {
  fullName: { k: "str", max: 80, req: true, stage: 2 }, preferredName: { k: "str", max: 40, stage: 2 },
  email: { k: "email", req: true, stage: 2 }, mobile: { k: "tel", req: true, stage: 2 },
  city: { k: "str", max: 60, req: true, stage: 2 }, state: { k: "str", max: 60, stage: 2 },
  country: { k: "str", max: 60, req: true, stage: 2 }, language: { k: "str", max: 40, req: true, stage: 2 },
  dob: { k: "date", stage: 2 }, pronouns: { k: "str", max: 40, stage: 2 },

  igUsername: { k: "str", max: 40, req: true, stage: 3 }, igUrl: { k: "url", stage: 3 },
  igFollowers: { k: "num", req: true, stage: 3 }, ytUrl: { k: "url", stage: 3 }, ytSubscribers: { k: "num", stage: 3 },
  otherSocials: { k: "list", max: 200, maxItems: 8, stage: 3 },
  primaryCategory: { k: "enum", opts: CATS, req: true, stage: 3 },
  secondaryCategories: { k: "multi", opts: CATS, maxItems: 5, stage: 3 },
  contentLanguages: { k: "list", max: 40, maxItems: 10, req: true, stage: 3 },
  bio: { k: "text", max: 700, req: true, stage: 3 }, photo: { k: "file", stage: 3 },

  ageGroups: { k: "multi", opts: AGES, req: true, stage: 4 },
  genderF: { k: "num", stage: 4 }, genderM: { k: "num", stage: 4 }, genderO: { k: "num", stage: 4 },
  audienceLocations: { k: "list", max: 60, maxItems: 10, req: true, stage: 4 },
  topCities: { k: "list", max: 60, maxItems: 10, stage: 4 }, audienceLanguage: { k: "str", max: 40, req: true, stage: 4 },
  avgReelViews: { k: "num", req: true, stage: 4 }, avgStoryViews: { k: "num", stage: 4 },
  monthlyReach: { k: "num", stage: 4 }, engagementRate: { k: "num", stage: 4 }, analyticsShot: { k: "file", stage: 4 },

  brandCategories: { k: "multi", opts: CATS, req: true, stage: 5 }, industries: { k: "list", max: 60, maxItems: 12, stage: 5 },
  formats: { k: "multi", opts: FORMATS, req: true, stage: 5 }, campaignTypes: { k: "list", max: 60, maxItems: 10, stage: 5 },
  dreamBrands: { k: "list", max: 60, maxItems: 15, stage: 5 }, pastCollabs: { k: "list", max: 60, maxItems: 25, stage: 5 },
  avoidBrands: { k: "list", max: 60, maxItems: 15, stage: 5 },

  compType: { k: "enum", opts: ["Paid", "Barter", "Both"], req: true, stage: 6 },
  pricingModel: { k: "str", max: 60, stage: 6 }, discussLater: { k: "enum", opts: ["yes", "no"], stage: 6 },
  rateReel: { k: "num", stage: 6 }, rateStory: { k: "num", stage: 6 }, ratePost: { k: "num", stage: 6 }, rateYt: { k: "num", stage: 6 },
  minBudget: { k: "num", stage: 6 }, travel: { k: "str", max: 60, req: true, stage: 6 },
  eventAvail: { k: "str", max: 60, req: true, stage: 6 }, expectations: { k: "text", max: 1200, stage: 6 },

  hasManager: { k: "enum", opts: ["yes", "no"], req: true, stage: 7 }, managerDetails: { k: "str", max: 120, stage: 7 },
  hasAgency: { k: "enum", opts: ["yes", "no"], req: true, stage: 7 }, agencyName: { k: "str", max: 120, stage: 7 },
  hasMediaKit: { k: "enum", opts: ["yes", "no"], req: true, stage: 7 }, mediaKit: { k: "file", stage: 7 },
  portfolioUrl: { k: "url", stage: 7 }, businessEmail: { k: "email", stage: 7 },
  commMethod: { k: "str", max: 40, req: true, stage: 7 },

  goals: { k: "multi", opts: ["Grow my audience","Land brand partnerships","Become a full-time creator","Launch my own product or brand","Reach international audiences","Diversify across platforms","Earn more from my content","Build a stronger community"], req: true, maxItems: 8, stage: 8 },
  visionBrands: { k: "list", max: 60, maxItems: 15, stage: 8 }, expectFromUs: { k: "text", max: 1200, req: true, stage: 8 },
  unique: { k: "text", max: 1200, req: true, stage: 8 }, additionalInfo: { k: "text", max: 1500, stage: 8 },
  consent: { k: "enum", opts: ["yes"], stage: 9 },
};

const EMAIL = /^[^\s@]{1,64}@[^\s@]+\.[^\s@]{2,}$/;
const clean = (s: unknown, max: number) => String(s ?? "").replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, max);
const escHtml = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));

function sanitize(input: Record<string, unknown>, invitationId: string) {
  const out: Record<string, unknown> = {};
  for (const [key, spec] of Object.entries(SPEC)) {
    if (!(key in input)) continue;
    const v = input[key];
    if (v === null || v === undefined || v === "") continue;
    switch (spec.k) {
      case "str": out[key] = clean(v, spec.max ?? 120); break;
      case "text": out[key] = String(v).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").trim().slice(0, spec.max ?? 1000); break;
      case "email": { const s = clean(v, 120).toLowerCase(); if (EMAIL.test(s)) out[key] = s; break; }
      case "tel": { const s = clean(v, 20); if (/^\+?[0-9 ()-]{7,18}$/.test(s)) out[key] = s; break; }
      case "url": { const s = clean(v, 300); try { const u = new URL(s); if (u.protocol === "https:" || u.protocol === "http:") out[key] = u.toString(); } catch { /* drop */ } break; }
      case "num": { const n = Number(v); if (Number.isFinite(n) && n >= 0 && n <= 1e11) out[key] = n; break; }
      case "date": { const s = clean(v, 10); if (/^\d{4}-\d{2}-\d{2}$/.test(s)) out[key] = s; break; }
      case "enum": { const s = clean(v, 60); if (!spec.opts || spec.opts.includes(s)) out[key] = s; break; }
      case "multi": case "list": {
        if (!Array.isArray(v)) break;
        let arr = v.map((x) => clean(x, spec.max ?? 60)).filter(Boolean).slice(0, spec.maxItems ?? 20);
        if (spec.k === "multi" && spec.opts) arr = arr.filter((x) => spec.opts!.includes(x));
        out[key] = [...new Set(arr)]; break;
      }
      case "file": {
        const f = v as { path?: string; name?: string; size?: number; mime?: string };
        // only accept paths inside this invitation's own folder
        if (f && typeof f.path === "string" && f.path.startsWith(invitationId + "/") && !f.path.includes("..")) {
          out[key] = { path: f.path, name: clean(f.name, 120), size: Number(f.size) || 0, mime: clean(f.mime, 60) };
        }
        break;
      }
    }
  }
  return out;
}

function missing(d: Record<string, unknown>): { key: string; stage: number }[] {
  const miss: { key: string; stage: number }[] = [];
  const empty = (v: unknown) => v === undefined || v === null || v === "" || (Array.isArray(v) && v.length === 0);
  for (const [key, spec] of Object.entries(SPEC)) if (spec.req && empty(d[key])) miss.push({ key, stage: spec.stage });
  if (d.hasManager === "yes" && empty(d.managerDetails)) miss.push({ key: "managerDetails", stage: 7 });
  if (d.hasAgency === "yes" && empty(d.agencyName)) miss.push({ key: "agencyName", stage: 7 });
  const sum = Number(d.genderF ?? 0) + Number(d.genderM ?? 0) + Number(d.genderO ?? 0);
  if (sum > 100) miss.push({ key: "genderF", stage: 4 });
  if (d.consent !== "yes") miss.push({ key: "consent", stage: 9 });
  return miss;
}

// ───────────── helpers ─────────────
const enc = new TextEncoder();
async function sha256Hex(s: string) {
  const buf = await crypto.subtle.digest("SHA-256", enc.encode(s));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
function safeEq(a: string, b: string) {
  if (a.length !== b.length) return false;
  let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}
const hits = new Map<string, number[]>(); // per-isolate best-effort rate limit
function limited(key: string, max: number, windowMs = 60_000) {
  const now = Date.now(); const arr = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  arr.push(now); hits.set(key, arr); return arr.length > max;
}
function originOk(origin: string) {
  if (!origin || ALLOWED.length === 0) return true;
  if (ALLOWED.includes(origin)) return true;
  return /^https:\/\/youdecidestudio(-[a-z0-9-]+)?\.vercel\.app$/i.test(origin);
}
function cors(req: Request) {
  const origin = req.headers.get("origin") ?? "";
  const ok = ALLOWED.length === 0 ? "*" : originOk(origin) ? origin : ALLOWED[0];
  return { "Access-Control-Allow-Origin": ok, "Vary": "Origin", "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info", "Access-Control-Allow-Methods": "POST, OPTIONS" };
}
const json = (req: Request, body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors(req), "Content-Type": "application/json", "Cache-Control": "no-store" } });

async function loadInvitation(slug: string, token: string | undefined) {
  if (!/^[a-z0-9][a-z0-9-]{1,62}$/.test(slug)) return { err: "invalid" as const };
  const { data: inv } = await db.from("invitations").select("*").eq("slug", slug).maybeSingle();
  if (!inv) return { err: "invalid" as const };
  if (inv.status === "revoked") return { err: "revoked" as const };
  if (new Date(inv.expires_at).getTime() < Date.now() && inv.status !== "completed") return { err: "expired" as const };
  if (inv.require_token) {
    if (!token || !inv.token_hash || !safeEq(await sha256Hex(token), inv.token_hash)) return { err: "invalid" as const };
  }
  return { inv };
}

const FILE_RULES: Record<string, { mimes: string[]; max: number }> = {
  photo: { mimes: ["image/jpeg", "image/png", "image/webp"], max: 5 * 1024 * 1024 },
  analytics: { mimes: ["image/jpeg", "image/png", "image/webp", "application/pdf"], max: 8 * 1024 * 1024 },
  mediakit: { mimes: ["application/pdf"], max: 15 * 1024 * 1024 },
};
const EXT: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "application/pdf": "pdf" };

async function signedFiles(d: Record<string, any>) {
  const urls: Record<string, string> = {};
  for (const k of ["photo", "analyticsShot", "mediaKit"]) {
    const p = d?.[k]?.path; if (!p) continue;
    const { data } = await db.storage.from(BUCKET).createSignedUrl(p, 3600);
    if (data?.signedUrl) urls[k] = data.signedUrl;
  }
  return urls;
}

// ───────────── handler ─────────────
Deno.serve(async (req) => {
  const origin = req.headers.get("origin") ?? "";
  if (ALLOWED.length > 0 && origin && !originOk(origin)) return json(req, { error: "forbidden_origin" }, 403);
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors(req) });
  if (req.method !== "POST") return json(req, { error: "method" }, 405);
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (limited("ip:" + ip, 120)) return json(req, { error: "rate_limited" }, 429);

  let body: any;
  try { body = await req.json(); } catch { return json(req, { error: "bad_json" }, 400); }
  if (JSON.stringify(body).length > 120_000) return json(req, { error: "too_large" }, 413);
  const { action, slug, token } = body ?? {};
  if (action === "request_invite") {
    if (limited("req:" + ip, 10)) return json(req, { error: "rate_limited" }, 429);
    const name = clean(body.name, 80);
    const email = clean(body.email, 120).toLowerCase();
    const igRaw = clean(body.igUsername, 120)
      .replace(/^(?:https?:\/\/)?(?:www\.)?(?:instagram\.com|instagr\.am)\//i, "")
      .replace(/^@/, "")
      .replace(/[/?#].*$/, "")
      .toLowerCase();
    if (name.length < 2) return json(req, { error: "bad_name" }, 400);
    if (!EMAIL.test(email)) return json(req, { error: "bad_email" }, 400);
    if (!/^[a-z0-9._]{1,30}$/.test(igRaw)) return json(req, { error: "bad_ig" }, 400);

    const { data: created, error: rpcErr } = await db.rpc("admin_create_invitation", {
      p_name: name,
      p_email: email,
      p_source: "instagram_reel",
      p_note: "@" + igRaw,
    });
    const row = Array.isArray(created) ? created[0] : created;
    if (rpcErr || !row?.slug || !row?.token) return json(req, { error: "create_failed" }, 500);

    const { data: invRow } = await db.from("invitations").select("id").eq("slug", row.slug).single();
    if (invRow) {
      const prefill = {
        fullName: name,
        preferredName: name.split(" ")[0].slice(0, 40),
        email,
        igUsername: igRaw,
        igUrl: `https://instagram.com/${igRaw}`,
      };
      await db.from("creator_profiles").insert({
        invitation_id: invRow.id,
        draft: prefill,
        full_name: name,
        email,
        instagram: igRaw,
      });
    }

    let baseUrl = "";
    const rawSite = clean(body.siteUrl ?? req.headers.get("origin") ?? "", 200);
    try { const u = new URL(rawSite); if (u.protocol === "https:" || u.protocol === "http:") baseUrl = u.origin; } catch {}
    const inviteUrl = baseUrl ? `${baseUrl}${row.path}` : row.path;
    const first = name.split(" ")[0];
    let emailSent = false;
    if (GMAIL_USER && GMAIL_APP_PASSWORD && baseUrl) {
      try {
        const tx = nodemailer.createTransport({
          service: "gmail",
          auth: { user: GMAIL_USER, pass: GMAIL_APP_PASSWORD },
        });
        const safeFirst = escHtml(first);
        const safeUrl = escHtml(inviteUrl);
        await tx.sendMail({
          from: `"${GMAIL_FROM_NAME}" <${GMAIL_USER}>`,
          to: email,
          subject: `${first}, your YouDecide Studio creator invitation`,
          text: `Hey ${first},\n\nYou're invited to the YouDecide Studio Creator Network.\n\nOpen your creator profile (~10 mins, one question at a time):\n${inviteUrl}\n\nYour progress saves automatically — if you pause halfway, just open this email and click the link again to pick up right where you left off.\n\n— YouDecide Studio`,
          html: `<!doctype html><html><body style="margin:0;padding:24px 12px;background:#E5E7FF;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Inter,Arial,sans-serif;color:#0A0B38">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;margin:0 auto;background:#FFFFFF;border-radius:20px;overflow:hidden;border:1px solid #CCCFFF">
  <tr>
    <td style="background:#0A0B38;padding:22px 28px;border-bottom:3px solid #FFD166">
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
        <tr>
          <td style="vertical-align:middle">
            <table role="presentation" cellspacing="0" cellpadding="0">
              <tr>
                <td style="width:40px;height:40px;border-radius:11px;background:#1920F0;text-align:center;vertical-align:middle;font-family:Arial,sans-serif;font-weight:800;font-size:21px;color:#FFFFFF;letter-spacing:-1px">Y<span style="color:#FFD166">.</span></td>
                <td style="padding-left:12px;vertical-align:middle">
                  <div style="font-size:13px;font-weight:700;letter-spacing:.16em;color:#FFFFFF;text-transform:uppercase">YouDecide Studio</div>
                  <div style="font-size:11px;letter-spacing:.12em;color:#99A0FF;text-transform:uppercase;margin-top:2px">Creator Network</div>
                </td>
              </tr>
            </table>
          </td>
          <td align="right" style="vertical-align:middle">
            <span style="display:inline-block;padding:5px 11px;border-radius:999px;background:#FFD166;color:#0A0B38;font-size:10px;font-weight:700;letter-spacing:.12em;text-transform:uppercase">Invited</span>
          </td>
        </tr>
      </table>
    </td>
  </tr>
  <tr>
    <td style="background:#1920F0;padding:26px 28px 24px;color:#FFFFFF">
      <h1 style="margin:0 0 8px;font-family:Georgia,'Times New Roman',serif;font-weight:400;font-size:28px;line-height:1.18;color:#FFFFFF">Hey ${safeFirst}, your pass is waiting.</h1>
      <p style="margin:0;font-size:14.5px;line-height:1.55;color:#E5E7FF">Your personal creator onboarding link is ready. Take your time — it only takes about 10 minutes.</p>
    </td>
  </tr>
  <tr>
    <td style="padding:26px 28px 28px">
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:0 0 22px;background:#F5F5FF;border-radius:14px;border:1px solid #E5E7FF">
        <tr><td style="padding:14px 18px;font-size:14px;line-height:1.55;color:#0A0B38"><b style="color:#1920F0">01 ·</b> One question at a time, built around your creative story.</td></tr>
        <tr><td style="padding:0 18px 14px;font-size:14px;line-height:1.55;color:#0A0B38"><b style="color:#1920F0">02 ·</b> Drafts save automatically — pause and resume anytime from this email.</td></tr>
        <tr><td style="padding:0 18px 14px;font-size:14px;line-height:1.55;color:#0A0B38"><b style="color:#1920F0">03 ·</b> Get your verified <b>YouDecide Creator Pass</b> at the end.</td></tr>
      </table>
      <table role="presentation" cellspacing="0" cellpadding="0" style="margin:0 0 22px">
        <tr>
          <td style="border-radius:12px;background:#1920F0">
            <a href="${safeUrl}" style="display:inline-block;padding:14px 26px;font-size:15px;font-weight:600;color:#FFFFFF;text-decoration:none">Open my creator profile →</a>
          </td>
        </tr>
      </table>
      <p style="margin:0;font-size:12.5px;line-height:1.55;color:#4F5599;word-break:break-all">Or copy your personal link:<br><a href="${safeUrl}" style="color:#1920F0;text-decoration:underline">${safeUrl}</a></p>
    </td>
  </tr>
  <tr>
    <td style="padding:16px 28px;background:#F5F5FF;border-top:1px solid #E5E7FF;font-size:12px;color:#4F5599">
      YouDecide Studio · Keep this email to return to your profile anytime.
    </td>
  </tr>
</table>
</body></html>`,
        });
        emailSent = true;
      } catch (mailErr) {
        console.error("sendMail failed:", mailErr);
      }
    }
    return json(req, { ok: true, slug: row.slug, token: row.token, path: row.path, emailSent });
  }
  if (typeof slug !== "string") return json(req, { error: "invalid" }, 400);
  if (action === "validate" && limited("v:" + ip, 20)) return json(req, { error: "rate_limited" }, 429);

  const { inv, err } = await loadInvitation(slug, typeof token === "string" ? token : undefined);
  if (err || !inv) return json(req, { error: err ?? "invalid" }, err === "invalid" ? 404 : 410);

  // ensure a profile row exists
  let { data: prof } = await db.from("creator_profiles").select("*").eq("invitation_id", inv.id).maybeSingle();
  if (!prof) {
    const ins = await db.from("creator_profiles").insert({ invitation_id: inv.id }).select("*").single();
    prof = ins.data;
  }

  switch (action) {
    case "validate": {
      if (!inv.first_opened_at) {
        await db.from("invitations").update({ first_opened_at: new Date().toISOString(), status: inv.status === "invited" ? "started" : inv.status }).eq("id", inv.id);
        await db.from("outbox_events").insert({ type: "creator.started", payload: { slug: inv.slug, name: inv.creator_name, source: inv.source } });
      }
      const d = (prof.status === "submitted" ? prof.data : prof.draft) ?? {};
      return json(req, {
        name: inv.creator_name, email: inv.creator_email ?? null, status: prof.status, stage: prof.stage,
        draft: d, updatedAt: prof.updated_at, reference: prof.reference, submittedAt: prof.submitted_at,
        fileUrls: await signedFiles(d),
      });
    }

    case "save": {
      if (prof.status === "submitted") return json(req, { error: "already_submitted" }, 409);
      if (limited("s:" + inv.id, 60)) return json(req, { error: "rate_limited" }, 429);
      const incoming = sanitize(body.data ?? {}, inv.id);
      const stage = Math.min(10, Math.max(2, Number(body.stage) || prof.stage));
      // replace whole draft with the sanitised client state (client holds the full draft)
      const { data: up } = await db.from("creator_profiles").update({
        draft: incoming, stage,
        full_name: (incoming.fullName as string) ?? null, email: (incoming.email as string) ?? null,
        instagram: (incoming.igUsername as string) ?? null, primary_category: (incoming.primaryCategory as string) ?? null,
        ig_followers: (incoming.igFollowers as number) ?? null,
      }).eq("id", prof.id).select("updated_at").single();
      return json(req, { ok: true, updatedAt: up?.updated_at });
    }

    case "sign_upload": {
      if (prof.status === "submitted") return json(req, { error: "already_submitted" }, 409);
      if (limited("u:" + inv.id, 15)) return json(req, { error: "rate_limited" }, 429);
      const rule = FILE_RULES[String(body.kind)];
      const mime = String(body.mime ?? ""); const size = Number(body.size) || 0;
      if (!rule || !rule.mimes.includes(mime)) return json(req, { error: "bad_type" }, 400);
      if (size <= 0 || size > rule.max) return json(req, { error: "too_big", max: rule.max }, 400);
      const path = `${inv.id}/${body.kind}-${crypto.randomUUID()}.${EXT[mime]}`;
      const { data, error } = await db.storage.from(BUCKET).createSignedUploadUrl(path);
      if (error || !data) return json(req, { error: "sign_failed" }, 500);
      await db.from("creator_files").insert({ invitation_id: inv.id, kind: body.kind, path, mime, size_bytes: size });
      return json(req, { path, token: data.token, signedUrl: data.signedUrl });
    }

    case "submit": {
      if (limited("sub:" + inv.id, 10)) return json(req, { error: "rate_limited" }, 429);
      if (prof.status === "submitted") return json(req, { ok: true, reference: prof.reference, already: true });
      const data = sanitize(body.data ?? {}, inv.id);
      const miss = missing(data);
      if (miss.length) return json(req, { error: "incomplete", missing: miss }, 422);
      const alpha = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
      const rnd = crypto.getRandomValues(new Uint8Array(6));
      const reference = `YD-${new Date().getFullYear()}-${[...rnd].map((b) => alpha[b % alpha.length]).join("")}`;
      const now = new Date().toISOString();
      const { error } = await db.from("creator_profiles").update({
        status: "submitted", data, draft: data, stage: 10, reference, submitted_at: now,
        full_name: data.fullName as string, email: data.email as string, instagram: data.igUsername as string,
        primary_category: data.primaryCategory as string, ig_followers: data.igFollowers as number,
      }).eq("id", prof.id).eq("status", "draft");
      if (error) return json(req, { error: "submit_failed" }, 500);
      await db.from("invitations").update({ status: "completed", completed_at: now }).eq("id", inv.id);
      await db.from("outbox_events").insert({ type: "creator.submitted", payload: { reference, invitation: inv.slug, profile_id: prof.id, data } });
      return json(req, { ok: true, reference });
    }

    default: return json(req, { error: "unknown_action" }, 400);
  }
});
