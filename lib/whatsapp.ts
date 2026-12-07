// בניית הודעות WhatsApp וקישורי wa.me.
// הקובץ לא תלוי ב-React, ולכן אפשר לבדוק אותו ישירות (tests/whatsapp.test.ts).

export type Lang = "he" | "en";

/** גרסת התקנון הנוכחית. משנים כשהתקנון משתנה מהותית. */
export const TERMS_VERSION = "2026-12";

type V = string | number | boolean | string[] | null | undefined;

export type SellerData = {
  plate?: V; make?: V; model?: V; year?: V; trim?: V; engine?: V; gearbox?: V; color?: V;
  km?: V; hands?: V; ownership?: V; testUntil?: V; service?: V; serviceNote?: V;
  accidents?: V; accidentsNote?: V; lien?: V; issues?: V; keys?: V;
  price?: V; priceMode?: V; region?: V; viewing?: V; reason?: V; extras?: V;
  inspection?: V; importType?: V; engineCc?: V; firstRoad?: V; prevOwnership?: V; chassis?: V; airbags?: V;
  lastServiceKm?: V; timingBelt?: V; tiresState?: V; batteryHealth?: V; warranty?: V; smoking?: V; parking?: V; recalls?: V;
  name?: V; phone?: V;
};

export type BuyerData = {
  models?: V; openToSuggestions?: V; carType?: V; budgetMin?: V; budgetMax?: V;
  minYear?: V; maxKm?: V; maxHands?: V; engine?: V; gearbox?: V; exLeasing?: V; mustHave?: V;
  region?: V; timing?: V; tradeIn?: V; financing?: V; requests?: V; special?: V;
  name?: V; phone?: V;
};

/** מה שמתקבל מהשרת אחרי שמירה: מספר פנייה ומספר התמונות שעלו */
export type SavedInfo = { ref?: string; photos?: number; docs?: number; missingPhotos?: string[] } | null;

