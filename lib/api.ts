// פניות לשרת של האתר (functions/api) ולמאגר הרכבים הפתוח של משרד התחבורה.
"use client";

import { TERMS_VERSION, type Lang } from "./whatsapp";

export type SaveResult = { id: string; ref: string; token: string };

export async function saveLead(kind: "seller" | "buyer", lang: Lang, name: string, phone: string, data: Record<string, unknown>, website = ""): Promise<SaveResult> {
  const res = await fetch("/api/leads", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ kind, lang, name, phone, data, terms: TERMS_VERSION, website }),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok || !body.ok) throw new Error(body.error || `http_${res.status}`);
  return body as SaveResult;
}

/** מקטין תמונה בדפדפן לפני ההעלאה: עד 1600 פיקסלים, JPEG, בערך 200–500KB */
export async function compressImage(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" } as ImageBitmapOptions).catch(async () => {
    // דפדפנים ישנים: טעינה דרך תגית img
    const url = URL.createObjectURL(file);
    try {
      const img = new Image();
      img.src = url;
      await img.decode();
      return img;
    } finally {
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
  });
  const max = 1600;
  const w0 = "width" in bitmap ? bitmap.width : 0;
  const h0 = "height" in bitmap ? bitmap.height : 0;
  if (!w0 || !h0) throw new Error("bad_image");
  const scale = Math.min(1, max / Math.max(w0, h0));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(w0 * scale);
  canvas.height = Math.round(h0 * scale);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("no_canvas");
  ctx.drawImage(bitmap as CanvasImageSource, 0, 0, canvas.width, canvas.height);
  // WebP קטן בערך בשליש מ-JPEG באותה איכות. דפדפן שלא יודע לייצר WebP יחזיר PNG, ואז עוברים ל-JPEG.
  for (const [type, q] of [["image/webp", 0.78], ["image/jpeg", 0.8], ["image/jpeg", 0.65], ["image/jpeg", 0.5]] as const) {
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, type, q));
    if (blob && blob.type === type && blob.size < 1_400_000) return blob;
  }
  throw new Error("image_too_large");
}

export async function uploadPhoto(leadId: string, token: string, slot: string, blob: Blob) {
  const res = await fetch(`/api/leads/${encodeURIComponent(leadId)}/photos?slot=${encodeURIComponent(slot)}&t=${encodeURIComponent(token)}`, {
    method: "POST",
    headers: { "content-type": blob.type || "image/jpeg" },
    body: blob,
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok || !body.ok) throw new Error(body.error || `http_${res.status}`);
  return body as { id: string; slot: string };
}

export function myLink(id: string, token: string, lang: Lang) {
  const base = lang === "en" ? "/en/my/" : "/my/";
  return `${location.origin}${base}#id=${encodeURIComponent(id)}&t=${encodeURIComponent(token)}`;
}

// ---------- מאגר הרכבים של משרד התחבורה (data.gov.il, פתוח וחינמי) ----------

export type PlateInfo = {
  make: string; model: string; year: string; trim: string; color: string;
  fuel: string; ownership: string; testUntil: string; firstRoad: string;
};

const COUNTRY_WORDS = ["יפן", "קוריאה", "גרמניה", "צרפת", "ספרד", "צ'כיה", "סין", "ארה\"ב", "ארהב", "אנגליה", "בריטניה", "איטליה", "טורקיה", "תאילנד", "הודו", "שוודיה", "רומניה", "סלובקיה", "מקסיקו", "ברזיל", "אוסטריה", "הונגריה", "פולין", "בלגיה", "הולנד", "פורטוגל", "קנדה", "דרום", "אפריקה", "טיוואן", "מלזיה", "אינדונזיה", "סלובניה", "ארגנטינה", "יוון", "רוסיה", "ישראל", "אוסטרליה"];

export function cleanMakeName(raw: string) {
  const words = raw.trim().split(/\s+/);
  while (words.length > 1 && COUNTRY_WORDS.includes(words[words.length - 1])) words.pop();
  return words.join(" ");
}

function cap(s: string) {
  return s.toLowerCase().replace(/(^|[\s-])([a-z])/g, (_, a, b) => a + b.toUpperCase());
}

export async function lookupPlate(plate: string): Promise<PlateInfo | null> {
  const n = plate.replace(/\D/g, "");
  if (n.length < 5 || n.length > 8) return null;
  const sources = [
    "053cea08-09bc-40ec-8f7a-156f0677aff3", // רכב פרטי ומסחרי
  ];
  for (const id of sources) {
    const url = `https://data.gov.il/api/3/action/datastore_search?resource_id=${id}&filters=${encodeURIComponent(JSON.stringify({ mispar_rechev: Number(n) }))}&limit=1`;
    const res = await fetch(url);
    if (!res.ok) continue;
    const json = await res.json();
    const r = json?.result?.records?.[0];
    if (!r) continue;
    const tokef = String(r.tokef_dt || "");
    const testUntil = /^\d{4}-\d{2}/.test(tokef) ? `${tokef.slice(5, 7)}/${tokef.slice(0, 4)}` : "";
    return {
      make: cleanMakeName(String(r.tozeret_nm || "")),
      model: cap(String(r.kinuy_mishari || r.degem_nm || "")),
      year: r.shnat_yitzur ? String(r.shnat_yitzur) : "",
      trim: String(r.ramat_gimur || ""),
      color: String(r.tzeva_rechev || "").replace("לא ידוע", ""),
      fuel: String(r.sug_delek_nm || ""),
      ownership: String(r.baalut || ""),
      testUntil,
      firstRoad: String(r.moed_aliya_lakvish || "").replace(/^(\d{4})-(\d{1,2})$/, (_m: string, y: string, mo: string) => `${mo.padStart(2, "0")}/${y}`),
    };
  }
  return null;
}

export async function updateLead(id: string, token: string, payload: { data: Record<string, unknown>; name?: string; phone?: string; replace?: boolean }) {
  const res = await fetch(`/api/my?id=${encodeURIComponent(id)}&t=${encodeURIComponent(token)}`, {
    method: "PATCH",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(payload),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok || !body.ok) throw new Error(body.error || `http_${res.status}`);
}

/** שומר פנייה חדשה, או מעדכן פנייה שכבר נשמרה (אם המשתמש חזר אחורה ושינה) */
export async function saveOrUpdate(
  existing: SaveResult | null,
  kind: "seller" | "buyer",
  lang: Lang,
  name: string,
  phone: string,
  data: Record<string, unknown>,
  website = "",
): Promise<SaveResult> {
  if (existing) {
    await updateLead(existing.id, existing.token, { data, name, phone, replace: true });
    return existing;
  }
  return saveLead(kind, lang, name, phone, data, website);
}

/** מכין קובץ להעלאה: תמונה מוקטנת, PDF כפי שהוא (עד 1.8MB) */
export async function prepareUpload(file: File): Promise<Blob> {
  const isPdf = file.type === "application/pdf" || /\.pdf$/i.test(file.name);
  if (isPdf) {
    if (file.size > 1_800_000) throw new Error("pdf_too_large");
    return new Blob([await file.arrayBuffer()], { type: "application/pdf" });
  }
  return compressImage(file);
}

/** מריץ משימות במקביל, עד n בכל רגע (למשל העלאת 3 תמונות יחד) */
export async function runPool<T>(items: T[], n: number, fn: (item: T, index: number) => Promise<void>) {
  let next = 0;
  const worker = async () => {
    while (next < items.length) {
      const i = next++;
      await fn(items[i], i);
    }
  };
  await Promise.all(Array.from({ length: Math.min(n, items.length) }, worker));
}
