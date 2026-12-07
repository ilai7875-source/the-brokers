// התאמה בין רכב שמוצע למכירה לבין מחפש רכב. משמש את עמוד הניהול.
// ההתאמה מכוונת להיות סלחנית: עדיף להציג התאמה אפשרית שבעל העסק יבדוק בעצמו.

import { toNumber } from "./whatsapp.ts";

type Data = Record<string, unknown>;

const ANY = ["לא משנה", "Any", ""];

function str(v: unknown) {
  return typeof v === "string" ? v.trim() : "";
}

function norm(s: string) {
  return s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}

/** האם רכב (מוכר) מתאים לדרישות של מחפש. מחזיר null אם לא, או רשימת סיבות להתאמה. */
export function matchSellerToBuyer(seller: Data, buyer: Data): string[] | null {
  const reasons: string[] = [];
  const price = toNumber(seller.price);
  const max = toNumber(buyer.budgetMax);
  const min = toNumber(buyer.budgetMin);
  if (price !== null && max !== null) {
    if (price > max * 1.07) return null;
    if (min !== null && price < min * 0.8) return null;
    reasons.push("בתקציב");
  }

  const year = toNumber(seller.year);
  const minYear = toNumber(buyer.minYear);
  if (year !== null && minYear !== null) {
    if (year < minYear) return null;
    reasons.push("שנתון");
  }

  const km = toNumber(seller.km);
  const maxKm = toNumber(buyer.maxKm);
  if (km !== null && maxKm !== null) {
    if (km > maxKm * 1.05) return null;
    reasons.push("קילומטראז'");
  }

  const hands = toNumber(seller.hands);
  const maxHands = toNumber(buyer.maxHands);
  if (hands !== null && maxHands !== null && hands > maxHands) return null;

  const be = str(buyer.engine);
  const se = str(seller.engine);
  if (be && !ANY.includes(be) && se && be !== se) return null;

  const bg = str(buyer.gearbox);
  const sg = str(seller.gearbox);
  if (bg && !ANY.includes(bg) && sg && bg !== sg) return null;

  const ownership = str(seller.ownership);
  const exLeasing = str(buyer.exLeasing);
  if ((exLeasing === "רק פרטי" || exLeasing === "Private only") && ownership && !["פרטי", "Private"].includes(ownership)) return null;

  const requests = (Array.isArray(buyer.requests) ? buyer.requests : []).map(String).join(" | ");
  const has = (...keys: string[]) => keys.some((k) => requests.includes(k));
  const inspection = str(seller.inspection);
  if (has("בדיקה במכון", "garage inspection") && ["לא", "No"].includes(inspection)) return null;
  const accidents = str(seller.accidents);
  if (has("בלי תאונות", "No accidents") && accidents && !["אין", "None"].includes(accidents)) return null;
  const prev = str(seller.prevOwnership);
  if (has("בלי עבר של ליסינג", "No leasing") && (["ליסינג", "השכרה", "Leasing", "Rental"].includes(ownership) || /ליסינג|השכרה|leasing|rental/i.test(prev))) return null;
  const service = str(seller.service);
  if (has("טיפולים מסודרים", "Full service history") && service && !/מורשה|Dealer/.test(service)) return null;

  const wanted = norm(str(buyer.models));
  if (wanted) {
    const make = norm(str(seller.make));
    const model = norm(str(seller.model));
    const hit = (model && wanted.includes(model)) || (make && wanted.split(" ").some((w) => w.length > 1 && make.includes(w)));
    if (hit) reasons.unshift("דגם מבוקש");
    else if (!buyer.openToSuggestions) return null;
  }
  return reasons;
}