const T = {
  he: {
    missing: "לא צוין",
    sellIntro: "שלום The_brokers, אני רוצה למכור רכב.",
    buyIntro: "שלום The_brokers, אני מחפש רכב.",
    ref: "מספר פנייה באתר",
    car: "רכב",
    plate: "מספר רכב",
    trim: "גימור",
    engine: "מנוע",
    gearbox: "תיבה",
    color: "צבע",
    km: "קילומטראז'",
    hands: "יד",
    ownership: "בעלות",
    test: "טסט עד",
    service: "טיפולים",
    accidents: "תאונות וצבע",
    lien: "שעבוד",
    issues: "תקלות ידועות",
    keys: "מפתחות",
    price: "מחיר מבוקש",
    priceMode: "גמישות",
    region: "אזור",
    viewing: "זמינות לראות את הרכב",
    reason: "סיבת מכירה",
    extras: "תוספות",
    inspection: "בדיקה במכון",
    importType: "סוג יבוא",
    engineCc: "נפח מנוע",
    firstRoad: "עלייה לכביש",
    prevOwnership: "בעלויות קודמות",
    chassis: "פגיעת שלדה",
    airbags: "כריות אוויר נפתחו",
    lastServiceKm: "טיפול אחרון (ק\"מ)",
    timingBelt: "רצועת/שרשרת טיימינג",
    tiresState: "מצב צמיגים",
    batteryHealth: "בריאות סוללה",
    warranty: "אחריות בתוקף עד",
    smoking: "עישון ברכב",
    parking: "חניה",
    recalls: "קריאות שירות",
    docsUploaded: (n: number) => `מסמכים: ${n} הועלו לאתר.`,
    requests: "בקשות",
    name: "שם",
    phone: "טלפון",
    photosUploaded: (n: number) => `תמונות: ${n} הועלו לאתר.`,
    photosMissing: (list: string) => `חסרות תמונות: ${list}. אשלים בהמשך.`,
    photosChat: "תמונות: אשלח כאן בצ'אט.",
    sellerDeclaration: "הפרטים מולאו על ידי ולא נבדקו.",
    consent: "אני מסכים להעברת פרטי הרכב (ללא פרטי הקשר שלי) לרשת ההפצה ולהצגתם בקטלוג באתר.",
    terms: `קראתי ואישרתי את התקנון ומדיניות הפרטיות (גרסה ${TERMS_VERSION}).`,
    models: "דגמים",
    open: "פתוח גם להצעות אחרות",
    carType: "סוג רכב",
    budget: "תקציב",
    minYear: "שנתון מינימלי",
    maxKm: "קילומטראז' מקסימלי",
    maxHands: "יד מקסימלית",
    exLeasing: "ליסינג/השכרה לשעבר",
    mustHave: "חובה ברכב",
    timing: "מועד רכישה",
    tradeIn: "רכב לטרייד-אין",
    financing: "מימון",
    special: "דרישות מיוחדות",
    upTo: "עד",
    from: "מ-",
    currency: "₪",
    srcSellForm: "[מהאתר — טופס מכירה]",
    srcBuyForm: "[מהאתר — טופס איתור]",
    freeSell: "שלום, אני רוצה למכור רכב ואשמח לשמוע איך זה עובד.\n[מהאתר — מכירה]",
    freeBuy: "שלום, אני מחפש רכב ואשמח לעזרה באיתור.\n[מהאתר — איתור]",
    freeGeneral: "שלום, הגעתי מהאתר ויש לי שאלה.\n[מהאתר]",
    termsApprove: `שלום, קראתי את התקנון ומדיניות הפרטיות של The_brokers (גרסה ${TERMS_VERSION}) ואני מאשר/ת אותם.`,
  },
  en: {
    missing: "not provided",
    sellIntro: "Hi The_brokers, I'd like to sell my car.",
    buyIntro: "Hi The_brokers, I'm looking for a car.",
    ref: "Website reference",
    car: "Car",
    plate: "Plate number",
    trim: "Trim",
    engine: "Engine",
    gearbox: "Gearbox",
    color: "Colour",
    km: "Mileage (km)",
    hands: "Previous owners",
    ownership: "Ownership",
    test: "Annual test valid until",
    service: "Service history",
    accidents: "Accidents / paintwork",
    lien: "Lien",
    issues: "Known issues",
    keys: "Keys",
    price: "Asking price",
    priceMode: "Flexibility",
    region: "Area",
    viewing: "Available for viewing",
    reason: "Reason for selling",
    extras: "Extras",
    inspection: "Inspection at a garage",
    importType: "Import type",
    engineCc: "Engine size",
    firstRoad: "First registration",
    prevOwnership: "Previous ownership",
    chassis: "Chassis damage",
    airbags: "Airbags deployed",
    lastServiceKm: "Last service (km)",
    timingBelt: "Timing belt / chain",
    tiresState: "Tyre condition",
    batteryHealth: "Battery health",
    warranty: "Warranty valid until",
    smoking: "Smoking in the car",
    parking: "Parking",
    recalls: "Recalls",
    docsUploaded: (n: number) => `Documents: ${n} uploaded to the website.`,
    requests: "Requests",
    name: "Name",
    phone: "Phone",
    photosUploaded: (n: number) => `Photos: ${n} uploaded to the website.`,
    photosMissing: (list: string) => `Missing photos: ${list}. I'll add them later.`,
    photosChat: "Photos: I'll send them here in the chat.",
    sellerDeclaration: "Details were filled in by me and have not been verified.",
    consent: "I agree that the car details (without my contact details) may be shared with the distribution network and shown in the website catalogue.",
    terms: `I have read and accept the terms and privacy policy (version ${TERMS_VERSION}).`,
    models: "Models",
    open: "Open to other suggestions",
    carType: "Car type",
    budget: "Budget",
    minYear: "Minimum year",
    maxKm: "Maximum mileage (km)",
    maxHands: "Max previous owners",
    exLeasing: "Ex-leasing / rental",
    mustHave: "Must have",
    timing: "Buying timeframe",
    tradeIn: "Trade-in car",
    financing: "Financing",
    special: "Special requirements",
    upTo: "up to",
    from: "from",
    currency: "ILS",
    srcSellForm: "[website — sell form]",
    srcBuyForm: "[website — find form]",
    freeSell: "Hi, I'd like to sell my car and would like to hear how it works.\n[website — sell]",
    freeBuy: "Hi, I'm looking for a car and would like help finding one.\n[website — find]",
    freeGeneral: "Hi, I found you through the website and have a question.\n[website]",
    termsApprove: `Hi, I have read The_brokers' terms and privacy policy (version ${TERMS_VERSION}) and I accept them.`,
  },
} as const;

