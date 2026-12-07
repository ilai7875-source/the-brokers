"use client";

import { useEffect, useState } from "react";
import { btnClass } from "./ui";
import { prepareUpload, runPool, uploadPhoto } from "@/lib/api";
import { formatNumber, type Lang } from "@/lib/whatsapp";
import { buyerLabels, display, photoLabels, sellerLabels } from "@/lib/leadLabels";
import { CarCard, type PublicCar } from "./cars/CarCard";

type Lead = {
  id: string; ref: string; kind: "seller" | "buyer"; status: string; name: string;
  data: Record<string, unknown>; photos: { id: string; slot: string }[]; created_at: number;
};

const T = {
  he: {
    loading: "טוענים את הפנייה…",
    bad: "הקישור לא תקין או שהפנייה נמחקה.",
    title: (ref: string) => `הפנייה שלך: ${ref}`,
    status: "סטטוס",
    statuses: { new: "התקבלה", active: "פעילה", handling: "בטיפול", closed: "נסגרה" } as Record<string, string>,
    details: "הפרטים שמסרת",
    photos: "תמונות",
    addPhotos: "הוספת תמונות",
    addHint: "אפשר לבחור כמה תמונות יחד. הן יוקטנו אוטומטית לפני ההעלאה.",
    addDocs: "הוספת מסמכים (טסט, טיפולים, בדיקה)",
    docsHint: "צילום או PDF עד 1.8MB. אפשר לכסות את מספר תעודת הזהות לפני הצילום.",
    pdf: "PDF: פתיחה",
    missing: (s: string) => `עדיין חסרות: ${s}`,
    uploading: (i: number, n: number) => `מעלים… ${i} מתוך ${n}`,
    uploaded: (n: number) => `${n} תמונות עלו בהצלחה.`,
    failed: "חלק מהתמונות לא עלו. נסו שוב.",
    del: "מחיקת הפנייה",
    delConfirm: "למחוק את הפנייה וכל התמונות לצמיתות? אי אפשר לשחזר.",
    yes: "כן, למחוק",
    cancel: "ביטול",
    deleted: "הפנייה נמחקה. תודה.",
    keep: "שמרו את הקישור הזה. מי שמחזיק בו יכול לראות את הפנייה ולמחוק אותה.",
  },
  en: {
    loading: "Loading your request…",
    bad: "This link is invalid or the request was deleted.",
    title: (ref: string) => `Your request: ${ref}`,
    status: "Status",
    statuses: { new: "Received", active: "Active", handling: "In progress", closed: "Closed" } as Record<string, string>,
    details: "The details you provided",
    photos: "Photos",
    addPhotos: "Add photos",
    addHint: "You can select several photos at once. They are resized automatically before uploading.",
    addDocs: "Add documents (test, service, inspection)",
    docsHint: "Photo or PDF up to 1.8MB. You can cover your ID number before taking the photo.",
    pdf: "PDF: open",
    missing: (s: string) => `Still missing: ${s}`,
    uploading: (i: number, n: number) => `Uploading… ${i} of ${n}`,
    uploaded: (n: number) => `${n} photos uploaded.`,
    failed: "Some photos failed to upload. Please try again.",
    del: "Delete this request",
    delConfirm: "Permanently delete this request and all its photos? This cannot be undone.",
    yes: "Yes, delete",
    cancel: "Cancel",
    deleted: "Your request was deleted. Thank you.",
    keep: "Keep this link. Anyone who has it can view and delete the request.",
  },
};

function Skeleton({ label }: { label: string }) {
  return (
    <div role="status" aria-label={label} className="grid gap-6">
      <div className="h-28 animate-pulse rounded-sm bg-line/60" />
      <div className="h-64 animate-pulse rounded-sm bg-line/60" />
      <span className="sr-only">{label}</span>
    </div>
  );
}

const REQUIRED_SLOTS = ["front", "back", "right", "left", "interior", "dash"];

