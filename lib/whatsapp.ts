// בניית הודעות WhatsApp וקישורי wa.me.
// הקובץ לא תלוי ב-React, ולכן אפשר לבדוק אותו ישירות (tests/whatsapp.test.ts).

export type Lang = "he" | "en";

export type SellerData = {
  make?: string | null;
  model?: string | null;
  year?: string | null;
  trim?: string | null;
  km?: string | null;
  hands?: string | null;
  testUntil?: string | null;
  service?: "" | "full" | "partial" | "unknown" | null;
  serviceNote?: string | null;
  accidents?: "" | "none" | "yes" | "unknown" | null;
  accidentsNote?: string | null;
  price?: string | null;
  priceMode?: "" | "fixed" | "flexible" | "undecided" | null;
  region?: string | null;
  extras?: string | null;
  name?: string | null;
};

export type BuyerData = {
  models?: string | null;
  openToSuggestions?: boolean | null;
  carType?: string | null;
  budgetMin?: string | null;
  budgetMax?: string | null;
  minYear?: string | null;
  maxKm?: string | null;
  engine?: string | null;
  gearbox?: string | null;
  region?: string | null;
  timing?: string | null;
  special?: string | null;
  name?: string | null;
};

const T = {
  he: {
    missing: "לא צוין",
    sellIntro: "שלום The_brokers, אני רוצה למכור רכב.",
    buyIntro: "שלום The_brokers, אני מחפש רכב.",
    car: "רכב",
    trim: "גימור",
    km: "קילומטראז'",
    hands: "יד",
    test: "טסט עד",
    service: "טיפולים",
    accidents: "תאונות וצבע",
    extras: "תוספות",
    price: "מחיר מבוקש",
    region: "אזור",
    name: "שם",
    serviceMap: { full: "במוסך מורשה / מסודרים", partial: "חלקיים", unknown: "לא ידוע" },
    accMap: { none: "אין, לפי המוכר", yes: "יש", unknown: "לא ידוע" },
    priceMap: { fixed: "", flexible: " (גמיש)", undecided: "עוד לא החלטתי" },
    sellerDeclaration: "הפרטים מולאו על ידי ולא נבדקו.",
    consent: "אני מסכים להעברת פרטי הרכב (ללא פרטי הקשר שלי) לרשת ההפצה.",
    photos: "תמונות: אשלח כאן בצ'אט.",
    models: "דגמים",
    open: "פתוח גם להצעות אחרות",
    carType: "סוג רכב",
    budget: "תקציב",
    minYear: "שנתון מינימלי",
    maxKm: "קילומטראז' מקסימלי",
    engine: "מנוע",
    gearbox: "תיבה",
    timing: "מועד רכישה",
    special: "דרישות מיוחדות",
    upTo: "עד",
    from: "מ-",
    currency: "₪",
    srcSellForm: "[מהאתר — טופס מכירה]",
    srcBuyForm: "[מהאתר — טופס איתור]",
    freeSell: "שלום, אני רוצה למכור רכב ואשמח לשמוע איך זה עובד.\n[מהאתר — מכירה]",
    freeBuy: "שלום, אני מחפש רכב ואשמח לעזרה באיתור.\n[מהאתר — איתור]",
    freeGeneral: "שלום, הגעתי מהאתר ויש לי שאלה.\n[מהאתר]",
  },
  en: {
    missing: "not provided",
    sellIntro: "Hi The_brokers, I'd like to sell my car.",
    buyIntro: "Hi The_brokers, I'm looking for a car.",
    car: "Car",
    trim: "Trim",
    km: "Mileage (km)",
    hands: "Previous owners",
    test: "Annual test valid until",
    service: "Service history",
    accidents: "Accidents / paintwork",
    extras: "Extras",
    price: "Asking price",
    region: "Area",
    name: "Name",
    serviceMap: { full: "Dealer / complete", partial: "Partial", unknown: "Unknown" },
    accMap: { none: "None, per seller", yes: "Yes", unknown: "Unknown" },
    priceMap: { fixed: "", flexible: " (negotiable)", undecided: "Not decided yet" },
    sellerDeclaration: "Details were filled in by me and have not been verified.",
    consent: "I agree that the car details (without my contact details) may be shared with the distribution network.",
    photos: "Photos: I'll send them here in the chat.",
    models: "Models",
    open: "Open to other suggestions",
    carType: "Car type",
    budget: "Budget",
    minYear: "Minimum year",
    maxKm: "Maximum mileage (km)",
    engine: "Engine",
    gearbox: "Gearbox",
    timing: "Buying timeframe",
    special: "Special requirements",
    upTo: "up to",
    from: "from",
    currency: "ILS",
    srcSellForm: "[website — sell form]",
    srcBuyForm: "[website — find form]",
    freeSell: "Hi, I'd like to sell my car and would like to hear how it works.\n[website — sell]",
    freeBuy: "Hi, I'm looking for a car and would like help finding one.\n[website — find]",
    freeGeneral: "Hi, I found you through the website and have a question.\n[website]",
  },
} as const;

