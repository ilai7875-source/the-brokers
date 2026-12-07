"use client";

import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { FormShell, type SubmitOutcome } from "./FormShell";
import { TextField, SelectField, RadioGroup, CheckboxField, RequiredRadio } from "./fields";
import { PhotoSlots, type PhotoMap, type PhotoSlot } from "./PhotoSlots";
import { DocUploads, type DocCategory, type DocMap } from "./DocUploads";
import { makes, makesEn, regions, years } from "./data";
import { buildSellerMessage, isIsraeliPhone, type Lang } from "@/lib/whatsapp";
import { lookupPlate, myLink, prepareUpload, runPool, saveOrUpdate, uploadPhoto, type SaveResult } from "@/lib/api";
import { useSessionDraft } from "./useSessionDraft";
import { btnClass } from "../ui";

const L = {
  he: {
    form: "טופס מכירת רכב",
    optional: "(רשות)",
    req: "שדה חובה",
    progressNote: "ככל שתמלאו יותר, נוכל להציג את הרכב טוב יותר ולחסוך לכם שאלות בטלפון.",
    s1: "פרטי הרכב",
    s2: "מצב ובעלות",
    s3: "תמונות",
    s3b: "מסמכים",
    s4: "מחיר וזמינות",
    s5: "פרטי קשר ואישור",
    trimHint: "למשל: Premium, Executive. אם לא יודעים, כתבו 'לא ידוע'.",
    inspection: "האם תאפשרו בדיקה מלאה (100%) במכון לבחירת הקונה?",
    inspectionOpts: ["כן, בכל מכון", "כן, בתיאום מראש", "לא"],
    inspectionHint: "קונים רציניים כמעט תמיד מבקשים בדיקה. הסכמה מראש מקצרת את העסקה מאוד.",
    pro: "פרטים שקונה מקצועי שואל (רשות, אבל עוזר מאוד)",
    importType: "סוג יבוא",
    importOpts: ["יבואן רשמי", "יבוא מקביל", "יבוא אישי", "לא ידוע"],
    engineCc: "נפח מנוע (סמ\"ק)",
    firstRoad: "עלייה לכביש (חודש/שנה)",
    prevOwnership: "בעלויות קודמות",
    prevOwnOpts: ["פרטי בלבד", "היה ליסינג", "היה השכרה", "היה חברה", "לא ידוע"],
    chassis: "פגיעת שלדה",
    chassisOpts: ["אין", "יש", "לא ידוע"],
    airbags: "האם נפתחו כריות אוויר",
    airbagsOpts: ["לא", "כן", "לא ידוע"],
    lastServiceKm: "טיפול אחרון בקילומטראז'",
    timingBelt: "רצועת או שרשרת טיימינג",
    timingOpts: ["הוחלפה", "לא הגיע הזמן", "שרשרת, לא רלוונטי", "לא ידוע"],
    tiresState: "מצב צמיגים",
    tiresOpts: ["חדשים", "טובים", "יצטרכו החלפה בקרוב"],
    batteryHealth: "בריאות סוללה (חשמלי/היברידי), למשל 92%",
    warranty: "אחריות יבואן בתוקף עד",
    smoking: "עישנו ברכב",
    smokingOpts: ["לא", "כן"],
    parking: "איפה הרכב חונה",
    parkingOpts: ["חניה מקורה", "חניה פתוחה", "ברחוב"],
    recalls: "קריאות שירות (ריקול)",
    recallsOpts: ["בוצעו", "אין", "לא ידוע"],
    docsLead: "יש לכם מסמכים? העלו אותם כאן: צילום או PDF. מסמכים מסודרים מעלים את האמון של הקונה ואת הסיכוי לסגור מהר. השלב הזה לא חובה.",
    docs: [
      { key: "test", label: "טסט ורישיון רכב", hint: "צילום רישיון הרכב או אישור הטסט. אפשר לכסות את מספר תעודת הזהות לפני הצילום." },
      { key: "service", label: "טיפולים", hint: "ספר טיפולים, חשבוניות מוסך או צילום מסך מאפליקציית היבואן." },
      { key: "inspection", label: "בדיקת מכון קודמת", hint: "אם הרכב נבדק לאחרונה." },
      { key: "tires", label: "צמיגים ותיקונים", hint: "חשבונית החלפת צמיגים, בלמים, מצבר או תיקונים אחרים." },
      { key: "other", label: "מסמכים אחרים" },
    ] as DocCategory[],
    levi: "לא בטוחים במחיר? בדקו את מחירון לוי יצחק",
    leviSr: "(נפתח באתר חיצוני)",
    docsUploading: (i: number, n: number) => `מעלים מסמכים… ${i} מתוך ${n}`,
    plate: "מספר רכב",
    plateHint: "לא חובה, אבל חוסך הקלדה: נמלא לבד יצרן, דגם, שנה וטסט ממאגר משרד התחבורה.",
    plateBtn: "מילוי אוטומטי",
    plateBusy: "מחפשים…",
    plateFound: (s: string) => `נמצא: ${s}. בדקו שהפרטים נכונים, ותקנו אם צריך.`,
    plateNotFound: "לא מצאנו את המספר במאגר. אפשר למלא ידנית.",
    plateError: "המאגר לא זמין כרגע. אפשר למלא ידנית.",
    make: "יצרן",
    makePh: "למשל: טויוטה",
    model: "דגם",
    modelPh: "למשל: קורולה",
    year: "שנתון",
    yearPh: "בחרו שנה",
    trim: "רמת גימור",
    engine: "סוג מנוע",
    engines: ["בנזין", "היברידי", "פלאג-אין", "חשמלי", "דיזל"],
    gearbox: "תיבת הילוכים",
    gearboxes: ["אוטומט", "ידני"],
    color: "צבע",
    km: "קילומטראז'",
    kmHint: "מספר מעוגל מספיק, למשל 85000",
    hands: "יד",
    handsOpts: ["1", "2", "3", "4", "5+"],
    ownership: "סוג בעלות נוכחית",
    ownershipOpts: ["פרטי", "ליסינג", "השכרה", "חברה", "אחר"],
    test: "טסט בתוקף עד",
    testPh: "למשל: 03/2027",
    service: "טיפולים",
    serviceOpts: ["במוסך מורשה / מסודרים", "במוסך פרטי", "חלקיים", "לא ידוע"],
    serviceNote: "פירוט קצר על הטיפולים",
    serviceNotePh: "למשל: טיפול 90,000 נעשה לפני חודשיים",
    acc: "תאונות ותיקוני צבע",
    accOpts: ["אין", "תיקוני צבע קלים", "תאונה קלה", "תאונה משמעותית", "לא ידוע"],
    accHint: "המידע נמסר כהצהרה שלכם. קונה רציני יבדוק במכון בכל מקרה, ולכן עדיף לפרט מראש.",
    accNote: "פירוט קצר",
    lien: "שעבוד על הרכב",
    lienOpts: ["אין", "יש", "לא יודע/ת"],
    lienHint: "למשל הלוואה שהרכב משמש בה כבטוחה. חשוב לדעת מראש, כי זה משפיע על העברת הבעלות.",
    issues: "תקלות או בעיות ידועות",
    issuesPh: "למשל: נורת מנוע, מזגן חלש. אם אין, אפשר לכתוב 'אין'.",
    keys: "מספר מפתחות",
    keysOpts: ["1", "2", "3+"],
    photosLead: "6 תמונות חובה עוזרות לקונים להחליט מהר, וחוסכות לכם הרבה שאלות. אפשר לצלם ישר מהטלפון. התמונות מוקטנות אוטומטית.",
    photosLater: "אין לי את הרכב לידי עכשיו. אשלים את התמונות אחר כך דרך הקישור האישי.",
    photosMissingErr: "חסרות תמונות חובה. צלמו אותן, או סמנו שתשלימו אחר כך.",
    price: "מחיר מבוקש (₪)",
    priceHint: "אם עוד לא החלטתם, כתבו מחיר משוער. נוכל לדבר עליו.",
    priceMode: "גמישות במחיר",
    priceOpts: ["מחיר סופי", "גמיש", "פתוח להצעות"],
    region: "אזור",
    regionPh: "בחרו אזור",
    regionHint: "רק אזור כללי. לא צריך כתובת.",
    viewing: "מתי אפשר לראות את הרכב",
    viewingPh: "למשל: בערבים ובשישי בבוקר",
    reason: "סיבת מכירה",
    reasonPh: "למשל: עוברים לרכב גדול יותר",
    extras: "תוספות ואבזור",
    extrasPh: "למשל: מולטימדיה, מצלמת רוורס, גג נפתח",
    name: "שם",
    phone: "טלפון",
    phoneHint: "נשמר אצלנו בלבד ולא מועבר לרשת ההפצה.",
    phoneErr: "מספר טלפון לא תקין",
    consent: "אני מסכים/ה שפרטי הרכב והתמונות (בלי השם, הטלפון, מספר הרכב והמסמכים) יועברו לרשת ההפצה של The_brokers ויוצגו בקטלוג הרכבים באתר.",
    consentErr: "כדי להמשיך צריך לאשר את העברת פרטי הרכב.",
    termsA: "קראתי ואני מאשר/ת את ",
    termsLink: "התקנון ומדיניות הפרטיות",
    termsErr: "כדי להמשיך צריך לאשר את התקנון.",
    uploading: (i: number, n: number) => `מעלים תמונות… ${i} מתוך ${n}`,
    photoFailed: (s: string) => `תמונה לא עלתה: ${s}`,
    slots: [
      { key: "front", label: "חזית", hint: "מלפנים, בזווית קלה", required: true },
      { key: "back", label: "אחור", hint: "מאחור, בזווית קלה", required: true },
      { key: "right", label: "צד ימין", required: true },
      { key: "left", label: "צד שמאל", required: true },
      { key: "interior", label: "פנים קדמי", hint: "הגה, מושבים ולוח מחוונים", required: true },
      { key: "dash", label: "לוח שעונים", hint: "כשהרכב מונע, שהקילומטראז' ייראה", required: true },
      { key: "rear_seats", label: "מושב אחורי" },
      { key: "trunk", label: "תא מטען" },
      { key: "engine", label: "מנוע" },
      { key: "tires", label: "צמיגים" },
      { key: "damage", label: "שריטות או נזק", hint: "אם יש. עדיף לראות מראש." },
    ] as PhotoSlot[],
    termsPath: "/terms/",
  },
  en: {
    form: "Sell your car form",
    optional: "(optional)",
    req: "Required",
    progressNote: "The more you fill in, the better we can present your car and the fewer questions you'll get on the phone.",
    s1: "The car",
    s2: "Condition and ownership",
    s3: "Photos",
    s3b: "Documents",
    s4: "Price and availability",
    s5: "Contact and approval",
    trimHint: "e.g. Premium, Executive. If you don't know, write 'unknown'.",
    inspection: "Will you allow a full (100%) inspection at a garage of the buyer's choice?",
    inspectionOpts: ["Yes, any garage", "Yes, by appointment", "No"],
    inspectionHint: "Serious buyers almost always ask for an inspection. Agreeing upfront shortens the deal a lot.",
    pro: "Details a professional buyer asks about (optional, but very helpful)",
    importType: "Import type",
    importOpts: ["Official importer", "Parallel import", "Personal import", "Unknown"],
    engineCc: "Engine size (cc)",
    firstRoad: "First registration (month/year)",
    prevOwnership: "Previous ownership",
    prevOwnOpts: ["Private only", "Was leasing", "Was rental", "Was company", "Unknown"],
    chassis: "Chassis damage",
    chassisOpts: ["None", "Yes", "Unknown"],
    airbags: "Have airbags deployed",
    airbagsOpts: ["No", "Yes", "Unknown"],
    lastServiceKm: "Last service at (km)",
    timingBelt: "Timing belt or chain",
    timingOpts: ["Replaced", "Not due yet", "Chain, not relevant", "Unknown"],
    tiresState: "Tyre condition",
    tiresOpts: ["New", "Good", "Will need replacing soon"],
    batteryHealth: "Battery health (EV/hybrid), e.g. 92%",
    warranty: "Importer warranty valid until",
    smoking: "Smoked in",
    smokingOpts: ["No", "Yes"],
    parking: "Where the car is parked",
    parkingOpts: ["Covered parking", "Open parking", "Street"],
    recalls: "Recalls",
    recallsOpts: ["Done", "None", "Unknown"],
    docsLead: "Have documents? Upload them here as photos or PDF. Organised documents increase buyer trust and the chance of a quick deal. This step is optional.",
    docs: [
      { key: "test", label: "Annual test and vehicle licence", hint: "Photo of the vehicle licence or test certificate. You can cover your ID number before taking the photo." },
      { key: "service", label: "Service history", hint: "Service book, garage invoices or a screenshot from the importer's app." },
      { key: "inspection", label: "Previous inspection report", hint: "If the car was inspected recently." },
      { key: "tires", label: "Tyres and repairs", hint: "Invoices for tyres, brakes, battery or other repairs." },
      { key: "other", label: "Other documents" },
    ] as DocCategory[],
    levi: "Not sure about the price? Check the Levi Yitzhak price list",
    leviSr: "(opens an external site)",
    docsUploading: (i: number, n: number) => `Uploading documents… ${i} of ${n}`,
    plate: "Plate number",
    plateHint: "Optional, but saves typing: we'll fill in make, model, year and test date from the Ministry of Transport database.",
    plateBtn: "Fill in automatically",
    plateBusy: "Searching…",
    plateFound: (s: string) => `Found: ${s}. Check the details and correct them if needed.`,
    plateNotFound: "We couldn't find this number. You can fill in the details manually.",
    plateError: "The database is unavailable right now. You can fill in the details manually.",
    make: "Make",
    makePh: "e.g. Toyota",
    model: "Model",
    modelPh: "e.g. Corolla",
    year: "Year",
    yearPh: "Choose a year",
    trim: "Trim level",
    engine: "Engine type",
    engines: ["Petrol", "Hybrid", "Plug-in", "Electric", "Diesel"],
    gearbox: "Gearbox",
    gearboxes: ["Automatic", "Manual"],
    color: "Colour",
    km: "Mileage (km)",
    kmHint: "A rounded number is fine, e.g. 85000",
    hands: "Previous owners",
    handsOpts: ["1", "2", "3", "4", "5+"],
    ownership: "Current ownership type",
    ownershipOpts: ["Private", "Leasing", "Rental", "Company", "Other"],
    test: "Annual test valid until",
    testPh: "e.g. 03/2027",
    service: "Service history",
    serviceOpts: ["Dealer / complete", "Private garage", "Partial", "Unknown"],
    serviceNote: "Short note on servicing",
    serviceNotePh: "e.g. 90,000 km service done two months ago",
    acc: "Accidents and paintwork",
    accOpts: ["None", "Minor paintwork", "Minor accident", "Major accident", "Unknown"],
    accHint: "This is your own statement. A serious buyer will inspect the car anyway, so it's better to be upfront.",
    accNote: "Short details",
    lien: "Lien on the car",
    lienOpts: ["None", "Yes", "Not sure"],
    lienHint: "For example a loan secured on the car. It affects the ownership transfer.",
    issues: "Known faults or issues",
    issuesPh: "e.g. engine light, weak A/C. If none, write 'none'.",
    keys: "Number of keys",
    keysOpts: ["1", "2", "3+"],
    photosLead: "Six required photos help buyers decide quickly and save you many questions. You can shoot them straight from your phone. Photos are resized automatically.",
    photosLater: "I don't have the car with me right now. I'll add the photos later through my personal link.",
    photosMissingErr: "Some required photos are missing. Add them, or tick that you'll add them later.",
    price: "Asking price (ILS)",
    priceHint: "If you haven't decided, enter an estimate. We can talk it through.",
    priceMode: "Price flexibility",
    priceOpts: ["Final price", "Negotiable", "Open to offers"],
    region: "Area",
    regionPh: "Choose an area",
    regionHint: "General area only. No address needed.",
    viewing: "When can the car be viewed",
    viewingPh: "e.g. evenings and Friday mornings",
    reason: "Reason for selling",
    reasonPh: "e.g. moving to a bigger car",
    extras: "Extras and equipment",
    extrasPh: "e.g. multimedia, reverse camera, sunroof",
    name: "Name",
    phone: "Phone",
    phoneHint: "Kept by us only and never shared with the distribution network.",
    phoneErr: "Invalid phone number",
    consent: "I agree that the car details and photos (without my name, phone, plate number and documents) may be shared with The_brokers' distribution network and shown in the website's car catalogue.",
    consentErr: "Please confirm sharing the car details to continue.",
    termsA: "I have read and accept the ",
    termsLink: "terms and privacy policy",
    termsErr: "Please accept the terms to continue.",
    uploading: (i: number, n: number) => `Uploading photos… ${i} of ${n}`,
    photoFailed: (s: string) => `A photo failed to upload: ${s}`,
    slots: [
      { key: "front", label: "Front", hint: "From the front, at a slight angle", required: true },
      { key: "back", label: "Back", hint: "From the back, at a slight angle", required: true },
      { key: "right", label: "Right side", required: true },
      { key: "left", label: "Left side", required: true },
      { key: "interior", label: "Front interior", hint: "Steering wheel, seats and dashboard", required: true },
      { key: "dash", label: "Instrument cluster", hint: "Engine on, with the mileage visible", required: true },
      { key: "rear_seats", label: "Rear seats" },
      { key: "trunk", label: "Boot" },
      { key: "engine", label: "Engine" },
      { key: "tires", label: "Tyres" },
      { key: "damage", label: "Scratches or damage", hint: "If any. Better to show upfront." },
    ] as PhotoSlot[],
    termsPath: "/terms/",
  },
};

