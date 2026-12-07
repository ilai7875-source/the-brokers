"use client";

import { useEffect, useMemo, useState } from "react";
import { CarCard, carTitle, type PublicCar } from "./CarCard";
import { LinkButton } from "../ui";
import { toNumber } from "@/lib/whatsapp";
import { display } from "@/lib/leadLabels";

export function CarCatalog() {
  const [cars, setCars] = useState<PublicCar[] | null>(null);
  const [err, setErr] = useState(false);
  const [q, setQ] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [minYear, setMinYear] = useState("");
  const [region, setRegion] = useState("");

  useEffect(() => {
    fetch("/api/catalog")
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((b) => setCars(b.cars))
      .catch(() => setErr(true));
  }, []);

  const regions = useMemo(() => [...new Set((cars || []).map((c) => display(c.data.region)).filter(Boolean))], [cars]);
  const list = (cars || []).filter((c) => {
    const d = c.data;
    if (q.trim() && !carTitle(d).toLowerCase().includes(q.trim().toLowerCase())) return false;
    const p = toNumber(d.price);
    if (maxPrice && p !== null && p > Number(maxPrice)) return false;
    const y = toNumber(d.year);
    if (minYear && y !== null && y < Number(minYear)) return false;
    if (region && display(d.region) !== region) return false;
    return true;
  });

  if (err) return <p role="alert" className="rounded-sm border border-line bg-white p-6">לא הצלחנו לטעון את הרכבים כרגע. נסו שוב בעוד רגע.</p>;
  if (!cars) return <p role="status">טוענים רכבים…</p>;

  return (
    <div className="grid gap-6">
      <form role="search" aria-label="סינון רכבים" className="grid gap-3 rounded-sm border border-line bg-white p-4 sm:grid-cols-2 lg:grid-cols-4" onSubmit={(e) => e.preventDefault()}>
        <label className="grid gap-1 text-sm">
          <span className="font-medium">יצרן או דגם</span>
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} className="field-input" placeholder="למשל: מאזדה" />
        </label>
        <label className="grid gap-1 text-sm">
          <span className="font-medium">מחיר עד (₪)</span>
          <input inputMode="numeric" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value.replace(/\D/g, ""))} className="field-input" />
        </label>
        <label className="grid gap-1 text-sm">
          <span className="font-medium">משנת</span>
          <input inputMode="numeric" maxLength={4} value={minYear} onChange={(e) => setMinYear(e.target.value.replace(/\D/g, ""))} className="field-input" />
        </label>
        <label className="grid gap-1 text-sm">
          <span className="font-medium">אזור</span>
          <select value={region} onChange={(e) => setRegion(e.target.value)} className="field-input">
            <option value="">הכול</option>
            {regions.map((r) => <option key={r} value={r}>{r}</option>)}
          </select>
        </label>
      </form>
      <p role="status" aria-live="polite" className="text-sm text-muted">{list.length} רכבים</p>
      {list.length === 0 ? (
        <div className="rounded-sm border border-line bg-white p-6">
          <p>לא מצאתם? מלאו שאלון קצר, ונחפש לכם את הרכב ברשת שלנו.</p>
          <LinkButton href="/find/#form" className="mt-4">לשאלון איתור רכב</LinkButton>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((c) => <CarCard key={c.ref} car={c} photoUrl={(id) => `/api/catalog/photo/${id}`} />)}
        </div>
      )}
    </div>
  );
}
