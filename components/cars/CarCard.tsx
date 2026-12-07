"use client";

import { useState } from "react";
import { btnClass, WhatsAppIcon } from "../ui";
import { site } from "@/site.config";
import { formatNumber, waLink } from "@/lib/whatsapp";
import { display, photoLabels, sellerLabels } from "@/lib/leadLabels";

export type PublicCar = {
  ref: string;
  data: Record<string, unknown>;
  photos: { id: string; slot: string }[];
  updated_at?: number;
  forYou?: boolean;
};

const ORDER = ["front", "right", "left", "back", "interior", "dash", "rear_seats", "trunk", "engine", "tires", "damage", "other"];

export function carTitle(d: Record<string, unknown>) {
  return [d.make, d.model, d.year].map(display).filter(Boolean).join(" ") || "רכב";
}

export function CarCard({ car, photoUrl }: { car: PublicCar; photoUrl: (id: string) => string }) {
  const d = car.data;
  const photos = [...car.photos].sort((a, b) => ORDER.indexOf(a.slot) - ORDER.indexOf(b.slot));
  const [idx, setIdx] = useState(0);
  const [open, setOpen] = useState(false);
  const title = carTitle(d);
  const facts = [
    d.km ? `${formatNumber(d.km)} ק"מ` : "",
    d.hands ? `יד ${display(d.hands)}` : "",
    display(d.gearbox),
    display(d.engine),
    display(d.region),
  ].filter(Boolean);
  const msg = `שלום The_brokers, אני מתעניין ברכב ${title} (מספר ${car.ref}) שראיתי באתר.`;
  const shown = photos[idx];

  return (
    <article className="flex flex-col overflow-hidden rounded-sm border border-line bg-white" aria-labelledby={`car-${car.ref}`}>
      <div className="relative aspect-[4/3] bg-paper">
        {shown ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={photoUrl(shown.id)} alt={`${title}: ${photoLabels[shown.slot] || ""}`} loading="lazy" className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-muted">אין תמונות</div>
        )}
        {photos.length > 1 && (
          <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-black/60 to-transparent p-2 text-paper">
            <button type="button" className="min-h-[40px] min-w-[40px] rounded-sm bg-black/40 px-3" onClick={() => setIdx((i) => (i - 1 + photos.length) % photos.length)} aria-label="התמונה הקודמת">›</button>
            <span className="tabular text-sm" aria-live="polite">{idx + 1} / {photos.length}</span>
            <button type="button" className="min-h-[40px] min-w-[40px] rounded-sm bg-black/40 px-3" onClick={() => setIdx((i) => (i + 1) % photos.length)} aria-label="התמונה הבאה">‹</button>
          </div>
        )}
        {car.forYou && <span className="absolute start-2 top-2 rounded-sm bg-gold px-2 py-1 text-xs font-semibold text-ink">נמצא במיוחד עבורך</span>}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <p className="text-xs text-muted"><span dir="ltr" className="tabular">{car.ref}</span></p>
        <h3 id={`car-${car.ref}`} className="text-lg font-semibold">{title}</h3>
        {d.trim ? <p className="text-sm text-muted">{display(d.trim)}{d.color ? ` · ${display(d.color)}` : ""}</p> : null}
        <p className="text-sm">{facts.join(" · ")}</p>
        {d.price ? <p className="tabular text-xl font-semibold">{formatNumber(d.price)} ₪</p> : null}
        <button type="button" className="self-start text-sm underline underline-offset-4" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
          {open ? "פחות פרטים" : "כל הפרטים"}
        </button>
        {open && (
          <dl className="grid gap-1 text-sm">
            {sellerLabels.map(([k, label]) => {
              const v = display(d[k]);
              if (!v || ["make", "model", "year", "price", "missingPhotos"].includes(k)) return null;
              return <div key={k} className="flex gap-2"><dt className="shrink-0 text-muted">{label}:</dt><dd>{["km", "lastServiceKm"].includes(k) ? formatNumber(v) : v}</dd></div>;
            })}
          </dl>
        )}
        <a href={waLink(site.whatsapp, msg)} target="_blank" rel="noopener noreferrer" className={btnClass("primary", "mt-auto")}>
          <WhatsAppIcon />
          מתעניין/ת ברכב הזה
          <span className="sr-only"> (נפתח ב-WhatsApp)</span>
        </a>
      </div>
    </article>
  );
}
