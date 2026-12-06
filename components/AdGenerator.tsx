"use client";

import { useId, useMemo, useState } from "react";
import { btnClass, WhatsAppIcon } from "./ui";
import { site } from "@/site.config";
import { clean, formatNumber, waLink } from "@/lib/whatsapp";
import { makes, regions, years } from "./forms/data";

type Ad = Record<
  "make" | "model" | "year" | "trim" | "km" | "hands" | "test" | "engine" | "gearbox" | "price" | "region" | "extras" | "condition" | "phone",
  string
>;

const empty: Ad = { make: "", model: "", year: "", trim: "", km: "", hands: "", test: "", engine: "", gearbox: "", price: "", region: "", extras: "", condition: "", phone: "" };

/** בונה טקסט מודעה. לא ממציא נתונים: מה שלא הוזן מסומן "לא צוין" או מושמט, לפי הבחירה. */
export function buildAd(a: Ad, opts: { showMissing: boolean; contact: "self" | "brokers" }): string {
  const miss = "לא צוין";
  const v = (s: string, max = 80) => clean(s, max);
  const row = (label: string, value: string) => (value ? `${label}: ${value}` : opts.showMissing ? `${label}: ${miss}` : "");
  const title = ["למכירה:", v(a.make, 40), v(a.model, 60), v(a.year, 4)].filter(Boolean).join(" ");
  const lines = [
    title === "למכירה:" ? "למכירה: רכב" : title,
    "",
    row("גימור", v(a.trim)),
    row("קילומטראז'", v(a.km) ? `${formatNumber(a.km)} ק"מ` : ""),
    row("יד", v(a.hands, 10)),
    row("טסט עד", v(a.test, 20)),
    row("מנוע", v(a.engine, 30)),
    row("תיבה", v(a.gearbox, 30)),
    row("אזור", v(a.region, 40)),
    row("תוספות", v(a.extras, 300)),
    row("מצב ותחזוקה", v(a.condition, 400)),
    "",
    row("מחיר מבוקש", v(a.price) ? `${formatNumber(a.price)} ₪` : ""),
    "",
    "הפרטים נמסרו על ידי המוכר. מומלץ לבצע בדיקה מקצועית לפני רכישה.",
  ];
  if (opts.contact === "self") {
    lines.push(v(a.phone, 20) ? `לפרטים: ${v(a.phone, 20)}` : "לפרטים: (הוסיפו טלפון)");
  } else {
    lines.push(`לפרטים ב-WhatsApp: wa.me/${site.whatsapp}`);
  }
  return lines.filter((l, i, arr) => !(l === "" && arr[i - 1] === "")).join("\n").trim();
}

function Field({ label, value, onValue, ...rest }: { label: string; value: string; onValue: (v: string) => void } & Omit<React.InputHTMLAttributes<HTMLInputElement>, "onChange" | "value">) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="field-label">{label}</label>
      <input id={id} className="field-input" value={value} onChange={(e) => onValue(e.target.value)} autoComplete="off" {...rest} />
    </div>
  );
}