export function MyRequest({ lang = "he" }: { lang?: Lang }) {
  const t = T[lang];
  const [cred, setCred] = useState<{ id: string; t: string } | null>(null);
  const [lead, setLead] = useState<Lead | null>(null);
  const [state, setState] = useState<"loading" | "bad" | "ok" | "deleted">("loading");
  const [msg, setMsg] = useState("");
  const [confirm, setConfirm] = useState(false);
  const [matches, setMatches] = useState<PublicCar[] | null>(null);
  const [thumbs, setThumbs] = useState<Record<string, { url: string; pdf: boolean }>>({});

  async function load(c: { id: string; t: string }) {
    const res = await fetch(`/api/my?id=${encodeURIComponent(c.id)}&t=${encodeURIComponent(c.t)}`);
    if (!res.ok) { setState("bad"); return; }
    const l = await res.json();
    setLead(l);
    setState("ok");
    if (l.kind === "buyer") {
      fetch(`/api/my/matches?id=${encodeURIComponent(c.id)}&t=${encodeURIComponent(c.t)}`)
        .then((r) => (r.ok ? r.json() : { cars: [] }))
        .then((b) => setMatches(b.cars))
        .catch(() => setMatches([]));
    }
  }

  useEffect(() => {
    const p = new URLSearchParams(location.hash.slice(1));
    const id = p.get("id") || "";
    const tok = p.get("t") || "";
    if (!id || !tok) { setState("bad"); return; }
    const c = { id, t: tok };
    setCred(c);
    void load(c);
  }, []);

  useEffect(() => {
    if (!lead || !cred) return;
    const urls: string[] = [];
    let alive = true;
    (async () => {
      const next: Record<string, { url: string; pdf: boolean }> = {};
      await runPool(lead.photos, 4, async (p) => {
        try {
          const r = await fetch(`/api/photos/${p.id}?t=${encodeURIComponent(cred.t)}`);
          if (!r.ok) return;
          const b = await r.blob();
          const u = URL.createObjectURL(b);
          urls.push(u);
          next[p.id] = { url: u, pdf: b.type === "application/pdf" };
        } catch { /* */ }
      });
      if (alive) setThumbs(next);
    })();
    return () => { alive = false; urls.forEach((u) => URL.revokeObjectURL(u)); };
  }, [lead, cred]);

  async function add(files: FileList | null, docSlot?: string) {
    if (!files || !cred || !lead) return;
    const list = Array.from(files).slice(0, 14);
    const have = new Set(lead.photos.map((p) => p.slot));
    const freeSlots = REQUIRED_SLOTS.filter((s) => !have.has(s));
    let ok = 0;
    let done = 0;
    setMsg(t.uploading(0, list.length));
    await runPool(list, 3, async (f, i) => {
      try {
        await uploadPhoto(cred.id, cred.t, docSlot || freeSlots[i] || "other", await prepareUpload(f));
        ok++;
      } catch { /* */ }
      setMsg(t.uploading(++done, list.length));
    });
    setMsg(ok === list.length ? t.uploaded(ok) : t.failed);
    await load(cred);
  }

  async function del() {
    if (!cred) return;
    const res = await fetch(`/api/my?id=${encodeURIComponent(cred.id)}&t=${encodeURIComponent(cred.t)}`, { method: "DELETE" });
    if (res.ok) { setState("deleted"); setLead(null); }
  }

  if (state === "loading") return <Skeleton label={t.loading} />;
  if (state === "bad") return <p role="alert" className="rounded-sm border border-line bg-white p-6">{t.bad}</p>;
  if (state === "deleted") return <p role="status" className="rounded-sm border border-line bg-white p-6">{t.deleted}</p>;
  if (!lead) return null;

  const labels = lead.kind === "seller" ? sellerLabels : buyerLabels;
  const have = new Set(lead.photos.map((p) => p.slot));
  const missing = lead.kind === "seller" ? REQUIRED_SLOTS.filter((s) => !have.has(s)).map((s) => photoLabels[s]) : [];

  return (
    <div className="grid gap-8">
      <div className="rounded-sm border border-line bg-white p-6">
        <h2 className="text-2xl font-semibold"><span dir="ltr" className="tabular">{t.title(lead.ref)}</span></h2>
        <p className="mt-2">{t.status}: <strong>{t.statuses[lead.status] || lead.status}</strong></p>
        <p className="mt-2 text-sm text-muted">{t.keep}</p>
      </div>

      <section className="rounded-sm border border-line bg-white p-6">
        <h2 className="text-xl font-semibold">{t.details}</h2>
        <dl className="mt-4 grid gap-x-6 gap-y-2 text-[0.95rem] sm:grid-cols-2">
          {labels.filter(([k]) => k !== "missingPhotos").map(([k, label]) => {
            const v = display(lead.data[k]);
            return v ? <div key={k} className="flex gap-2"><dt className="shrink-0 text-muted">{label}:</dt><dd>{["price", "km", "budgetMin", "budgetMax"].includes(k) ? formatNumber(v) : v}</dd></div> : null;
          })}
        </dl>
      </section>

      {lead.kind === "seller" && (
        <section className="rounded-sm border border-line bg-white p-6">
          <h2 className="text-xl font-semibold">{t.photos} ({lead.photos.length})</h2>
          {missing.length > 0 && <p className="mt-2 font-medium text-error">{t.missing(missing.join(", "))}</p>}
          {lead.photos.length > 0 && (
            <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {lead.photos.map((p) => (
                <figure key={p.id} className="overflow-hidden rounded-sm border border-line bg-paper">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {!thumbs[p.id] ? <div className="aspect-[4/3]" /> : thumbs[p.id].pdf ? (
                    <a href={thumbs[p.id].url} target="_blank" rel="noopener" className="flex aspect-[4/3] items-center justify-center text-sm font-medium underline">{t.pdf}</a>
                  ) : <img src={thumbs[p.id].url} alt={photoLabels[p.slot] || p.slot} className="aspect-[4/3] w-full object-cover" />}
                  <figcaption className="p-2 text-xs text-muted">{photoLabels[p.slot] || p.slot}</figcaption>
                </figure>
              ))}
            </div>
          )}
          <label className={btnClass("primary", "mt-5 cursor-pointer")}>
            {t.addPhotos}
            <input type="file" accept="image/*" multiple className="sr-only" onChange={(e) => { void add(e.target.files); e.target.value = ""; }} />
          </label>
          <p className="field-hint">{t.addHint}</p>
          <label className={btnClass("outline", "mt-4 cursor-pointer")}>
            {t.addDocs}
            <input type="file" accept="image/*,application/pdf" multiple className="sr-only" onChange={(e) => { void add(e.target.files, "doc_other"); e.target.value = ""; }} />
          </label>
          <p className="field-hint">{t.docsHint}</p>
          <p role="status" aria-live="polite" className="mt-2 text-sm">{msg}</p>
        </section>
      )}

      {lead.kind === "buyer" && (
        <section aria-labelledby="matches-h">
          <h2 id="matches-h" className="text-xl font-semibold">{lang === "he" ? "רכבים שמתאימים לך" : "Cars that match you"}</h2>
          {matches === null ? <p role="status" className="mt-3">{t.loading}</p> : matches.length === 0 ? (
            <p className="mt-3 rounded-sm border border-line bg-white p-5">{lang === "he" ? "עדיין אין רכב שמתאים בדיוק. אנחנו מחפשים ברשת, וכל רכב מתאים יופיע כאן." : "No exact match yet. We're searching our network, and every matching car will appear here."}</p>
          ) : (
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {matches.map((c) => <CarCard key={c.ref} car={c} photoUrl={(pid) => `/api/catalog/photo/${pid}`} />)}
            </div>
          )}
        </section>
      )}

      <section>
        {!confirm ? (
          <button type="button" className="min-h-[44px] text-error underline underline-offset-4" onClick={() => setConfirm(true)}>{t.del}</button>
        ) : (
          <div className="rounded-sm border border-error bg-white p-5" role="alertdialog" aria-label={t.del}>
            <p>{t.delConfirm}</p>
            <div className="mt-4 flex gap-3">
              <button type="button" className={btnClass("primary", "!bg-error")} onClick={del}>{t.yes}</button>
              <button type="button" className={btnClass("outline")} onClick={() => setConfirm(false)}>{t.cancel}</button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