const OPTIONAL_KEYS = ["plate", "engine", "gearbox", "serviceNote", "accidentsNote", "issues", "keys", "priceMode", "viewing", "reason", "extras",
  "importType", "engineCc", "firstRoad", "prevOwnership", "chassis", "airbags", "lastServiceKm", "timingBelt", "tiresState", "smoking", "parking", "recalls"] as const;
const REQUIRED_KEYS = ["make", "model", "year", "trim", "color", "km", "hands", "ownership", "testUntil", "service", "accidents", "lien", "inspection", "price", "region", "name", "phone"] as const;
const LEVI_URL = "https://levi-itzhak.co.il/%D7%A4%D7%A8%D7%98%D7%99%D7%95%D7%AA";

export function SellerForm({ lang = "he" }: { lang?: Lang }) {
  const t = L[lang];
  const reqStr = (max: number) => z.string().trim().min(1, t.req).max(max);
  const reqChoice = z.string().nullish().refine((v) => !!v, t.req);
  const schema = z.object({
    plate: z.string().max(12).optional(),
    make: reqStr(40),
    model: reqStr(60),
    year: reqStr(4),
    trim: reqStr(60),
    engine: z.string().nullish(),
    gearbox: z.string().nullish(),
    color: reqStr(30),
    km: reqStr(12),
    hands: reqChoice,
    ownership: reqChoice,
    testUntil: reqStr(20),
    service: reqChoice,
    serviceNote: z.string().max(200).optional(),
    accidents: reqChoice,
    accidentsNote: z.string().max(200).optional(),
    lien: reqChoice,
    inspection: reqChoice,
    importType: z.string().nullish(),
    engineCc: z.string().max(6).optional(),
    firstRoad: z.string().max(10).optional(),
    prevOwnership: z.string().nullish(),
    chassis: z.string().nullish(),
    airbags: z.string().nullish(),
    lastServiceKm: z.string().max(10).optional(),
    timingBelt: z.string().nullish(),
    tiresState: z.string().nullish(),
    batteryHealth: z.string().max(10).optional(),
    warranty: z.string().max(10).optional(),
    smoking: z.string().nullish(),
    parking: z.string().nullish(),
    recalls: z.string().nullish(),
    issues: z.string().max(300).optional(),
    keys: z.string().nullish(),
    price: reqStr(12),
    priceMode: z.string().nullish(),
    region: reqChoice,
    viewing: z.string().max(100).optional(),
    reason: z.string().max(200).optional(),
    extras: z.string().max(300).optional(),
    name: reqStr(60),
    phone: z.string().trim().refine(isIsraeliPhone, t.phoneErr),
    photosLater: z.boolean().optional(),
    consent: z.boolean().refine((v) => v, t.consentErr),
    terms: z.boolean().refine((v) => v, t.termsErr),
    website: z.string().optional(),
  });
  type Values = z.infer<typeof schema>;

  const form = useForm<Values>({
    resolver: zodResolver(schema),
    mode: "onChange",
    defaultValues: { consent: false, terms: false, photosLater: false },
  });
  const { register, formState: { errors }, trigger, getValues, watch, setValue } = form;
  useSessionDraft(`tb-seller2-${lang}`, form);
  const o = t.optional;
  const opts = (arr: readonly string[]) => arr.map((v) => ({ value: v, label: v }));

  const [photos, setPhotos] = useState<PhotoMap>({});
  const [docs, setDocs] = useState<DocMap>({});
  const uploadedDocs = useRef<Set<File>>(new Set());
  const [photoErr, setPhotoErr] = useState(false);
  const [plateMsg, setPlateMsg] = useState("");
  const [plateBusy, setPlateBusy] = useState(false);
  const saved = useRef<SaveResult | null>(null);
  const uploaded = useRef<Map<string, File>>(new Map());

  const values = watch();
  const required = t.slots.filter((s) => s.required);
  const filled = (k: string) => {
    const v = (values as Record<string, unknown>)[k];
    return typeof v === "string" ? v.trim().length > 0 : !!v;
  };
  const photoCount = t.slots.filter((s) => photos[s.key]).length;
  const docCats = t.docs.filter((c) => (docs[c.key] || []).length > 0).length;
  const total = REQUIRED_KEYS.length + OPTIONAL_KEYS.length + t.slots.length + 3;
  const done = REQUIRED_KEYS.filter(filled).length + OPTIONAL_KEYS.filter(filled).length + photoCount + Math.min(3, docCats);
  const progress = Math.min(1, done / total);

  async function fillFromPlate() {
    const plate = getValues("plate") || "";
    setPlateBusy(true);
    setPlateMsg("");
    try {
      const info = await lookupPlate(plate);
      if (!info) {
        setPlateMsg(t.plateNotFound);
        return;
      }
      const set = (k: keyof Values, v: string) => { if (v) setValue(k, v as never, { shouldValidate: true, shouldDirty: true }); };
      set("make", info.make);
      set("model", info.model);
      set("year", info.year);
      set("trim", info.trim);
      set("color", info.color);
      set("testUntil", info.testUntil);
      set("firstRoad", info.firstRoad);
      const own = t.ownershipOpts.find((x) => info.ownership.includes(x)) || (lang === "he" ? "" : "");
      if (own) set("ownership", own);
      const fuelMap: Record<string, string> = lang === "he"
        ? { "בנזין": "בנזין", "דיזל": "דיזל", "חשמל": "חשמלי", "היברידי": "היברידי", "חשמל/בנזין": "היברידי" }
        : { "בנזין": "Petrol", "דיזל": "Diesel", "חשמל": "Electric", "היברידי": "Hybrid", "חשמל/בנזין": "Hybrid" };
      if (fuelMap[info.fuel]) set("engine", fuelMap[info.fuel]);
      setPlateMsg(t.plateFound([info.make, info.model, info.year].filter(Boolean).join(" ")));
    } catch {
      setPlateMsg(t.plateError);
    } finally {
      setPlateBusy(false);
    }
  }

  const stepFields: (keyof Values)[][] = [
    ["make", "model", "year", "trim", "color"],
    ["km", "hands", "ownership", "testUntil", "service", "accidents", "lien", "inspection"],
    [],
    [],
    ["price", "region"],
    ["name", "phone", "consent", "terms"],
  ];

  async function validateStep(i: number) {
    if (i === 2) {
      const missing = required.some((s) => !photos[s.key]);
      if (missing && !getValues("photosLater")) {
        setPhotoErr(true);
        return false;
      }
      setPhotoErr(false);
      return true;
    }
    return stepFields[i]?.length ? trigger(stepFields[i], { shouldFocus: true }) : true;
  }

  function missingPhotoLabels() {
    return required.filter((s) => !photos[s.key]).map((s) => s.label);
  }

  async function submit(onStatus: (s: string) => void): Promise<SubmitOutcome> {
    const v = getValues();
    const { name, phone, website, consent, terms, ...rest } = v;
    void consent; void terms;
    const data = { ...rest, missingPhotos: missingPhotoLabels(), consent: true };
    const res = await saveOrUpdate(saved.current, "seller", lang, name, phone, data, website || "");
    saved.current = res;
    const queue = t.slots.filter((s) => photos[s.key] && uploaded.current.get(s.key) !== photos[s.key]);
    let done = 0;
    onStatus(t.uploading(0, queue.length));
    await runPool(queue, 3, async (s) => {
      try {
        const blob = await prepareUpload(photos[s.key]!);
        await uploadPhoto(res.id, res.token, s.key, blob);
        uploaded.current.set(s.key, photos[s.key]!);
      } catch {
        /* ממשיכים; המשתמש יוכל להשלים דרך הקישור האישי */
      }
      onStatus(t.uploading(++done, queue.length));
    });
    const docQueue = t.docs.flatMap((c) => (docs[c.key] || []).filter((f) => !uploadedDocs.current.has(f)).map((f) => ({ c, f })));
    let docsDone = 0;
    await runPool(docQueue, 3, async (item) => {
      try {
        const blob = await prepareUpload(item.f);
        await uploadPhoto(res.id, res.token, `doc_${item.c.key}`, blob);
        uploadedDocs.current.add(item.f);
      } catch {
        /* ממשיכים; אפשר להשלים דרך הקישור האישי */
      }
      onStatus(t.docsUploading(++docsDone, docQueue.length));
    });
    return {
      saved: { ref: res.ref, photos: uploaded.current.size, docs: uploadedDocs.current.size, missingPhotos: missingPhotoLabels() },
      link: myLink(res.id, res.token, lang),
    };
  }

  return (
    <FormShell
      lang={lang}
      formLabel={t.form}
      canSend
      progress={progress}
      progressNote={t.progressNote}
      validateStep={validateStep}
      submit={submit}
      buildMessage={(s) => buildSellerMessage(getValues(), lang, s)}
      steps={[
        {
          title: t.s1,
          content: (
            <>
              <div>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                  <div className="flex-1">
                    <TextField label={t.plate} optionalLabel={o} hint={t.plateHint} inputMode="numeric" autoComplete="off" reg={register("plate")} />
                  </div>
                  <button type="button" onClick={fillFromPlate} disabled={plateBusy} className={btnClass("outline", "sm:mb-7")}>
                    {plateBusy ? t.plateBusy : t.plateBtn}
                  </button>
                </div>
                <p className="field-hint" role="status" aria-live="polite">{plateMsg}</p>
              </div>
              <datalist id={`makes-${lang}`}>
                {(lang === "he" ? makes : makesEn).map((m) => <option key={m} value={m} />)}
              </datalist>
              <div className="grid gap-6 md:grid-cols-2">
                <TextField label={t.make} placeholder={t.makePh} list={`makes-${lang}`} autoComplete="off" reg={register("make")} error={errors.make} />
                <TextField label={t.model} placeholder={t.modelPh} autoComplete="off" reg={register("model")} error={errors.model} />
                <SelectField label={t.year} placeholder={t.yearPh} options={years()} reg={register("year")} error={errors.year} />
                <TextField label={t.trim} hint={t.trimHint} autoComplete="off" reg={register("trim")} error={errors.trim} />
              </div>
              <RadioGroup legend={t.engine} optionalLabel={o} options={opts(t.engines)} reg={register("engine")} />
              <RadioGroup legend={t.gearbox} optionalLabel={o} options={opts(t.gearboxes)} reg={register("gearbox")} />
              <TextField label={t.color} autoComplete="off" reg={register("color")} error={errors.color} />
            </>
          ),
        },
        {
          title: t.s2,
          content: (
            <>
              <div className="grid gap-6 md:grid-cols-2">
                <TextField label={t.km} hint={t.kmHint} inputMode="numeric" autoComplete="off" reg={register("km")} error={errors.km} />
                <TextField label={t.test} placeholder={t.testPh} autoComplete="off" reg={register("testUntil")} error={errors.testUntil} />
              </div>
              <RequiredRadio legend={t.hands} options={opts(t.handsOpts)} reg={register("hands")} error={errors.hands} />
              <RequiredRadio legend={t.ownership} options={opts(t.ownershipOpts)} reg={register("ownership")} error={errors.ownership} />
              <RequiredRadio legend={t.service} options={opts(t.serviceOpts)} reg={register("service")} error={errors.service} />
              <TextField label={t.serviceNote} optionalLabel={o} placeholder={t.serviceNotePh} autoComplete="off" reg={register("serviceNote")} />
              <RequiredRadio legend={t.acc} hint={t.accHint} options={opts(t.accOpts)} reg={register("accidents")} error={errors.accidents} />
              <TextField label={t.accNote} optionalLabel={o} autoComplete="off" reg={register("accidentsNote")} />
              <RequiredRadio legend={t.lien} hint={t.lienHint} options={opts(t.lienOpts)} reg={register("lien")} error={errors.lien} />
              <RequiredRadio legend={t.inspection} hint={t.inspectionHint} options={opts(t.inspectionOpts)} reg={register("inspection")} error={errors.inspection} />
              <TextField label={t.issues} optionalLabel={o} placeholder={t.issuesPh} autoComplete="off" reg={register("issues")} />
              <RadioGroup legend={t.keys} optionalLabel={o} options={opts(t.keysOpts)} reg={register("keys")} />
              <section aria-labelledby="pro-h" className="grid gap-6 border-t border-line pt-6">
                <h4 id="pro-h" className="text-lg font-semibold">{t.pro}</h4>
                <RadioGroup legend={t.importType} optionalLabel={o} options={opts(t.importOpts)} reg={register("importType")} />
                <div className="grid gap-6 md:grid-cols-2">
                  <TextField label={t.engineCc} optionalLabel={o} inputMode="numeric" autoComplete="off" reg={register("engineCc")} />
                  <TextField label={t.firstRoad} optionalLabel={o} autoComplete="off" reg={register("firstRoad")} />
                  <TextField label={t.lastServiceKm} optionalLabel={o} inputMode="numeric" autoComplete="off" reg={register("lastServiceKm")} />
                  <TextField label={t.warranty} optionalLabel={o} placeholder="MM/YYYY" autoComplete="off" reg={register("warranty")} />
                  <TextField label={t.batteryHealth} optionalLabel={o} autoComplete="off" reg={register("batteryHealth")} />
                </div>
                <RadioGroup legend={t.prevOwnership} optionalLabel={o} options={opts(t.prevOwnOpts)} reg={register("prevOwnership")} />
                <RadioGroup legend={t.chassis} optionalLabel={o} options={opts(t.chassisOpts)} reg={register("chassis")} />
                <RadioGroup legend={t.airbags} optionalLabel={o} options={opts(t.airbagsOpts)} reg={register("airbags")} />
                <RadioGroup legend={t.timingBelt} optionalLabel={o} options={opts(t.timingOpts)} reg={register("timingBelt")} />
                <RadioGroup legend={t.tiresState} optionalLabel={o} options={opts(t.tiresOpts)} reg={register("tiresState")} />
                <RadioGroup legend={t.recalls} optionalLabel={o} options={opts(t.recallsOpts)} reg={register("recalls")} />
                <RadioGroup legend={t.smoking} optionalLabel={o} options={opts(t.smokingOpts)} reg={register("smoking")} />
                <RadioGroup legend={t.parking} optionalLabel={o} options={opts(t.parkingOpts)} reg={register("parking")} />
              </section>
            </>
          ),
        },
        {
          title: t.s3,
          content: (
            <>
              <p className="text-muted">{t.photosLead}</p>
              <PhotoSlots slots={t.slots} value={photos} onChange={(v) => { setPhotos(v); setPhotoErr(false); }} lang={lang} showErrors={photoErr} />
              <CheckboxField label={t.photosLater} reg={register("photosLater", { onChange: () => setPhotoErr(false) })} />
              {photoErr && <p className="field-error" role="alert">{t.photosMissingErr}</p>}
            </>
          ),
        },
        {
          title: t.s3b,
          skippable: true,
          content: (
            <>
              <p className="text-muted">{t.docsLead}</p>
              <DocUploads categories={t.docs} value={docs} onChange={setDocs} lang={lang} />
            </>
          ),
        },
        {
          title: t.s4,
          content: (
            <>
              <TextField label={t.price} hint={t.priceHint} inputMode="numeric" autoComplete="off" reg={register("price")} error={errors.price} />
              <p className="-mt-3 text-sm">
                <a href={LEVI_URL} target="_blank" rel="noopener noreferrer" className="underline decoration-gold underline-offset-4">{t.levi}</a>
                <span className="sr-only"> {t.leviSr}</span>
              </p>
              <RadioGroup legend={t.priceMode} optionalLabel={o} options={opts(t.priceOpts)} reg={register("priceMode")} />
              <SelectField label={t.region} hint={t.regionHint} placeholder={t.regionPh} options={regions(lang)} reg={register("region")} error={errors.region} />
              <TextField label={t.viewing} optionalLabel={o} placeholder={t.viewingPh} autoComplete="off" reg={register("viewing")} />
              <TextField label={t.reason} optionalLabel={o} placeholder={t.reasonPh} autoComplete="off" reg={register("reason")} />
              <TextField label={t.extras} optionalLabel={o} placeholder={t.extrasPh} autoComplete="off" reg={register("extras")} />
            </>
          ),
        },
        {
          title: t.s5,
          content: (
            <>
              <div className="grid gap-6 md:grid-cols-2">
                <TextField label={t.name} autoComplete="name" reg={register("name")} error={errors.name} />
                <TextField label={t.phone} hint={t.phoneHint} type="tel" inputMode="tel" autoComplete="tel" dir="ltr" reg={register("phone")} error={errors.phone} />
              </div>
              <div className="hidden" aria-hidden="true">
                <label>Website<input tabIndex={-1} autoComplete="off" {...register("website")} /></label>
              </div>
              <CheckboxField label={t.consent} reg={register("consent")} error={errors.consent} />
              <CheckboxField label={t.termsA} reg={register("terms")} error={errors.terms}>
                <a href={(lang === "en" ? "" : "") + t.termsPath} target="_blank" rel="noopener" className="underline decoration-gold underline-offset-4">{t.termsLink}</a>
              </CheckboxField>
            </>
          ),
        },
      ]}
    />
  );
}