export function AdGenerator() {
  const [a, setA] = useState<Ad>(empty);
  const [showMissing, setShowMissing] = useState(true);
  const [contact, setContact] = useState<"self" | "brokers">("self");
  const [status, setStatus] = useState("");
  const set = (k: keyof Ad) => (v: string) => setA((p) => ({ ...p, [k]: v }));
  const text = useMemo(() => buildAd(a, { showMissing, contact }), [a, showMissing, contact]);
  const yid = useId();
  const rid = useId();

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setStatus("המודעה הועתקה");
    } catch {
      setStatus("לא הצלחנו להעתיק. אפשר לסמן את הטקסט ולהעתיק ידנית.");
    }
  }
  async function share() {
    try {
      if (navigator.share) await navigator.share({ text });
      else await copy();
    } catch {
      /* המשתמש ביטל */
    }
  }

  return (
    <div className="grid gap-10 lg:grid-cols-2">
      <form className="grid gap-6 rounded-sm border border-line bg-white p-5 md:p-8" aria-label="פרטי הרכב למודעה" onSubmit={(e) => e.preventDefault()}>
        <datalist id="ad-makes">{makes.map((m) => <option key={m} value={m} />)}</datalist>
        <div className="grid gap-6 sm:grid-cols-2">
          <Field label="יצרן" value={a.make} onValue={set("make")} list="ad-makes" />
          <Field label="דגם" value={a.model} onValue={set("model")} />
          <div>
            <label htmlFor={yid} className="field-label">שנתון</label>
            <select id={yid} className="field-input" value={a.year} onChange={(e) => set("year")(e.target.value)}>
              <option value="">בחרו שנה</option>
              {years().map((y) => <option key={y.value} value={y.value}>{y.label}</option>)}
            </select>
          </div>
          <Field label="רמת גימור" value={a.trim} onValue={set("trim")} />
          <Field label="קילומטראז'" value={a.km} onValue={set("km")} inputMode="numeric" />
          <Field label="יד" value={a.hands} onValue={set("hands")} />
          <Field label="טסט עד" value={a.test} onValue={set("test")} placeholder="03/2027" />
          <Field label="מנוע" value={a.engine} onValue={set("engine")} placeholder="למשל: 1.6 בנזין" />
          <Field label="תיבת הילוכים" value={a.gearbox} onValue={set("gearbox")} />
          <Field label="מחיר מבוקש (₪)" value={a.price} onValue={set("price")} inputMode="numeric" />
          <div>
            <label htmlFor={rid} className="field-label">אזור</label>
            <select id={rid} className="field-input" value={a.region} onChange={(e) => set("region")(e.target.value)}>
              <option value="">בחרו אזור</option>
              {regions("he").map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
            </select>
          </div>
        </div>
        <Field label="תוספות ואבזור" value={a.extras} onValue={set("extras")} />
        <Field label="מצב ותחזוקה" value={a.condition} onValue={set("condition")} placeholder="למשל: טיפולים במוסך מורשה, ללא תאונות לפי המוכר" />

        <fieldset>
          <legend className="field-label">פרטי קשר במודעה</legend>
          <div className="grid gap-2">
            <label className="flex items-center gap-3">
              <input type="radio" name="contact" checked={contact === "self"} onChange={() => setContact("self")} className="h-5 w-5 accent-ink" />
              הטלפון שלי (אני מפרסם בעצמי)
            </label>
            <label className="flex items-center gap-3">
              <input type="radio" name="contact" checked={contact === "brokers"} onChange={() => setContact("brokers")} className="h-5 w-5 accent-ink" />
              דרך The_brokers
            </label>
          </div>
        </fieldset>
        {contact === "self" && <Field label="טלפון לפרסום" value={a.phone} onValue={set("phone")} inputMode="tel" />}
        <label className="flex items-center gap-3">
          <input type="checkbox" checked={showMissing} onChange={(e) => setShowMissing(e.target.checked)} className="h-5 w-5 accent-ink" />
          להציג פרטים שלא מולאו כ"לא צוין"
        </label>
      </form>

      <section aria-labelledby="ad-preview-title" className="lg:sticky lg:top-24 lg:self-start">
        <h2 id="ad-preview-title" className="mb-4 text-xl font-semibold">המודעה שלכם</h2>
        <pre dir="rtl" className="min-h-[320px] rounded-sm border border-line bg-white p-5 font-sans text-[0.98rem] leading-relaxed whitespace-pre-wrap">{text}</pre>
        <div className="mt-5 flex flex-wrap gap-3">
          <button type="button" onClick={copy} className={btnClass("primary")}>העתקה</button>
          <button type="button" onClick={share} className={btnClass("outline")}>שיתוף</button>
          <a
            href={waLink(site.whatsapp, `שלום, הכנתי מודעה באתר ואשמח שתעזרו לי להפיץ אותה:\n\n${text}\n\n[מהאתר — מחולל מודעה]`)}
            target="_blank"
            rel="noopener noreferrer"
            className={btnClass("outline")}
          >
            <WhatsAppIcon />
            שליחה אלינו להפצה
            <span className="sr-only"> (נפתח ב-WhatsApp)</span>
          </a>
        </div>
        <p className="mt-3 text-sm text-muted" role="status" aria-live="polite">{status}</p>
        <p className="mt-2 text-sm text-muted">כל מה שמוקלד כאן נשאר בדפדפן שלכם. שום דבר לא נשמר אצלנו.</p>
      </section>
    </div>
  );
}
