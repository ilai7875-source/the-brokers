"use client";

import { useCallback, useEffect, useState } from "react";
import { btnClass } from "../ui";
import { formatNumber, isIsraeliPhone, toNumber } from "@/lib/whatsapp";
import { display } from "@/lib/leadLabels";
import { prepareUpload, runPool, uploadPhoto } from "@/lib/api";

type Req = { ref: string; data: Record<string, unknown>; created_at: number };
type Mine = { ref: string; buyerRef: string; approved: number; status: string; car: string; created_at: number };

const KEY = "tb-agent";

async function call(token: string, path: string, init: RequestInit = {}) {
  const res = await fetch(`/api/agent/${path}`, { ...init, headers: { ...(init.headers || {}), authorization: `Bearer ${token}`, "content-type": "application/json" } });
  const b = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(b.error || `http_${res.status}`), { status: res.status });
  return b;
}

function reqSummary(d: Record<string, unknown>) {
  const max = toNumber(d.budgetMax);
  return [
    display(d.models) || (d.openToSuggestions ? "פתוח להצעות" : ""),
    max ? `עד ${formatNumber(String(max))} ₪` : "",
    d.minYear ? `משנת ${display(d.minYear)}` : "",
    d.maxKm && display(d.maxKm) !== "לא משנה" ? `עד ${display(d.maxKm)} ק"מ` : "",
    d.maxHands && display(d.maxHands) !== "לא משנה" ? `עד יד ${display(d.maxHands)}` : "",
    display(d.region),
  ].filter(Boolean).join(" · ");
}

const CAR_FIELDS: { key: string; label: string; required?: boolean; numeric?: boolean; options?: string[] }[] = [
  { key: "make", label: "יצרן", required: true },
  { key: "model", label: "דגם", required: true },
  { key: "year", label: "שנתון", required: true, numeric: true },
  { key: "trim", label: "רמת גימור" },
  { key: "color", label: "צבע" },
  { key: "km", label: "קילומטראז'", required: true, numeric: true },
  { key: "hands", label: "יד", required: true, options: ["1", "2", "3", "4", "5+"] },
  { key: "price", label: "מחיר מבוקש (₪)", required: true, numeric: true },
  { key: "engine", label: "מנוע", options: ["בנזין", "היברידי", "פלאג-אין", "חשמלי", "דיזל"] },
  { key: "gearbox", label: "תיבה", options: ["אוטומט", "ידני"] },
  { key: "ownership", label: "בעלות נוכחית", options: ["פרטי", "ליסינג", "השכרה", "חברה", "אחר"] },
  { key: "testUntil", label: "טסט עד" },
  { key: "service", label: "טיפולים", options: ["במוסך מורשה / מסודרים", "במוסך פרטי", "חלקיים", "לא ידוע"] },
  { key: "accidents", label: "תאונות וצבע", options: ["אין", "תיקוני צבע קלים", "תאונה קלה", "תאונה משמעותית", "לא ידוע"] },
  { key: "inspection", label: "מאפשר בדיקה במכון", options: ["כן, בכל מכון", "כן, בתיאום מראש", "לא"] },
  { key: "region", label: "אזור" },
  { key: "extras", label: "תוספות והערות על הרכב" },
];

