"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { btnClass, WhatsAppIcon } from "../ui";
import { site } from "@/site.config";
import { formatNumber, TERMS_VERSION, toNumber, waLink } from "@/lib/whatsapp";
import { matchSellerToBuyer } from "@/lib/match";
import { buyerLabels, display, photoLabels, sellerLabels, statusLabels } from "@/lib/leadLabels";

type Photo = { id: string; slot: string; size: number };
type Lead = {
  id: string; ref: string; kind: "seller" | "buyer"; lang: string; status: string;
  name: string; phone: string; data: Record<string, unknown>; notes: string;
  terms_version: string; terms_at: number; created_at: number; updated_at: number; photos: Photo[];
  published?: number; approved?: number; source?: string; agent_id?: string | null; for_buyer?: string | null;
};
type Agent = { id: string; name: string; phone: string; active: number; created_at: number };

const KEY = "tb-admin";

/** הודעה מוכנה לשליחת התקנון לאישור ב-WhatsApp */
export function termsRequest(name = "") {
  return `שלום${name ? " " + name : ""}, לפני שנתקדם, זה התקנון ומדיניות הפרטיות של The_brokers (גרסה ${TERMS_VERSION}):\n${site.url}/terms/\n\nאם הכול מאושר, אפשר להשיב כאן "מאשר/ת", או ללחוץ בסוף העמוד על "אישור התקנון ב-WhatsApp".`;
}

function fmtDate(ms: number) {
  return new Date(ms).toLocaleString("he-IL", { day: "2-digit", month: "2-digit", year: "2-digit", hour: "2-digit", minute: "2-digit" });
}

function intl(phone: string) {
  const d = phone.replace(/\D/g, "");
  return d.startsWith("0") ? "972" + d.slice(1) : d;
}

function title(l: Lead) {
  const d = l.data;
  if (l.kind === "seller") return [d.make, d.model, d.year].filter(Boolean).join(" ") || "רכב";
  const models = display(d.models) || (d.openToSuggestions ? "פתוח להצעות" : "");
  return models || "מחפש רכב";
}

function summary(l: Lead) {
  const d = l.data;
  if (l.kind === "seller") {
    return [d.km ? `${formatNumber(d.km)} ק"מ` : "", d.hands ? `יד ${d.hands}` : "", d.price ? `${formatNumber(d.price)} ₪` : "", display(d.region)].filter(Boolean).join(" · ");
  }
  const max = toNumber(d.budgetMax);
  return [max ? `עד ${formatNumber(String(max))} ₪` : "", d.minYear ? `משנת ${d.minYear}` : "", display(d.region), display(d.timing)].filter(Boolean).join(" · ");
}

async function api(pw: string, path: string, init: RequestInit = {}) {
  const res = await fetch(`/api/${path}`, { ...init, headers: { ...(init.headers || {}), authorization: `Bearer ${pw}` } });
  if (res.status === 401) throw new Error("unauthorized");
  if (!res.ok) {
    const b = await res.json().catch(() => ({}));
    throw new Error(b.error || `http_${res.status}`);
  }
  return res;
}