/** מנקה טקסט חופשי: מסיר תווי בקרה, מקצר רווחים ומגביל אורך. */
export function clean(value: unknown, max = 200): string {
  if (Array.isArray(value)) return clean(value.filter((x) => typeof x === "string").join(", "), max);
  if (typeof value === "number") return String(value);
  if (typeof value !== "string") return "";
  return value
    .replace(/[\u0000-\u0008\u000B-\u001F\u007F]/g, "")
    .replace(/[ \t]+/g, " ")
    .trim()
    .slice(0, max);
}

/** מספר עם מפריד אלפים. קלט שאינו מספר מוחזר כפי שהוא (מנוקה). */
export function formatNumber(value: unknown): string {
  const v = clean(value, 20);
  const digits = v.replace(/[^\d]/g, "");
  if (!digits || digits.length !== v.replace(/[,\s.]/g, "").length) return v;
  return Number(digits).toLocaleString("en-US");
}

/** ממיר מחרוזת מספרית ("85,000") למספר, או null */
export function toNumber(value: unknown): number | null {
  const digits = clean(value, 20).replace(/[^\d]/g, "");
  return digits ? Number(digits) : null;
}

type Row = [label: string, value: string, required: boolean];

function render(rows: Row[], missing: string) {
  return rows
    .filter(([, value, required]) => value || required)
    .map(([label, value]) => `${label}: ${value || missing}`);
}

export function buildSellerMessage(d: SellerData, lang: Lang = "he", saved: SavedInfo = null): string {
  const t = T[lang];
  const car = [clean(d.make, 40), clean(d.model, 60), clean(d.year, 4)].filter(Boolean).join(" ");
  const join = (a: unknown, b: unknown) => [clean(a, 60), clean(b, 200)].filter(Boolean).join(" — ");
  const price = clean(d.price) ? `${formatNumber(d.price)} ${t.currency}` : "";

  const rows: Row[] = [
    [t.car, car, true],
    [t.plate, clean(d.plate, 12), false],
    [t.trim, clean(d.trim, 60), true],
    [t.engine, clean(d.engine, 30), false],
    [t.gearbox, clean(d.gearbox, 30), false],
    [t.color, clean(d.color, 30), true],
    [t.km, clean(d.km) ? formatNumber(d.km) : "", true],
    [t.hands, clean(d.hands, 10), true],
    [t.ownership, clean(d.ownership, 30), true],
    [t.test, clean(d.testUntil, 20), true],
    [t.service, join(d.service, d.serviceNote), true],
    [t.accidents, join(d.accidents, d.accidentsNote), true],
    [t.lien, clean(d.lien, 30), true],
    [t.inspection, clean(d.inspection, 60), true],
    [t.importType, clean(d.importType, 30), false],
    [t.engineCc, clean(d.engineCc, 10), false],
    [t.firstRoad, clean(d.firstRoad, 20), false],
    [t.prevOwnership, clean(d.prevOwnership, 40), false],
    [t.chassis, clean(d.chassis, 20), false],
    [t.airbags, clean(d.airbags, 20), false],
    [t.lastServiceKm, clean(d.lastServiceKm) ? formatNumber(d.lastServiceKm) : "", false],
    [t.timingBelt, clean(d.timingBelt, 60), false],
    [t.tiresState, clean(d.tiresState, 30), false],
    [t.batteryHealth, clean(d.batteryHealth, 20), false],
    [t.warranty, clean(d.warranty, 20), false],
    [t.smoking, clean(d.smoking, 10), false],
    [t.parking, clean(d.parking, 20), false],
    [t.recalls, clean(d.recalls, 30), false],
    [t.issues, clean(d.issues, 300), false],
    [t.keys, clean(d.keys, 10), false],
    [t.price, price, true],
    [t.priceMode, clean(d.priceMode, 30), false],
    [t.region, clean(d.region, 40), true],
    [t.viewing, clean(d.viewing, 100), false],
    [t.reason, clean(d.reason, 200), false],
    [t.extras, clean(d.extras, 300), false],
    [t.name, clean(d.name, 60), true],
  ];

  const out: string[] = [t.sellIntro];
  if (saved?.ref) out.push(`${t.ref}: ${saved.ref}`);
  out.push("", ...render(rows, t.missing), "");
  if (saved?.photos) out.push(t.photosUploaded(saved.photos));
  if (saved?.docs) out.push(t.docsUploaded(saved.docs));
  if (saved?.missingPhotos?.length) out.push(t.photosMissing(saved.missingPhotos.join(", ")));
  if (!saved?.photos && !saved?.missingPhotos?.length) out.push(t.photosChat);
  out.push(t.sellerDeclaration, t.consent, t.terms, t.srcSellForm);
  return out.join("\n");
}