function SubmitCar({ token, req, onDone }: { token: string; req: Req; onDone: () => void }) {
  const [data, setData] = useState<Record<string, string>>({});
  const [ownerName, setOwnerName] = useState("");
  const [ownerPhone, setOwnerPhone] = useState("");
  const [consent, setConsent] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const missing = CAR_FIELDS.filter((f) => f.required && !data[f.key]?.trim()).map((f) => f.label);
    if (missing.length) return setMsg(`חסר: ${missing.join(", ")}`);
    if (!isIsraeliPhone(ownerPhone)) return setMsg("טלפון של בעל הרכב לא תקין.");
    if (!consent) return setMsg("צריך לאשר שבעל הרכב הסכים להעברת הפרטים.");
    setBusy(true);
    setMsg("בודקים התאמה…");
    try {
      const res = await call(token, "cars", { method: "POST", body: JSON.stringify({ forRef: req.ref, data, ownerName, ownerPhone, consent }) });
      let done = 0;
      await runPool(files, 3, async (f, i) => {
        try { await uploadPhoto(res.id, res.token, i === 0 ? "front" : "other", await prepareUpload(f)); } catch { /* */ }
        setMsg(`מעלים תמונות… ${++done} מתוך ${files.length}`);
      });
      setMsg(`הרכב נשלח (מספר ${res.ref}) ומחכה לאישור. תודה!`);
      setTimeout(onDone, 2500);
    } catch (err) {
      const m = (err as Error).message;
      setMsg(m === "no_match" ? "הרכב לא מתאים לדרישות של המחפש (תקציב, שנתון, קילומטראז', יד או בקשות מיוחדות). לא נשלח." : m === "request_not_found" ? "הבקשה כבר נסגרה." : "השליחה נכשלה. נסו שוב.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="grid gap-4 border-t border-line pt-4" aria-label={`הצעת רכב לבקשה ${req.ref}`}>
      <div className="grid gap-4 sm:grid-cols-2">
        {CAR_FIELDS.map((f) => (
          <label key={f.key} className="grid gap-1 text-sm">
            <span className="font-medium">{f.label}{f.required ? "" : <span className="ms-1 font-normal text-muted">(רשות)</span>}</span>
            {f.options ? (
              <select className="field-input" value={data[f.key] || ""} onChange={(e) => setData({ ...data, [f.key]: e.target.value })} required={f.required}>
                <option value="">בחרו</option>
                {f.options.map((o) => <option key={o}>{o}</option>)}
              </select>
            ) : (
              <input className="field-input" inputMode={f.numeric ? "numeric" : undefined} value={data[f.key] || ""} onChange={(e) => setData({ ...data, [f.key]: e.target.value })} required={f.required} />
            )}
          </label>
        ))}
      </div>
      <label className="grid gap-1 text-sm">
        <span className="font-medium">תמונות (רשות, עד 12)</span>
        <input type="file" accept="image/*" multiple onChange={(e) => setFiles(Array.from(e.target.files || []).slice(0, 12))} />
      </label>
      <fieldset className="grid gap-4 rounded-sm bg-paper p-4 sm:grid-cols-2">
        <legend className="px-1 text-sm font-semibold">פרטי בעל הרכב: מגיעים רק לבעל העסק</legend>
        <label className="grid gap-1 text-sm"><span className="font-medium">שם (רשות)</span><input className="field-input" value={ownerName} onChange={(e) => setOwnerName(e.target.value)} /></label>
        <label className="grid gap-1 text-sm"><span className="font-medium">טלפון</span><input className="field-input" type="tel" dir="ltr" value={ownerPhone} onChange={(e) => setOwnerPhone(e.target.value)} required /></label>
      </fieldset>
      <label className="flex items-start gap-3 text-sm">
        <input type="checkbox" className="mt-1 h-5 w-5" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
        <span>בעל הרכב הסכים שאעביר את פרטי הרכב ואת פרטי הקשר שלו ל-The_brokers.</span>
      </label>
      <button type="submit" disabled={busy} className={btnClass("primary", busy ? "opacity-60" : "")}>שליחת הרכב לבדיקה</button>
      <p role="status" aria-live="polite" className="text-sm font-medium">{msg}</p>
    </form>
  );
}

export function AgentApp() {
  const [token, setToken] = useState("");
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [err, setErr] = useState("");
  const [mode, setMode] = useState<"login" | "register">("login");
  const [reg, setReg] = useState({ name: "", phone: "", website: "" });
  const [newCode, setNewCode] = useState("");
  const [reqs, setReqs] = useState<Req[]>([]);
  const [mine, setMine] = useState<Mine[]>([]);
  const [openRef, setOpenRef] = useState("");
  const [q, setQ] = useState("");

  const load = useCallback(async (t: string) => {
    try {
      const [me, r, m] = await Promise.all([call(t, "me"), call(t, "requests"), call(t, "mine")]);
      setName(me.name);
      setReqs(r.requests);
      setMine(m.cars);
      setToken(t);
      try { localStorage.setItem(KEY, t); } catch { /* */ }
    } catch {
      setToken("");
      try { localStorage.removeItem(KEY); } catch { /* */ }
    }
  }, []);

  useEffect(() => {
    const p = new URLSearchParams(location.hash.slice(1));
    if (p.get("req")) { setOpenRef(p.get("req")!); setQ(p.get("req")!); }
    try {
      const t = localStorage.getItem(KEY);
      if (t) void load(t);
    } catch { /* */ }
  }, [load]);

  async function login(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    const res = await fetch("/api/agent/login", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ code }) });
    const b = await res.json().catch(() => ({}));
    if (!res.ok) {
      setErr(b.error === "pending_approval" ? "הקוד עוד לא אושר. בעל העסק יאשר אותו בקרוב." : b.error === "locked" ? "יותר מדי ניסיונות. נסו שוב בעוד 15 דקות." : "קוד שגוי.");
      return;
    }
    setCode("");
    await load(b.token);
  }

  async function register(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    if (!reg.name.trim()) return setErr("צריך שם.");
    if (!isIsraeliPhone(reg.phone)) return setErr("טלפון לא תקין.");
    const res = await fetch("/api/agent/register", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(reg) });
    const b = await res.json().catch(() => ({}));
    if (!res.ok) return setErr(b.error === "already_registered" ? "המספר הזה כבר רשום. פנו לבעל העסק." : "ההרשמה נכשלה. נסו שוב.");
    setNewCode(b.code);
  }

  if (!token) {
    return (
      <div className="mx-auto grid max-w-md gap-4">
        <div role="tablist" aria-label="כניסה או הרשמה" className="flex gap-2">
          <button role="tab" aria-selected={mode === "login"} type="button" onClick={() => { setMode("login"); setErr(""); }} className={btnClass(mode === "login" ? "primary" : "outline", "flex-1")}>כניסה</button>
          <button role="tab" aria-selected={mode === "register"} type="button" onClick={() => { setMode("register"); setErr(""); }} className={btnClass(mode === "register" ? "primary" : "outline", "flex-1")}>הרשמה</button>
        </div>
        {mode === "login" ? (
          <form onSubmit={login} className="rounded-sm border border-line bg-white p-6">
            <label htmlFor="agent-code" className="field-label">הקוד האישי שלך</label>
            <input id="agent-code" className="field-input tabular" dir="ltr" autoComplete="one-time-code" value={code} onChange={(e) => setCode(e.target.value)} />
            {err && <p className="field-error" role="alert">{err}</p>}
            <button type="submit" className={btnClass("primary", "mt-5 w-full")}>כניסה</button>
          </form>
        ) : newCode ? (
          <div className="rounded-sm border border-gold bg-white p-6" role="status">
            <p className="font-semibold">נרשמת. זה הקוד האישי שלך:</p>
            <p dir="ltr" className="tabular mt-3 select-all rounded-sm bg-paper p-3 text-center text-2xl tracking-widest">{newCode}</p>
            <p className="mt-3 text-sm">שמרו אותו. הוא יוצג רק עכשיו. הקוד יתחיל לעבוד אחרי שבעל העסק יאשר אתכם.</p>
          </div>
        ) : (
          <form onSubmit={register} className="grid gap-4 rounded-sm border border-line bg-white p-6">
            <label className="grid gap-1"><span className="field-label !mb-0">שם מלא</span><input className="field-input" autoComplete="name" value={reg.name} onChange={(e) => setReg({ ...reg, name: e.target.value })} /></label>
            <label className="grid gap-1"><span className="field-label !mb-0">טלפון</span><input className="field-input" type="tel" dir="ltr" autoComplete="tel" value={reg.phone} onChange={(e) => setReg({ ...reg, phone: e.target.value })} /></label>
            <div className="hidden" aria-hidden="true"><input tabIndex={-1} value={reg.website} onChange={(e) => setReg({ ...reg, website: e.target.value })} /></div>
            <p className="text-sm text-muted">הפרטים שלך מגיעים רק לבעל העסק. קונים ומוכרים לא רואים אותם.</p>
            {err && <p className="field-error" role="alert">{err}</p>}
            <button type="submit" className={btnClass("primary")}>הרשמה</button>
          </form>
        )}
      </div>
    );
  }

  const list = reqs.filter((r) => !q.trim() || (r.ref + " " + reqSummary(r.data)).toLowerCase().includes(q.trim().toLowerCase()));

  return (
    <div className="grid gap-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p>שלום {name}. כאן הבקשות הפתוחות. פרטי המחפשים נשארים אצל בעל העסק.</p>
        <button type="button" className="underline underline-offset-4" onClick={() => { try { localStorage.removeItem(KEY); } catch { /* */ } setToken(""); }}>יציאה</button>
      </div>
      <label className="grid gap-1 text-sm">
        <span className="font-medium">חיפוש בקשה</span>
        <input type="search" className="field-input" value={q} onChange={(e) => setQ(e.target.value)} placeholder="מספר בקשה או דגם" />
      </label>
      <ul className="grid gap-3">
        {list.map((r) => (
          <li key={r.ref} className="rounded-sm border border-line bg-white p-4">
            <p className="text-xs text-muted"><span dir="ltr" className="tabular">{r.ref}</span></p>
            <p className="mt-1 font-semibold">{reqSummary(r.data)}</p>
            {Array.isArray(r.data.requests) && r.data.requests.length > 0 && <p className="mt-1 text-sm">בקשות: {display(r.data.requests)}</p>}
            {r.data.mustHave && display(r.data.mustHave) ? <p className="mt-1 text-sm">חובה ברכב: {display(r.data.mustHave)}</p> : null}
            {r.data.special ? <p className="mt-1 text-sm">פרטים נוספים: {display(r.data.special)}</p> : null}
            <button type="button" className={btnClass(openRef === r.ref ? "outline" : "primary", "mt-3")} aria-expanded={openRef === r.ref} onClick={() => setOpenRef(openRef === r.ref ? "" : r.ref)}>
              {openRef === r.ref ? "סגירה" : "יש לי רכב מתאים"}
            </button>
            {openRef === r.ref && <SubmitCar token={token} req={r} onDone={() => { setOpenRef(""); void load(token); }} />}
          </li>
        ))}
        {list.length === 0 && <li className="rounded-sm border border-line bg-white p-4 text-muted">אין בקשות פתוחות כרגע.</li>}
      </ul>
      {mine.length > 0 && (
        <section>
          <h2 className="text-xl font-semibold">הרכבים ששלחת</h2>
          <ul className="mt-3 grid gap-2 text-sm">
            {mine.map((m) => (
              <li key={m.ref} className="rounded-sm border border-line bg-white p-3">
                <span dir="ltr" className="tabular">{m.ref}</span> · {m.car} · לבקשה <span dir="ltr" className="tabular">{m.buyerRef}</span> · {m.approved ? (m.status === "closed" ? "נסגר" : "אושר") : "מחכה לאישור"}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