function PhotoImg({ pw, photo }: { pw: string; photo: Photo }) {
  const [url, setUrl] = useState("");
  const [pdf, setPdf] = useState(false);
  useEffect(() => {
    let u = "";
    let alive = true;
    api(pw, `photos/${photo.id}`).then((r) => r.blob()).then((b) => {
      if (!alive) return;
      u = URL.createObjectURL(b);
      setPdf(b.type === "application/pdf");
      setUrl(u);
    }).catch(() => {});
    return () => { alive = false; if (u) URL.revokeObjectURL(u); };
  }, [pw, photo.id]);
  const label = photoLabels[photo.slot] || photo.slot;
  return (
    <figure className="overflow-hidden rounded-sm border border-line bg-paper">
      {!url ? <div className="aspect-[4/3] w-full animate-pulse" /> : pdf ? (
        <a href={url} target="_blank" rel="noopener" download={`${photo.slot}.pdf`} className="flex aspect-[4/3] w-full items-center justify-center text-sm font-medium underline">PDF: פתיחה</a>
      ) : (
        <a href={url} target="_blank" rel="noopener" download={`${photo.slot}.jpg`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={url} alt={label} className="aspect-[4/3] w-full object-cover" />
        </a>
      )}
      <figcaption className="p-2 text-xs text-muted">{label}</figcaption>
    </figure>
  );
}

function LeadCard({ lead, pw, matches, agentName, forBuyerRef, onChanged, onDeleted }: { lead: Lead; pw: string; matches: Lead[]; agentName?: string; forBuyerRef?: string; onChanged: (l: Lead) => void; onDeleted: (id: string) => void }) {
  const [linkCopied, setLinkCopied] = useState(false);
  const [open, setOpen] = useState(false);
  const [notes, setNotes] = useState(lead.notes || "");
  const [saving, setSaving] = useState("");
  const [confirmDel, setConfirmDel] = useState(false);
  const labels = lead.kind === "seller" ? sellerLabels : buyerLabels;
  const missing = Array.isArray(lead.data.missingPhotos) ? (lead.data.missingPhotos as string[]) : [];

  async function patch(body: Record<string, unknown>) {
    const norm: Record<string, unknown> = { ...body };
    if (typeof body.published === "boolean") norm.published = body.published ? 1 : 0;
    if (typeof body.approved === "boolean") norm.approved = body.approved ? 1 : 0;
    const before = lead;
    onChanged({ ...lead, ...norm, updated_at: Date.now() } as Lead); // עדכון מיידי במסך
    setSaving("שומר…");
    try {
      await api(pw, `admin/leads/${lead.id}`, { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
      setSaving("נשמר");
      setTimeout(() => setSaving(""), 1500);
    } catch {
      onChanged(before);
      setSaving("השמירה נכשלה");
    }
  }

  async function del() {
    try {
      await api(pw, `admin/leads/${lead.id}`, { method: "DELETE" });
      onDeleted(lead.id);
    } catch {
      setSaving("המחיקה נכשלה");
    }
  }

  return (
    <li className={`rounded-sm border bg-white ${lead.status === "closed" ? "border-line opacity-70" : lead.status === "new" ? "border-gold" : "border-line"}`}>
      <div className="flex flex-wrap items-start gap-x-4 gap-y-2 p-4">
        <div className="min-w-0 flex-1">
          <p className="text-xs text-muted"><span className="tabular" dir="ltr">{lead.ref}</span> · {fmtDate(lead.created_at)}</p>
          <h3 className="mt-1 text-lg font-semibold">{title(lead)}</h3>
          <p className="text-sm text-muted">{summary(lead)}</p>
          <p className="mt-1 text-sm">{lead.name} · <a className="underline" href={`tel:${lead.phone}`} dir="ltr">{lead.phone}</a></p>
          {lead.kind === "seller" && (
            <p className="mt-1 text-xs">
              {lead.photos.length} תמונות
              {missing.length > 0 && <span className="ms-2 font-medium text-error">חסרות: {missing.join(", ")}</span>}
            </p>
          )}
          {matches.length > 0 && <p className="mt-1 text-xs font-medium text-gold-dark">{matches.length} התאמות אפשריות</p>}
          {lead.source === "agent" && (
            <p className="mt-1 text-xs">
              הועלה על ידי העובד <strong>{agentName || "?"}</strong>{forBuyerRef ? <> לבקשה <span dir="ltr" className="tabular">{forBuyerRef}</span></> : null}
              {!lead.approved && <span className="ms-2 font-semibold text-error">מחכה לאישור שלך</span>}
            </p>
          )}
          {lead.kind === "seller" && (
            <div className="mt-2 flex flex-wrap gap-4 text-sm">
              {lead.source === "agent" && (
                <label className="flex items-center gap-2"><input type="checkbox" className="h-5 w-5" checked={!!lead.approved} onChange={(e) => patch({ approved: e.target.checked })} />אישור: הקונה רואה את הרכב</label>
              )}
              <label className="flex items-center gap-2"><input type="checkbox" className="h-5 w-5" checked={!!lead.published} onChange={(e) => patch({ published: e.target.checked })} />פרסום בקטלוג הרכבים באתר</label>
            </div>
          )}
          {lead.kind === "buyer" && (
            <button type="button" className="mt-2 text-sm underline underline-offset-4" onClick={async () => {
              try { await navigator.clipboard.writeText(`${location.origin}/agent/#req=${lead.ref}`); setLinkCopied(true); setTimeout(() => setLinkCopied(false), 2500); } catch { /* */ }
            }}>{linkCopied ? "הקישור הועתק" : "העתקת קישור לעובדים (בלי פרטי המחפש)"}</button>
          )}
        </div>
        <div className="flex items-center gap-2">
          <label className="sr-only" htmlFor={`st-${lead.id}`}>סטטוס</label>
          <select id={`st-${lead.id}`} value={lead.status} onChange={(e) => patch({ status: e.target.value })} className="field-input !w-auto !py-2">
            {Object.entries(statusLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
          <button type="button" className={btnClass("outline", "!min-h-[42px] !px-4")} aria-expanded={open} onClick={() => setOpen((o) => !o)}>
            {open ? "סגירה" : "פרטים"}
          </button>
        </div>
      </div>

      {open && (
        <div className="grid gap-5 border-t border-line p-4">
          <dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
            {labels.map(([k, label]) => {
              const v = display(lead.data[k]);
              return v ? (
                <div key={k} className="flex gap-2"><dt className="shrink-0 text-muted">{label}:</dt><dd>{k === "price" || k.startsWith("budget") || k === "km" ? formatNumber(v) : v}</dd></div>
              ) : null;
            })}
            <div className="flex gap-2"><dt className="shrink-0 text-muted">תקנון:</dt><dd>גרסה {lead.terms_version}, {fmtDate(lead.terms_at)}</dd></div>
          </dl>

          {lead.photos.length > 0 && (
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {lead.photos.map((p) => <PhotoImg key={p.id} pw={pw} photo={p} />)}
            </div>
          )}

          {matches.length > 0 && (
            <div>
              <p className="font-medium">{lead.kind === "seller" ? "מחפשים שמתאימים לרכב:" : "רכבים שמתאימים למחפש:"}</p>
              <ul className="mt-1 list-disc ps-5 text-sm">
                {matches.map((m) => <li key={m.id}><span dir="ltr" className="tabular">{m.ref}</span> — {title(m)} ({summary(m)}) · {m.name}</li>)}
              </ul>
            </div>
          )}

          <div>
            <label className="field-label" htmlFor={`n-${lead.id}`}>הערות שלך</label>
            <textarea id={`n-${lead.id}`} rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} className="field-input" />
            <button type="button" className={btnClass("outline", "mt-2 !min-h-[42px]")} onClick={() => patch({ notes })}>שמירת הערות</button>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <a href={waLink(intl(lead.phone))} target="_blank" rel="noopener noreferrer" className={btnClass("primary", "!min-h-[42px]")}><WhatsAppIcon />WhatsApp</a>
            <a href={waLink(intl(lead.phone), termsRequest(lead.name))} target="_blank" rel="noopener noreferrer" className={btnClass("outline", "!min-h-[42px]")}>שליחת תקנון לאישור</a>
            {!confirmDel ? (
              <button type="button" className="min-h-[42px] px-3 text-error underline underline-offset-4" onClick={() => setConfirmDel(true)}>מחיקה</button>
            ) : (
              <span className="flex items-center gap-2 text-sm">
                למחוק לצמיתות, כולל תמונות?
                <button type="button" className={btnClass("primary", "!min-h-[38px] !bg-error !px-3")} onClick={del}>כן, למחוק</button>
                <button type="button" className="underline" onClick={() => setConfirmDel(false)}>ביטול</button>
              </span>
            )}
          </div>
        </div>
      )}
      <p className="sr-only" aria-live="polite">{saving}</p>
      {saving && <p className="px-4 pb-3 text-xs text-muted">{saving}</p>}
    </li>
  );
}

function AgentsPanel({ pw, agents, reload }: { pw: string; agents: Agent[]; reload: () => void }) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  async function setActive(id: string, active: boolean) {
    await api(pw, `admin/agents/${id}`, { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ active }) });
    reload();
  }
  async function create(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    const r = await api(pw, "admin/agents", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ name, phone }) });
    const b = await r.json();
    setCode(b.code);
    setName("");
    setPhone("");
    reload();
  }
  const pending = agents.filter((a) => !a.active);
  return (
    <div className="grid gap-6">
      <p className="text-sm text-muted">עובדים נרשמים בעמוד <a className="underline" href="/agent/">/agent/</a> ומקבלים קוד אישי. הקוד עובד רק אחרי שתאשר. ביטול חוסם את העובד מיד. קונים לא רואים שום פרט על העובד.</p>
      {pending.length > 0 && (
        <section>
          <h3 className="font-semibold">מחכים לאישור ({pending.length})</h3>
          <ul className="mt-2 grid gap-2">
            {pending.map((a) => (
              <li key={a.id} className="flex flex-wrap items-center gap-3 rounded-sm border border-gold bg-white p-3">
                <span className="flex-1">{a.name} · <span dir="ltr">{a.phone}</span> · {fmtDate(a.created_at)}</span>
                <button type="button" className={btnClass("primary", "!min-h-[40px]")} onClick={() => setActive(a.id, true)}>אישור</button>
              </li>
            ))}
          </ul>
        </section>
      )}
      <section>
        <h3 className="font-semibold">עובדים פעילים ({agents.filter((a) => a.active).length})</h3>
        <ul className="mt-2 grid gap-2">
          {agents.filter((a) => a.active).map((a) => (
            <li key={a.id} className="flex flex-wrap items-center gap-3 rounded-sm border border-line bg-white p-3">
              <span className="flex-1">{a.name} · <span dir="ltr">{a.phone}</span></span>
              <button type="button" className="underline underline-offset-4 text-error" onClick={() => setActive(a.id, false)}>ביטול גישה</button>
            </li>
          ))}
        </ul>
      </section>
      <form onSubmit={create} className="grid gap-3 rounded-sm border border-line bg-white p-4 sm:grid-cols-3 sm:items-end">
        <label className="grid gap-1 text-sm"><span className="font-medium">הוספת עובד: שם</span><input className="field-input" value={name} onChange={(e) => setName(e.target.value)} /></label>
        <label className="grid gap-1 text-sm"><span className="font-medium">טלפון</span><input className="field-input" dir="ltr" value={phone} onChange={(e) => setPhone(e.target.value)} /></label>
        <button type="submit" className={btnClass("outline", "!min-h-[44px]")}>יצירת קוד</button>
        {code && <p className="sm:col-span-3" role="status">הקוד של העובד (מוצג פעם אחת): <strong dir="ltr" className="tabular select-all">{code}</strong></p>}
      </form>
    </div>
  );
}