/** מנקה טקסט חופשי: מסיר תווי בקרה, מקצר רווחים ומגביל אורך. */
export function clean(value: unknown, max = 200): string {
  if (typeof value !== "string") return "";
  return value
    .replace(/[\u0000-\u0008\u000B-\u001F\u007F]/g, "")
    .replace(/[ \t]+/g, " ")
    .trim()
    .slice(0, max);
}

/** מספר עם מפריד אלפים. קלט שאינו מספר מוחזר כפי שהוא (מנוקה). */
export function formatNumber(value: string | null | undefined): string {
  const v = clean(value, 20);
  const digits = v.replace(/[^\d]/g, "");
  if (!digits || digits.length !== v.replace(/[,\s.]/g, "").length) return v;
  return Number(digits).toLocaleString("en-US");
}

function line(label: string, value: string, missing: string): string {
  return `${label}: ${value || missing}`;
}

export function buildSellerMessage(d: SellerData, lang: Lang = "he"): string {
  const t = T[lang];
  const m = t.missing;
  const car = [clean(d.make, 40), clean(d.model, 60), clean(d.year, 4)].filter(Boolean).join(" ");
  const service = d.service ? t.serviceMap[d.service] : "";
  const serviceFull = [service, clean(d.serviceNote, 200)].filter(Boolean).join(" — ");
  const acc = d.accidents ? t.accMap[d.accidents] : "";
  const accFull = [acc, clean(d.accidentsNote, 200)].filter(Boolean).join(" — ");
  let price = "";
  if (d.priceMode === "undecided") price = t.priceMap.undecided;
  else if (clean(d.price)) {
    price = `${formatNumber(d.price)} ${t.currency}${d.priceMode ? t.priceMap[d.priceMode] : ""}`;
  }
  const km = clean(d.km) ? formatNumber(d.km) : "";

  const rows = [
    t.sellIntro,
    "",
    line(t.car, car, m),
    line(t.trim, clean(d.trim, 60), m),
    line(t.km, km, m),
    line(t.hands, clean(d.hands, 10), m),
    line(t.test, clean(d.testUntil, 20), m),
    line(t.service, serviceFull, m),
    line(t.accidents, accFull, m),
    line(t.extras, clean(d.extras, 300), m),
    line(t.price, price, m),
    line(t.region, clean(d.region, 40), m),
  ];
  const name = clean(d.name, 60);
  if (name) rows.push(line(t.name, name, m));
  rows.push("", t.sellerDeclaration, t.consent, t.photos, t.srcSellForm);
  return rows.join("\n");
}

export function buildBuyerMessage(d: BuyerData, lang: Lang = "he"): string {
  const t = T[lang];
  const m = t.missing;
  const min = clean(d.budgetMin) ? formatNumber(d.budgetMin) : "";
  const max = clean(d.budgetMax) ? formatNumber(d.budgetMax) : "";
  let budget = "";
  if (min && max) budget = `${min}–${max} ${t.currency}`;
  else if (max) budget = `${t.upTo} ${max} ${t.currency}`;
  else if (min) budget = `${t.from}${lang === "en" ? " " : ""}${min} ${t.currency}`;

  let models = clean(d.models, 200);
  if (d.openToSuggestions) models = models ? `${models} (${t.open})` : t.open;

  const rows = [
    t.buyIntro,
    "",
    line(t.models, models, m),
    line(t.carType, clean(d.carType, 40), m),
    line(t.budget, budget, m),
    line(t.minYear, clean(d.minYear, 4), m),
    line(t.maxKm, clean(d.maxKm) ? formatNumber(d.maxKm) : "", m),
    line(t.engine, clean(d.engine, 30), m),
    line(t.gearbox, clean(d.gearbox, 30), m),
    line(t.region, clean(d.region, 40), m),
    line(t.timing, clean(d.timing, 40), m),
    line(t.special, clean(d.special, 300), m),
  ];
  const name = clean(d.name, 60);
  if (name) rows.push(line(t.name, name, m));
  rows.push("", t.srcBuyForm);
  return rows.join("\n");
}

export function freeMessage(kind: "sell" | "buy" | "general", lang: Lang = "he"): string {
  const t = T[lang];
  return kind === "sell" ? t.freeSell : kind === "buy" ? t.freeBuy : t.freeGeneral;
}

/** קישור wa.me עם טקסט מקודד. WhatsApp לא שולח שום דבר בלי לחיצה של המשתמש. */
export function waLink(phone: string, text?: string): string {
  const digits = phone.replace(/[^\d]/g, "");
  if (!/^972\d{8,9}$/.test(digits)) throw new Error("Invalid Israeli WhatsApp number");
  const base = `https://wa.me/${digits}`;
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}

/** מגבלת אורך מעשית, כדי שהקישור ייפתח בכל הדפדפנים */
export const MAX_MESSAGE_LENGTH = 1500;