export function buildBuyerMessage(d: BuyerData, lang: Lang = "he", saved: SavedInfo = null): string {
  const t = T[lang];
  const min = clean(d.budgetMin) ? formatNumber(d.budgetMin) : "";
  const max = clean(d.budgetMax) ? formatNumber(d.budgetMax) : "";
  let budget = "";
  if (min && max) budget = `${min}–${max} ${t.currency}`;
  else if (max) budget = `${t.upTo} ${max} ${t.currency}`;
  else if (min) budget = `${t.from}${lang === "en" ? " " : ""}${min} ${t.currency}`;

  let models = clean(d.models, 200);
  if (d.openToSuggestions) models = models ? `${models} (${t.open})` : t.open;

  const rows: Row[] = [
    [t.models, models, true],
    [t.carType, clean(d.carType, 40), false],
    [t.budget, budget, true],
    [t.minYear, clean(d.minYear, 4), true],
    [t.maxKm, clean(d.maxKm) ? formatNumber(d.maxKm) : "", true],
    [t.maxHands, clean(d.maxHands, 10), true],
    [t.engine, clean(d.engine, 60), false],
    [t.gearbox, clean(d.gearbox, 30), false],
    [t.exLeasing, clean(d.exLeasing, 30), true],
    [t.mustHave, clean(d.mustHave, 300), false],
    [t.region, clean(d.region, 40), true],
    [t.timing, clean(d.timing, 40), true],
    [t.tradeIn, clean(d.tradeIn, 30), false],
    [t.financing, clean(d.financing, 30), true],
    [t.requests, clean(d.requests, 300), false],
    [t.special, clean(d.special, 300), false],
    [t.name, clean(d.name, 60), true],
  ];

  const out: string[] = [t.buyIntro];
  if (saved?.ref) out.push(`${t.ref}: ${saved.ref}`);
  out.push("", ...render(rows, t.missing), "", t.terms, t.srcBuyForm);
  return out.join("\n");
}

export function freeMessage(kind: "sell" | "buy" | "general" | "terms", lang: Lang = "he"): string {
  const t = T[lang];
  if (kind === "terms") return t.termsApprove;
  return kind === "sell" ? t.freeSell : kind === "buy" ? t.freeBuy : t.freeGeneral;
}

/** קישור wa.me עם טקסט מקודד. WhatsApp לא שולח שום דבר בלי לחיצה של המשתמש. */
export function waLink(phone: string, text?: string): string {
  const digits = phone.replace(/[^\d]/g, "");
  if (!/^972\d{8,9}$/.test(digits)) throw new Error("Invalid Israeli WhatsApp number");
  const base = `https://wa.me/${digits}`;
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}

/** טלפון ישראלי תקין (נייד או קווי), בלי קשר לרווחים ומקפים */
export function isIsraeliPhone(value: unknown): boolean {
  const digits = clean(value, 20).replace(/\D/g, "");
  const local = digits.startsWith("972") ? "0" + digits.slice(3) : digits;
  return /^0\d{8,9}$/.test(local);
}

/** מגבלת אורך מעשית, כדי שהקישור ייפתח בכל הדפדפנים */
export const MAX_MESSAGE_LENGTH = 1800;