function toCsv(leads: Lead[], kind: "seller" | "buyer") {
  const labels = kind === "seller" ? sellerLabels : buyerLabels;
  const head = ["מספר פנייה", "תאריך", "סטטוס", "שם", "טלפון", ...labels.map(([, l]) => l), "תמונות", "הערות"];
  const rows = leads.filter((l) => l.kind === kind).map((l) => [
    l.ref, fmtDate(l.created_at), statusLabels[l.status] || l.status, l.name, l.phone,
    ...labels.map(([k]) => display(l.data[k])), String(l.photos.length), l.notes || "",
  ]);
  const esc = (s: string) => `"${String(s).replace(/"/g, '""')}"`;
  return "﻿" + [head, ...rows].map((r) => r.map(esc).join(",")).join("\r\n");
}

export function AdminApp() {
  const [pw, setPw] = useState("");
  const [input, setInput] = useState("");
  const [leads, setLeads] = useState<Lead[] | null>(null);
  const [err, setErr] = useState("");
  const [tab, setTab] = useState<"seller" | "buyer" | "agents">("seller");
  const [agents, setAgents] = useState<Agent[]>([]);
  const [status, setStatus] = useState("open");
  const [q, setQ] = useState("");
  const [copied, setCopied] = useState(false);

  const load = useCallback(async (p: string) => {
    setErr("");
    try {
      const r = await api(p, "admin/leads");
      const body = await r.json();
      setLeads(body.leads);
      try { setAgents((await (await api(p, "admin/agents")).json()).agents); } catch { /* */ }
      setPw(p);
      try { sessionStorage.setItem(KEY, p); } catch { /* */ }
    } catch (e) {
      const m = (e as Error).message;
      setErr(m === "unauthorized" ? "פג תוקף הכניסה. היכנסו שוב." : m === "admin_not_configured" ? "עוד לא הוגדרה סיסמה לעמוד הניהול ב-Cloudflare." : m === "storage_not_configured" ? "מסד הנתונים עוד לא מחובר ב-Cloudflare." : "לא הצלחנו לטעון. נסו שוב.");
      setPw("");
      try { sessionStorage.removeItem(KEY); } catch { /* */ }
    }
  }, []);

  useEffect(() => {
    try {
      const p = sessionStorage.getItem(KEY);
      if (p) void load(p);
    } catch { /* */ }
  }, [load]);

  /** כניסה: הסיסמה נשלחת פעם אחת, ובדפדפן נשמר רק אסימון זמני ל-8 שעות */
  async function login(password: string) {
    setErr("");
    const res = await fetch("/api/admin/login", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ password }) });
    const b = await res.json().catch(() => ({}));
    if (!res.ok) {
      setErr(b.error === "locked" ? "יותר מדי ניסיונות כושלים. נסו שוב בעוד 15 דקות." : b.error === "unauthorized" ? "סיסמה שגויה." : b.error === "admin_not_configured" ? "עוד לא הוגדרה סיסמה לעמוד הניהול ב-Cloudflare." : b.error === "storage_not_configured" ? "מסד הנתונים עוד לא מחובר ב-Cloudflare." : "הכניסה נכשלה. נסו שוב.");
      return;
    }
    setInput("");
    await load(b.token);
  }

  // יציאה אוטומטית אחרי 30 דקות בלי פעילות
  useEffect(() => {
    if (!pw) return;
    let timer = setTimeout(logout, 30 * 60_000);
    const reset = () => { clearTimeout(timer); timer = setTimeout(logout, 30 * 60_000); };
    const events = ["pointerdown", "keydown", "scroll"];
    events.forEach((e) => window.addEventListener(e, reset, { passive: true }));
    return () => { clearTimeout(timer); events.forEach((e) => window.removeEventListener(e, reset)); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pw]);

  function logout() {
    try { sessionStorage.removeItem(KEY); } catch { /* */ }
    setPw("");
    setLeads(null);
  }

  const matchesFor = useMemo(() => {
    const map = new Map<string, Lead[]>();
    if (!leads) return map;
    const active = leads.filter((l) => l.status !== "closed");
    const sellers = active.filter((l) => l.kind === "seller");
    const buyers = active.filter((l) => l.kind === "buyer");
    for (const s of sellers) for (const b of buyers) {
      if (s.for_buyer === b.id || (s.approved !== 0 && matchSellerToBuyer(s.data, b.data))) {
        map.set(s.id, [...(map.get(s.id) || []), b]);
        map.set(b.id, [...(map.get(b.id) || []), s]);
      }
    }
    return map;
  }, [leads]);

  if (!pw || !leads) {
    return (
      <form className="mx-auto max-w-md rounded-sm border border-line bg-white p-6" onSubmit={(e) => { e.preventDefault(); void login(input); }}>
        <h2 className="text-xl font-semibold">כניסה לניהול</h2>
        <label htmlFor="admin-pw" className="field-label mt-5">סיסמה</label>
        <input id="admin-pw" type="password" autoComplete="current-password" value={input} onChange={(e) => setInput(e.target.value)} className="field-input" dir="ltr" />
        {err && <p className="field-error" role="alert">{err}</p>}
        <button type="submit" className={btnClass("primary", "mt-5 w-full")}>כניסה</button>
      </form>
    );
  }

  const agentName = (id?: string | null) => agents.find((a) => a.id === id)?.name;
  const refOf = (id?: string | null) => leads.find((l) => l.id === id)?.ref;
  const awaiting = leads.filter((l) => l.source === "agent" && !l.approved).length;
  const list = leads
    .filter((l) => l.kind === tab)
    .filter((l) => status === "all" || (status === "open" ? l.status !== "closed" : l.status === status))
    .filter((l) => !q.trim() || JSON.stringify([l.ref, l.name, l.phone, l.data, l.notes]).toLowerCase().includes(q.trim().toLowerCase()));
  const count = (k: "seller" | "buyer") => leads.filter((l) => l.kind === k && l.status !== "closed").length;

  function download() {
    if (!window.confirm("הקובץ יכיל שמות וטלפונים של לקוחות. לשמור אותו רק במחשב מאובטח. להמשיך?")) return;
    if (tab === "agents") return;
    const blob = new Blob([toCsv(leads!, tab)], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `the-brokers-${tab === "seller" ? "sellers" : "buyers"}-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-center gap-3">
        <div role="tablist" aria-label="סוג פנייה" className="flex gap-2">
          {(["seller", "buyer"] as const).map((k) => (
            <button key={k} role="tab" aria-selected={tab === k} type="button" onClick={() => setTab(k)} className={btnClass(tab === k ? "primary" : "outline", "!min-h-[44px]")}>
              {k === "seller" ? "רכבים למכירה" : "מחפשי רכב"} ({count(k)})
            </button>
          ))}
          <button role="tab" aria-selected={tab === "agents"} type="button" onClick={() => setTab("agents")} className={btnClass(tab === "agents" ? "primary" : "outline", "!min-h-[44px]")}>
            עובדים{agents.some((a) => !a.active) ? ` (${agents.filter((a) => !a.active).length} חדשים)` : ""}
          </button>
        </div>
        <label className="sr-only" htmlFor="flt">סינון לפי סטטוס</label>
        <select id="flt" value={status} onChange={(e) => setStatus(e.target.value)} className="field-input !w-auto !py-2">
          <option value="open">פתוחים</option>
          <option value="all">הכול</option>
          {Object.entries(statusLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <label className="sr-only" htmlFor="q">חיפוש</label>
        <input id="q" type="search" placeholder="חיפוש: שם, טלפון, דגם…" value={q} onChange={(e) => setQ(e.target.value)} className="field-input !w-auto flex-1 !py-2" />
        <button type="button" onClick={() => load(pw)} className={btnClass("outline", "!min-h-[44px]")}>רענון</button>
        <button type="button" onClick={download} className={btnClass("outline", "!min-h-[44px]")}>ייצוא לאקסל</button>
        <button type="button" onClick={async () => { try { await navigator.clipboard.writeText(termsRequest()); setCopied(true); setTimeout(() => setCopied(false), 2500); } catch { /* */ } }} className={btnClass("outline", "!min-h-[44px]")}>{copied ? "ההודעה הועתקה" : "העתקת הודעת תקנון"}</button>
        <button type="button" onClick={logout} className="min-h-[44px] px-2 underline underline-offset-4">יציאה</button>
      </div>

      {awaiting > 0 && tab !== "agents" && <p className="rounded-sm border border-gold bg-white p-3 text-sm font-medium" role="status">{awaiting} רכבים מעובדים מחכים לאישור שלך (בלשונית רכבים למכירה).</p>}
      {tab === "agents" ? (
        <AgentsPanel pw={pw} agents={agents} reload={() => load(pw)} />
      ) : list.length === 0 ? (
        <p className="rounded-sm border border-line bg-white p-6 text-muted">אין פניות להצגה.</p>
      ) : (
        <ul className="grid gap-3">
          {list.map((l) => (
            <LeadCard
              key={l.id}
              lead={l}
              pw={pw}
              matches={matchesFor.get(l.id) || []}
              agentName={agentName(l.agent_id)}
              forBuyerRef={refOf(l.for_buyer)}
              onChanged={(n) => setLeads((all) => all!.map((x) => (x.id === n.id ? n : x)))}
              onDeleted={(id) => setLeads((all) => all!.filter((x) => x.id !== id))}
            />
          ))}
        </ul>
      )}
    </div>
  );
}
