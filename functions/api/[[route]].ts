// שרת קטן לאתר (Cloudflare Pages Functions + מסד D1, חינם).
// שומר פניות של מוכרים ומחפשים, תמונות, ומשרת את עמוד הניהול.
// הגדרות שנדרשות בלוח הבקרה של Cloudflare Pages (ולא בקוד):
//   DB              קישור (binding) למסד D1
//   ADMIN_PASSWORD  סוד: הסיסמה לעמוד הניהול. בעל העסק מקליד אותה בעצמו.

interface D1Result<T = Record<string, unknown>> { results: T[] }
interface D1Prepared {
  bind(...values: unknown[]): D1Prepared;
  first<T = Record<string, unknown>>(): Promise<T | null>;
  all<T = Record<string, unknown>>(): Promise<D1Result<T>>;
  run(): Promise<unknown>;
}
interface D1Database {
  prepare(sql: string): D1Prepared;
  batch(statements: D1Prepared[]): Promise<unknown>;
  exec(sql: string): Promise<unknown>;
}
import { matchSellerToBuyer } from "../../lib/match.ts";

interface Env { DB?: D1Database; ADMIN_PASSWORD?: string }
interface Ctx { request: Request; env: Env }

const TERMS_VERSION = "2026-12";
const MAX_PHOTOS = 40; // תמונות + מסמכים לפנייה
const MAX_PHOTO_BYTES = 1_800_000; // מגבלת שורה ב-D1 היא 2MB
const ADMIN_SESSION_MS = 8 * 3600_000;
const MAX_LOGIN_FAILS = 5;
const LOGIN_WINDOW_MS = 15 * 60_000;
const MAX_LEADS_PER_DAY_PER_IP = 15;
const STATUSES = ["new", "active", "handling", "closed"];

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS leads (
    id TEXT PRIMARY KEY, ref TEXT NOT NULL, kind TEXT NOT NULL, lang TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'new', name TEXT, phone TEXT, data TEXT NOT NULL,
    notes TEXT DEFAULT '', terms_version TEXT NOT NULL, terms_at INTEGER NOT NULL,
    token_hash TEXT NOT NULL, ip_hash TEXT, created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS photos (
    id TEXT PRIMARY KEY, lead_id TEXT NOT NULL, slot TEXT NOT NULL, mime TEXT NOT NULL,
    size INTEGER NOT NULL, bytes BLOB NOT NULL, created_at INTEGER NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS photos_lead ON photos(lead_id)`,
  `CREATE INDEX IF NOT EXISTS leads_ip ON leads(ip_hash, created_at)`,
  `CREATE INDEX IF NOT EXISTS leads_kind_status ON leads(kind, status, created_at)`,
  `CREATE INDEX IF NOT EXISTS leads_ref ON leads(ref)`,
  `CREATE TABLE IF NOT EXISTS login_fails (ip_hash TEXT NOT NULL, at INTEGER NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS login_fails_ip ON login_fails(ip_hash, at)`,
];

// שדות שנוספו אחרי ההשקה. כל שורה רצה בנפרד, ושגיאת "עמודה קיימת" מתעלמים ממנה.
const MIGRATIONS = [
  `ALTER TABLE leads ADD COLUMN published INTEGER NOT NULL DEFAULT 0`,
  `ALTER TABLE leads ADD COLUMN approved INTEGER NOT NULL DEFAULT 1`,
  `ALTER TABLE leads ADD COLUMN source TEXT NOT NULL DEFAULT 'site'`,
  `ALTER TABLE leads ADD COLUMN agent_id TEXT`,
  `ALTER TABLE leads ADD COLUMN for_buyer TEXT`,
  `CREATE TABLE IF NOT EXISTS agents (
    id TEXT PRIMARY KEY, name TEXT NOT NULL, phone TEXT, code_hash TEXT NOT NULL UNIQUE,
    active INTEGER NOT NULL DEFAULT 1, created_at INTEGER NOT NULL)`,
];

let schemaReady = false;
async function db(env: Env): Promise<D1Database> {
  if (!env.DB) throw new HttpError(503, "storage_not_configured");
  if (!schemaReady) {
    await env.DB.batch(SCHEMA.map((s) => env.DB!.prepare(s)));
    for (const m of MIGRATIONS) {
      try { await env.DB.prepare(m).run(); } catch { /* כבר קיים */ }
    }
    // אינדקסים לחיפושים הנפוצים (אחרי שהעמודות קיימות)
    for (const ix of [
      `CREATE INDEX IF NOT EXISTS leads_catalog ON leads(kind, published, approved, status, updated_at)`,
      `CREATE INDEX IF NOT EXISTS leads_for_buyer ON leads(for_buyer)`,
      `CREATE INDEX IF NOT EXISTS leads_agent ON leads(agent_id, created_at)`,
    ]) {
      try { await env.DB.prepare(ix).run(); } catch { /* */ }
    }
    schemaReady = true;
  }
  return env.DB;
}

class HttpError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });
}

async function sha256(text: string) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function randomHex(bytes: number) {
  const a = new Uint8Array(bytes);
  crypto.getRandomValues(a);
  return [...a].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function makeRef(kind: string) {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const a = new Uint8Array(5);
  crypto.getRandomValues(a);
  return (kind === "seller" ? "S-" : "B-") + [...a].map((b) => alphabet[b % alphabet.length]).join("");
}

function safeEqual(a: string, b: string) {
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}

function normalizePhone(raw: unknown) {
  const digits = String(raw ?? "").replace(/\D/g, "");
  const local = digits.startsWith("972") ? "0" + digits.slice(3) : digits;
  return /^0\d{8,9}$/.test(local) ? local : null;
}

function clip(v: unknown, max: number) {
  return String(v ?? "").trim().slice(0, max);
}

/** מנקה אובייקט נתונים: רק מחרוזות, מספרים, בוליאנים ומערכים של מחרוזות, באורך מוגבל */
function cleanData(input: unknown) {
  if (!input || typeof input !== "object" || Array.isArray(input)) throw new HttpError(400, "bad_data");
  const out: Record<string, string | number | boolean | string[]> = {};
  for (const [k, v] of Object.entries(input as Record<string, unknown>).slice(0, 80)) {
    if (!/^[a-zA-Z0-9_]{1,40}$/.test(k)) continue;
    if (typeof v === "string") { const s = v.trim().slice(0, 600); if (s) out[k] = s; }
    else if (typeof v === "number" && Number.isFinite(v)) out[k] = v;
    else if (typeof v === "boolean") out[k] = v;
    else if (Array.isArray(v)) out[k] = v.filter((x) => typeof x === "string").slice(0, 30).map((x) => (x as string).slice(0, 80));
  }
  return out;
}

async function readJson(request: Request, limit = 40_000) {
  const text = await request.text();
  if (text.length > limit) throw new HttpError(413, "too_large");
  try { return JSON.parse(text); } catch { throw new HttpError(400, "bad_json"); }
}

/** טביעה חד-כיוונית של כתובת IP, עם מלח סודי (נגזר מהסיסמה ששמורה רק ב-Cloudflare) */
async function ipHashOf(request: Request, env: Env) {
  const ip = request.headers.get("cf-connecting-ip") || "";
  return (await sha256("tb:" + (env.ADMIN_PASSWORD || "") + ":" + ip)).slice(0, 24);
}

async function hmac(key: string, data: string) {
  const k = await crypto.subtle.importKey("raw", new TextEncoder().encode(key), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", k, new TextEncoder().encode(data));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

/** כניסת מנהל: בודקת סיסמה, חוסמת אחרי 5 ניסיונות כושלים ב-15 דקות, ומחזירה אסימון זמני (8 שעות). הסיסמה לא נשמרת בדפדפן. */
async function adminLogin(request: Request, env: Env) {
  if (!env.ADMIN_PASSWORD) throw new HttpError(503, "admin_not_configured");
  const d = await db(env);
  const ipHash = await ipHashOf(request, env);
  const now = Date.now();
  const fails = await d.prepare("SELECT COUNT(*) AS n FROM login_fails WHERE ip_hash = ? AND at > ?").bind(ipHash, now - LOGIN_WINDOW_MS).first<{ n: number }>();
  if ((fails?.n ?? 0) >= MAX_LOGIN_FAILS) throw new HttpError(429, "locked");
  const body = await readJson(request, 2000);
  const given = String(body.password || "");
  const ok = safeEqual(await sha256(given), await sha256(env.ADMIN_PASSWORD));
  if (!ok) {
    await d.batch([
      d.prepare("INSERT INTO login_fails (ip_hash, at) VALUES (?, ?)").bind(ipHash, now),
      d.prepare("DELETE FROM login_fails WHERE at < ?").bind(now - 86_400_000),
    ]);
    await new Promise((r) => setTimeout(r, 800));
    throw new HttpError(401, "unauthorized");
  }
  await d.prepare("DELETE FROM login_fails WHERE ip_hash = ?").bind(ipHash).run(); // כניסה מוצלחת מאפסת את המונה
  const exp = now + ADMIN_SESSION_MS;
  const nonce = randomHex(8);
  const token = `${exp}.${nonce}.${await hmac("admin-session:" + env.ADMIN_PASSWORD, `${exp}.${nonce}`)}`;
  return json({ ok: true, token, exp });
}

async function requireAdmin(request: Request, env: Env) {
  if (!env.ADMIN_PASSWORD) throw new HttpError(503, "admin_not_configured");
  const given = (request.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  const [expStr, nonce, sig] = given.split(".");
  const exp = Number(expStr);
  const valid =
    !!sig && Number.isFinite(exp) && exp > Date.now() &&
    safeEqual(sig, await hmac("admin-session:" + env.ADMIN_PASSWORD, `${expStr}.${nonce}`));
  if (!valid) throw new HttpError(401, "unauthorized");
}

async function leadByToken(d: D1Database, id: string, token: string) {
  const lead = await d.prepare("SELECT * FROM leads WHERE id = ?").bind(id).first<Record<string, unknown>>();
  if (!lead) throw new HttpError(404, "not_found");
  if (!token || !safeEqual(await sha256(token), String(lead.token_hash))) throw new HttpError(403, "forbidden");
  return lead;
}

function publicLead(lead: Record<string, unknown>, photos: Record<string, unknown>[]) {
  return {
    published: lead.published, approved: lead.approved, source: lead.source, agent_id: lead.agent_id, for_buyer: lead.for_buyer,
    id: lead.id, ref: lead.ref, kind: lead.kind, lang: lead.lang, status: lead.status,
    name: lead.name, phone: lead.phone, data: JSON.parse(String(lead.data || "{}")),
    notes: lead.notes, terms_version: lead.terms_version, terms_at: lead.terms_at,
    created_at: lead.created_at, updated_at: lead.updated_at,
    photos: photos.map((p) => ({ id: p.id, slot: p.slot, size: p.size })),
  };
}

async function photosOf(d: D1Database, leadId: string) {
  return (await d.prepare("SELECT id, slot, size FROM photos WHERE lead_id = ? ORDER BY created_at").bind(leadId).all()).results;
}

// ---------- נתיבים ----------

async function createLead(request: Request, env: Env) {
  const body = await readJson(request);
  if (body.website) return json({ ok: true, id: "x", ref: "S-XXXXX", token: "x" }); // מלכודת לבוטים
  const kind = body.kind === "seller" || body.kind === "buyer" ? body.kind : null;
  if (!kind) throw new HttpError(400, "bad_kind");
  if (body.terms !== TERMS_VERSION) throw new HttpError(400, "terms_required");
  const phone = normalizePhone(body.phone);
  if (!phone) throw new HttpError(400, "bad_phone");
  const name = clip(body.name, 60);
  if (!name) throw new HttpError(400, "name_required");
  const lang = body.lang === "en" ? "en" : "he";
  const data = cleanData(body.data);

  const d = await db(env);
  const ipHash = await ipHashOf(request, env);
  const now = Date.now();
  const recent = await d.prepare("SELECT COUNT(*) AS n FROM leads WHERE ip_hash = ? AND created_at > ?").bind(ipHash, now - 86_400_000).first<{ n: number }>();
  if ((recent?.n ?? 0) >= MAX_LEADS_PER_DAY_PER_IP) throw new HttpError(429, "too_many");

  const id = crypto.randomUUID();
  const ref = makeRef(kind);
  const token = randomHex(20);
  await d.prepare(
    `INSERT INTO leads (id, ref, kind, lang, status, name, phone, data, notes, terms_version, terms_at, token_hash, ip_hash, created_at, updated_at)
     VALUES (?, ?, ?, ?, 'new', ?, ?, ?, '', ?, ?, ?, ?, ?, ?)`
  ).bind(id, ref, kind, lang, name, phone, JSON.stringify(data), TERMS_VERSION, now, await sha256(token), ipHash, now, now).run();
  return json({ ok: true, id, ref, token });
}

async function addPhoto(request: Request, env: Env, leadId: string, url: URL) {
  const d = await db(env);
  const isAdmin = !!request.headers.get("authorization");
  if (isAdmin) await requireAdmin(request, env);
  else await leadByToken(d, leadId, url.searchParams.get("t") || "");
  const mime = (request.headers.get("content-type") || "").split(";")[0];
  if (!["image/jpeg", "image/webp", "image/png", "application/pdf"].includes(mime)) throw new HttpError(415, "bad_type");
  const buf = await request.arrayBuffer();
  if (buf.byteLength === 0 || buf.byteLength > MAX_PHOTO_BYTES) throw new HttpError(413, "photo_too_large");
  const count = await d.prepare("SELECT COUNT(*) AS n FROM photos WHERE lead_id = ?").bind(leadId).first<{ n: number }>();
  if ((count?.n ?? 0) >= MAX_PHOTOS) throw new HttpError(409, "too_many_photos");
  const slot = clip(url.searchParams.get("slot"), 30).replace(/[^a-z0-9_-]/gi, "") || "other";
  if (mime === "application/pdf") {
    // בדיקה שזה באמת PDF ולא קובץ אחר עם שם מזויף
    const head = new Uint8Array(buf.slice(0, 5));
    if (String.fromCharCode(...head) !== "%PDF-") throw new HttpError(415, "bad_type");
  }
  const id = crypto.randomUUID();
  const now = Date.now();
  await d.batch([
    d.prepare("INSERT INTO photos (id, lead_id, slot, mime, size, bytes, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)").bind(id, leadId, slot, mime, buf.byteLength, buf, now),
    d.prepare("UPDATE leads SET updated_at = ? WHERE id = ?").bind(now, leadId),
  ]);
  return json({ ok: true, id, slot });
}

async function getPhoto(request: Request, env: Env, photoId: string, url: URL) {
  const d = await db(env);
  const photo = await d.prepare("SELECT * FROM photos WHERE id = ?").bind(photoId).first<Record<string, unknown>>();
  if (!photo) throw new HttpError(404, "not_found");
  if (request.headers.get("authorization")) await requireAdmin(request, env);
  else await leadByToken(d, String(photo.lead_id), url.searchParams.get("t") || "");
  const bytes = photo.bytes as ArrayBuffer | number[];
  const body = bytes instanceof ArrayBuffer ? bytes : new Uint8Array(bytes as number[]);
  return new Response(body, {
    headers: {
      "content-type": String(photo.mime),
      "cache-control": "private, no-store",
      "x-content-type-options": "nosniff",
      "content-disposition": `inline; filename="${String(photo.slot)}.${photo.mime === "application/pdf" ? "pdf" : "jpg"}"`,
    },
  });
}

async function deletePhotoByOwner(env: Env, photoId: string, url: URL) {
  const d = await db(env);
  const photo = await d.prepare("SELECT lead_id FROM photos WHERE id = ?").bind(photoId).first<{ lead_id: string }>();
  if (!photo) throw new HttpError(404, "not_found");
  await leadByToken(d, photo.lead_id, url.searchParams.get("t") || "");
  await d.prepare("DELETE FROM photos WHERE id = ?").bind(photoId).run();
  return json({ ok: true });
}

async function myLead(request: Request, env: Env, url: URL) {
  const d = await db(env);
  const id = url.searchParams.get("id") || "";
  const lead = await leadByToken(d, id, url.searchParams.get("t") || "");
  if (request.method === "DELETE") {
    await d.batch([d.prepare("DELETE FROM photos WHERE lead_id = ?").bind(id), d.prepare("DELETE FROM leads WHERE id = ?").bind(id)]);
    return json({ ok: true });
  }
  if (request.method === "PATCH") {
    const body = await readJson(request);
    const data = body.replace ? cleanData(body.data) : { ...JSON.parse(String(lead.data || "{}")), ...cleanData(body.data) };
    const name = typeof body.name === "string" && clip(body.name, 60) ? clip(body.name, 60) : null;
    const phone = body.phone !== undefined ? normalizePhone(body.phone) : null;
    await d.prepare("UPDATE leads SET data = ?, name = COALESCE(?, name), phone = COALESCE(?, phone), updated_at = ? WHERE id = ?")
      .bind(JSON.stringify(data), name, phone, Date.now(), id).run();
    return json({ ok: true });
  }
  return json(publicLead(lead, await photosOf(d, id)));
}

async function adminList(env: Env) {
  const d = await db(env);
  const leads = (await d.prepare("SELECT * FROM leads ORDER BY created_at DESC LIMIT 2000").all()).results;
  const photos = (await d.prepare("SELECT id, lead_id, slot, size FROM photos ORDER BY created_at").all()).results;
  const byLead = new Map<string, Record<string, unknown>[]>();
  for (const p of photos) {
    const k = String(p.lead_id);
    if (!byLead.has(k)) byLead.set(k, []);
    byLead.get(k)!.push(p);
  }
  return json({ leads: leads.map((l) => publicLead(l, byLead.get(String(l.id)) || [])) });
}

async function adminUpdate(request: Request, env: Env, id: string) {
  const d = await db(env);
  const body = await readJson(request);
  const lead = await d.prepare("SELECT data FROM leads WHERE id = ?").bind(id).first<{ data: string }>();
  if (!lead) throw new HttpError(404, "not_found");
  const status = STATUSES.includes(body.status) ? body.status : null;
  const notes = typeof body.notes === "string" ? body.notes.slice(0, 4000) : null;
  const data = body.data ? JSON.stringify({ ...JSON.parse(lead.data || "{}"), ...cleanData(body.data) }) : null;
  const name = typeof body.name === "string" ? clip(body.name, 60) : null;
  const phone = body.phone !== undefined ? normalizePhone(body.phone) : null;
  const published = typeof body.published === "boolean" ? (body.published ? 1 : 0) : null;
  const approved = typeof body.approved === "boolean" ? (body.approved ? 1 : 0) : null;
  await d.prepare(
    `UPDATE leads SET status = COALESCE(?, status), notes = COALESCE(?, notes), data = COALESCE(?, data),
     name = COALESCE(?, name), phone = COALESCE(?, phone), published = COALESCE(?, published), approved = COALESCE(?, approved),
     updated_at = ? WHERE id = ?`
  ).bind(status, notes, data, name, phone, published, approved, Date.now(), id).run();
  return json({ ok: true });
}

async function adminDelete(env: Env, id: string) {
  const d = await db(env);
  await d.batch([d.prepare("DELETE FROM photos WHERE lead_id = ?").bind(id), d.prepare("DELETE FROM leads WHERE id = ?").bind(id)]);
  return json({ ok: true });
}

async function adminDeletePhoto(env: Env, id: string) {
  const d = await db(env);
  await d.prepare("DELETE FROM photos WHERE id = ?").bind(id).run();
  return json({ ok: true });
}

// ---------- מידע ציבורי: רק פרטים יבשים על הרכב, אף פעם לא שם, טלפון, מספר רכב, מסמכים או הערות ----------

const PUBLIC_CAR_FIELDS = ["make", "model", "year", "trim", "color", "engine", "gearbox", "km", "hands", "ownership", "testUntil",
  "service", "accidents", "inspection", "price", "priceMode", "region", "extras", "issues", "importType", "engineCc", "firstRoad",
  "prevOwnership", "chassis", "airbags", "lastServiceKm", "timingBelt", "tiresState", "batteryHealth", "warranty", "smoking", "recalls"];
const PUBLIC_BUYER_FIELDS = ["models", "openToSuggestions", "carType", "budgetMin", "budgetMax", "minYear", "maxKm", "maxHands", "engine",
  "gearbox", "exLeasing", "mustHave", "region", "timing", "requests", "special"];

/** מוחק מטקסט חופשי כל מה שנראה כמו טלפון, מייל או קישור, כדי שלא ידלוף מידע ליצירת קשר */
function scrub(v: unknown): unknown {
  if (typeof v === "string") {
    return v
      .replace(/(\+?972|0)[\s\-.]?\d([\s\-.]?\d){7,8}/g, "•••")
      .replace(/\d{3}[\s\-.]?\d{3}[\s\-.]?\d{3,4}/g, "•••")
      .replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, "•••")
      .replace(/(https?:\/\/|www\.)\S+/gi, "•••");
  }
  if (Array.isArray(v)) return v.map(scrub);
  return v;
}

function pick(data: Record<string, unknown>, fields: string[]) {
  const out: Record<string, unknown> = {};
  for (const f of fields) if (data[f] !== undefined && data[f] !== "") out[f] = scrub(data[f]);
  return out;
}

function publicCar(lead: Record<string, unknown>, photos: Record<string, unknown>[]) {
  return {
    ref: lead.ref,
    data: pick(JSON.parse(String(lead.data || "{}")), PUBLIC_CAR_FIELDS),
    photos: photos.filter((p) => !String(p.slot).startsWith("doc_")).map((p) => ({ id: p.id, slot: p.slot })),
    updated_at: lead.updated_at,
  };
}

function publicBuyer(lead: Record<string, unknown>) {
  return { ref: lead.ref, data: pick(JSON.parse(String(lead.data || "{}")), PUBLIC_BUYER_FIELDS), created_at: lead.created_at };
}

/** כל התמונות של כמה פניות בשאילתה אחת (בלי הקבצים עצמם) */
async function photosFor(d: D1Database, ids: string[]) {
  const map = new Map<string, Record<string, unknown>[]>();
  for (let i = 0; i < ids.length; i += 90) {
    const chunk = ids.slice(i, i + 90);
    if (!chunk.length) continue;
    const rows = (await d.prepare(`SELECT id, lead_id, slot FROM photos WHERE lead_id IN (${chunk.map(() => "?").join(",")}) ORDER BY created_at`).bind(...chunk).all()).results;
    for (const r of rows) {
      const k = String(r.lead_id);
      if (!map.has(k)) map.set(k, []);
      map.get(k)!.push(r);
    }
  }
  return map;
}

async function catalog(env: Env) {
  const d = await db(env);
  // שתי שאילתות בלבד: הרכבים, ואז כל התמונות שלהם יחד (בלי בקשה נפרדת לכל רכב), ורק העמודות שצריך
  const leads = (await d.prepare("SELECT id, ref, data, updated_at FROM leads WHERE kind = 'seller' AND published = 1 AND approved = 1 AND status != 'closed' ORDER BY updated_at DESC LIMIT 500").all()).results;
  const photos = await photosFor(d, leads.map((l) => String(l.id)));
  const out = leads.map((l) => publicCar(l, photos.get(String(l.id)) || []));
  return new Response(JSON.stringify({ cars: out }), { headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-cache" } });
}

async function catalogPhoto(env: Env, photoId: string) {
  const d = await db(env);
  const p = await d.prepare(
    `SELECT p.mime, p.bytes, p.slot FROM photos p JOIN leads l ON l.id = p.lead_id
     WHERE p.id = ? AND l.kind = 'seller' AND (l.published = 1 OR l.for_buyer IS NOT NULL) AND l.approved = 1 AND l.status != 'closed' AND p.slot NOT LIKE 'doc_%'`
  ).bind(photoId).first<Record<string, unknown>>();
  if (!p) throw new HttpError(404, "not_found");
  const bytes = p.bytes as ArrayBuffer | number[];
  const body = bytes instanceof ArrayBuffer ? bytes : new Uint8Array(bytes as number[]);
  return new Response(body, { headers: { "content-type": String(p.mime), "cache-control": "public, max-age=3600", "x-content-type-options": "nosniff" } });
}

/** רכבים שמתאימים למחפש: מהקטלוג, ורכבים שעובדים העלו עבורו ואושרו */
async function myMatches(env: Env, url: URL) {
  const d = await db(env);
  const id = url.searchParams.get("id") || "";
  const buyer = await leadByToken(d, id, url.searchParams.get("t") || "");
  if (buyer.kind !== "buyer") return json({ cars: [] });
  const bdata = JSON.parse(String(buyer.data || "{}"));
  const sellers = (await d.prepare(
    `SELECT id, ref, data, updated_at, for_buyer FROM leads WHERE kind = 'seller' AND approved = 1 AND status != 'closed' AND (published = 1 OR for_buyer = ?) ORDER BY updated_at DESC LIMIT 500`
  ).bind(id).all()).results;
  const fit = sellers.filter((s) => s.for_buyer === id || matchSellerToBuyer(JSON.parse(String(s.data || "{}")), bdata));
  const photos = await photosFor(d, fit.map((s) => String(s.id)));
  const out = fit.map((s) => ({ ...publicCar(s, photos.get(String(s.id)) || []), forYou: s.for_buyer === id }));
  return json({ cars: out });
}

// ---------- עובדים (סוכנים) ----------

async function agentLogin(request: Request, env: Env) {
  if (!env.ADMIN_PASSWORD) throw new HttpError(503, "admin_not_configured");
  const d = await db(env);
  const ipHash = await ipHashOf(request, env);
  const now = Date.now();
  const fails = await d.prepare("SELECT COUNT(*) AS n FROM login_fails WHERE ip_hash = ? AND at > ?").bind(ipHash, now - LOGIN_WINDOW_MS).first<{ n: number }>();
  if ((fails?.n ?? 0) >= MAX_LOGIN_FAILS) throw new HttpError(429, "locked");
  const body = await readJson(request, 2000);
  const code = String(body.code || "").trim().toUpperCase();
  const found = code ? await d.prepare("SELECT id, name, active FROM agents WHERE code_hash = ?").bind(await sha256("agent:" + code)).first<{ id: string; name: string; active: number }>() : null;
  if (found && !found.active) throw new HttpError(403, "pending_approval");
  const agent = found;
  if (!agent) {
    await d.prepare("INSERT INTO login_fails (ip_hash, at) VALUES (?, ?)").bind(ipHash, now).run();
    await new Promise((r) => setTimeout(r, 800));
    throw new HttpError(401, "unauthorized");
  }
  const exp = now + 30 * 86_400_000;
  const token = `${agent.id}.${exp}.${await hmac("agent-session:" + env.ADMIN_PASSWORD, `${agent.id}.${exp}`)}`;
  return json({ ok: true, token, name: agent.name });
}

async function requireAgent(request: Request, env: Env) {
  if (!env.ADMIN_PASSWORD) throw new HttpError(503, "admin_not_configured");
  const given = (request.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  const [id, expStr, sig] = given.split(".");
  const ok = !!sig && Number(expStr) > Date.now() && safeEqual(sig, await hmac("agent-session:" + env.ADMIN_PASSWORD, `${id}.${expStr}`));
  if (!ok) throw new HttpError(401, "unauthorized");
  const d = await db(env);
  const agent = await d.prepare("SELECT id, name FROM agents WHERE id = ? AND active = 1").bind(id).first<{ id: string; name: string }>();
  if (!agent) throw new HttpError(401, "unauthorized"); // קוד שבוטל מנתק מיד
  return agent;
}

async function agentRequests(env: Env) {
  const d = await db(env);
  const buyers = (await d.prepare("SELECT ref, data, created_at FROM leads WHERE kind = 'buyer' AND status != 'closed' ORDER BY created_at DESC LIMIT 300").all()).results;
  return json({ requests: buyers.map(publicBuyer) });
}

async function agentSubmitCar(request: Request, env: Env, agent: { id: string }) {
  const d = await db(env);
  const body = await readJson(request);
  const buyer = await d.prepare("SELECT * FROM leads WHERE ref = ? AND kind = 'buyer' AND status != 'closed'").bind(clip(body.forRef, 12)).first<Record<string, unknown>>();
  if (!buyer) throw new HttpError(404, "request_not_found");
  if (body.consent !== true) throw new HttpError(400, "consent_required");
  const ownerPhone = normalizePhone(body.ownerPhone);
  if (!ownerPhone) throw new HttpError(400, "bad_phone");
  const ownerName = clip(body.ownerName, 60) || "בעל הרכב";
  const data = cleanData(body.data);
  for (const k of ["make", "model", "year", "km", "hands", "price"]) if (!data[k]) throw new HttpError(400, "missing_" + k);
  const reasons = matchSellerToBuyer(data, JSON.parse(String(buyer.data || "{}")));
  if (!reasons) return json({ ok: false, error: "no_match" }, 422);
  const now = Date.now();
  const id = crypto.randomUUID();
  const ref = makeRef("seller");
  const token = randomHex(20);
  await d.prepare(
    `INSERT INTO leads (id, ref, kind, lang, status, name, phone, data, notes, terms_version, terms_at, token_hash, ip_hash, created_at, updated_at,
       published, approved, source, agent_id, for_buyer)
     VALUES (?, ?, 'seller', 'he', 'new', ?, ?, ?, '', ?, ?, ?, '', ?, ?, 0, 0, 'agent', ?, ?)`
  ).bind(id, ref, ownerName, ownerPhone, JSON.stringify(data), TERMS_VERSION, now, await sha256(token), now, now, agent.id, String(buyer.id)).run();
  return json({ ok: true, id, ref, token, reasons });
}

async function agentMine(env: Env, agent: { id: string }) {
  const d = await db(env);
  const rows = (await d.prepare(
    `SELECT l.ref, l.status, l.approved, l.data, l.created_at, b.ref AS buyer_ref FROM leads l LEFT JOIN leads b ON b.id = l.for_buyer
     WHERE l.agent_id = ? ORDER BY l.created_at DESC LIMIT 200`
  ).bind(agent.id).all()).results;
  return json({ cars: rows.map((r) => {
    const x = JSON.parse(String(r.data || "{}"));
    return { ref: r.ref, buyerRef: r.buyer_ref, approved: r.approved, status: r.status, car: [x.make, x.model, x.year].filter(Boolean).join(" "), created_at: r.created_at };
  }) });
}

function newAgentCode() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const a = new Uint8Array(12);
  crypto.getRandomValues(a);
  return [...a].map((b) => alphabet[b % alphabet.length]).join("");
}

/** הרשמת עובד: נוצר קוד אישי, אבל הוא לא פעיל עד שבעל העסק מאשר בעמוד הניהול */
async function agentRegister(request: Request, env: Env) {
  const d = await db(env);
  const body = await readJson(request, 2000);
  if (body.website) return json({ ok: true, code: "XXXXXXXXXXXX" });
  const name = clip(body.name, 60);
  const phone = normalizePhone(body.phone);
  if (!name) throw new HttpError(400, "name_required");
  if (!phone) throw new HttpError(400, "bad_phone");
  const pending = await d.prepare("SELECT COUNT(*) AS n FROM agents WHERE active = 0").first<{ n: number }>();
  if ((pending?.n ?? 0) >= 30) throw new HttpError(429, "too_many");
  const exists = await d.prepare("SELECT id FROM agents WHERE phone = ?").bind(phone).first();
  if (exists) throw new HttpError(409, "already_registered");
  const code = newAgentCode();
  await d.prepare("INSERT INTO agents (id, name, phone, code_hash, active, created_at) VALUES (?, ?, ?, ?, 0, ?)")
    .bind(crypto.randomUUID(), name, phone, await sha256("agent:" + code), Date.now()).run();
  return json({ ok: true, code });
}

async function adminAgents(request: Request, env: Env, id: string | undefined) {
  const d = await db(env);
  if (request.method === "GET") {
    const rows = (await d.prepare("SELECT id, name, phone, active, created_at FROM agents ORDER BY created_at DESC").all()).results;
    return json({ agents: rows });
  }
  if (request.method === "POST") {
    const body = await readJson(request, 2000);
    const name = clip(body.name, 60);
    if (!name) throw new HttpError(400, "name_required");
    const code = newAgentCode();
    const agentId = crypto.randomUUID();
    await d.prepare("INSERT INTO agents (id, name, phone, code_hash, active, created_at) VALUES (?, ?, ?, ?, 1, ?)")
      .bind(agentId, name, normalizePhone(body.phone) || "", await sha256("agent:" + code), Date.now()).run();
    return json({ ok: true, id: agentId, code }); // הקוד מוצג פעם אחת בלבד
  }
  if (request.method === "PATCH" && id) {
    const body = await readJson(request, 2000);
    await d.prepare("UPDATE agents SET active = ? WHERE id = ?").bind(body.active ? 1 : 0, id).run();
    return json({ ok: true });
  }
  throw new HttpError(405, "method");
}

export const onRequest = async ({ request, env }: Ctx): Promise<Response> => {
  const url = new URL(request.url);
  const parts = url.pathname.replace(/^\/api\/?/, "").replace(/\/$/, "").split("/");
  const m = request.method;
  try {
    if (m === "POST" || m === "PATCH" || m === "DELETE") {
      // הגנה בסיסית: בקשות שמשנות מידע מתקבלות רק מהאתר עצמו
      const origin = request.headers.get("origin");
      if (origin && new URL(origin).host !== url.host) throw new HttpError(403, "bad_origin");
    }
    const [a, b, c] = parts;
    if (a === "health") return json({ ok: true, storage: !!env.DB, admin: !!env.ADMIN_PASSWORD });
    if (a === "leads" && !b && m === "POST") return await createLead(request, env);
    if (a === "leads" && b && c === "photos" && m === "POST") return await addPhoto(request, env, b, url);
    if (a === "photos" && b && m === "GET") return await getPhoto(request, env, b, url);
    if (a === "photos" && b && m === "DELETE") {
      if (request.headers.get("authorization")) { await requireAdmin(request, env); return await adminDeletePhoto(env, b); }
      return await deletePhotoByOwner(env, b, url);
    }
    if (a === "my" && b === "matches") return await myMatches(env, url);
    if (a === "my") return await myLead(request, env, url);
    if (a === "catalog" && !b && m === "GET") return await catalog(env);
    if (a === "catalog" && b === "photo" && c && m === "GET") return await catalogPhoto(env, c);
    if (a === "agent" && b === "login" && m === "POST") return await agentLogin(request, env);
    if (a === "agent" && b === "register" && m === "POST") return await agentRegister(request, env);
    if (a === "agent") {
      const agent = await requireAgent(request, env);
      if (b === "requests" && m === "GET") return await agentRequests(env);
      if (b === "cars" && m === "POST") return await agentSubmitCar(request, env, agent);
      if (b === "mine" && m === "GET") return await agentMine(env, agent);
      if (b === "me") return json({ ok: true, name: agent.name });
    }
    if (a === "admin" && b === "login" && m === "POST") return await adminLogin(request, env);
    if (a === "admin") {
      await requireAdmin(request, env);
      if (b === "leads" && !c && m === "GET") return await adminList(env);
      if (b === "leads" && c && m === "PATCH") return await adminUpdate(request, env, c);
      if (b === "leads" && c && m === "DELETE") return await adminDelete(env, c);
      if (b === "ping") return json({ ok: true });
      if (b === "agents") return await adminAgents(request, env, c);
    }
    throw new HttpError(404, "not_found");
  } catch (e) {
    if (e instanceof HttpError) return json({ ok: false, error: e.message }, e.status);
    return json({ ok: false, error: "server_error" }, 500);
  }
};
