"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { FormShell } from "./FormShell";
import { TextField, SelectField, RadioGroup, CheckboxField } from "./fields";
import { makes, makesEn, regions, years } from "./data";
import { buildSellerMessage, type Lang } from "@/lib/whatsapp";
import { useSessionDraft } from "./useSessionDraft";

const L = {
  he: {
    form: "טופס מכירת רכב",
    optional: "(לא חובה)",
    s1: "פרטי הרכב",
    s2: "מצב הרכב",
    s3: "מחיר ואזור",
    s4: "תוספות ופרטים",
    make: "יצרן",
    makePh: "למשל: טויוטה",
    model: "דגם",
    modelPh: "למשל: קורולה",
    year: "שנתון",
    yearPh: "בחרו שנה",
    trim: "רמת גימור",
    km: "קילומטראז'",
    kmHint: "מספר מעוגל מספיק",
    hands: "מספר ידיים",
    handsOpts: ["1", "2", "3", "4", "5+", "לא יודע"],
    test: "טסט בתוקף עד",
    testPh: "למשל: 03/2027",
    service: "טיפולים",
    serviceOpts: [["full", "מסודרים / במוסך מורשה"], ["partial", "חלקיים"], ["unknown", "לא ידוע"]],
    serviceNote: "פירוט קצר על הטיפולים",
    acc: "תאונות ותיקוני צבע",
    accOpts: [["none", "אין"], ["yes", "יש"], ["unknown", "לא ידוע"]],
    accHint: "המידע נמסר כהצהרה שלכם, ולא כנתון שנבדק.",
    accNote: "פירוט קצר",
    price: "מחיר מבוקש (₪)",
    priceMode: "גמישות במחיר",
    priceOpts: [["fixed", "מחיר סופי"], ["flexible", "גמיש"], ["undecided", "עוד לא החלטתי"]],
    region: "אזור",
    regionPh: "בחרו אזור",
    regionHint: "רק אזור כללי. לא צריך כתובת.",
    extras: "תוספות ואבזור",
    extrasPh: "למשל: מולטימדיה, מצלמת רוורס, גג נפתח",
    name: "שם פרטי",
    nameHint: "כדי שנדע איך לפנות אליכם.",
    consent: "אני מסכים/ה שפרטי הרכב (ללא השם והטלפון שלי) יועברו לרשת ההפצה של The_brokers.",
    consentErr: "כדי לשלוח צריך לאשר את העברת פרטי הרכב.",
    photosTitle: "תמונות: מצרפים בצ'אט אחרי שהוא נפתח",
    photosList: "חזית, אחור, שני הצדדים, תא הנוסעים מלפנים ומאחור, ולוח השעונים כשהרכב מונע.",
    req: "שדה חובה",
  },
  en: {
    form: "Sell your car form",
    optional: "(optional)",
    s1: "The car",
    s2: "Condition",
    s3: "Price and area",
    s4: "Extras and details",
    make: "Make",
    makePh: "e.g. Toyota",
    model: "Model",
    modelPh: "e.g. Corolla",
    year: "Year",
    yearPh: "Choose a year",
    trim: "Trim level",
    km: "Mileage (km)",
    kmHint: "A rounded number is fine",
    hands: "Number of owners",
    handsOpts: ["1", "2", "3", "4", "5+", "Not sure"],
    test: "Annual test valid until",
    testPh: "e.g. 03/2027",
    service: "Service history",
    serviceOpts: [["full", "Complete / dealer"], ["partial", "Partial"], ["unknown", "Unknown"]],
    serviceNote: "Short note on servicing",
    acc: "Accidents and paintwork",
    accOpts: [["none", "None"], ["yes", "Yes"], ["unknown", "Unknown"]],
    accHint: "This is your own statement, not verified information.",
    accNote: "Short details",
    price: "Asking price (ILS)",
    priceMode: "Price flexibility",
    priceOpts: [["fixed", "Final price"], ["flexible", "Negotiable"], ["undecided", "Not decided"]],
    region: "Area",
    regionPh: "Choose an area",
    regionHint: "General area only. No address needed.",
    extras: "Extras and equipment",
    extrasPh: "e.g. multimedia, reverse camera, sunroof",
    name: "First name",
    nameHint: "So we know how to address you.",
    consent: "I agree that the car details (without my name and phone) may be shared with The_brokers' distribution network.",
    consentErr: "Please confirm sharing the car details to continue.",
    photosTitle: "Photos: attach them in the chat once it opens",
    photosList: "Front, back, both sides, front and back interior, and the dashboard with the engine on.",
    req: "Required",
  },
};

export function SellerForm({ lang = "he" }: { lang?: Lang }) {
  const t = L[lang];
  const schema = z.object({
    make: z.string().trim().min(1, t.req).max(40),
    model: z.string().trim().min(1, t.req).max(60),
    year: z.string().min(1, t.req),
    trim: z.string().max(60).optional(),
    km: z.string().max(12).optional(),
    hands: z.string().nullish(),
    testUntil: z.string().max(20).optional(),
    service: z.enum(["", "full", "partial", "unknown"]).nullish(),
    serviceNote: z.string().max(200).optional(),
    accidents: z.enum(["", "none", "yes", "unknown"]).nullish(),
    accidentsNote: z.string().max(200).optional(),
    price: z.string().max(12).optional(),
    priceMode: z.enum(["", "fixed", "flexible", "undecided"]).nullish(),
    region: z.string().nullish(),
    extras: z.string().max(300).optional(),
    name: z.string().max(60).optional(),
    consent: z.boolean().refine((v) => v, t.consentErr),
  });
  type Values = z.infer<typeof schema>;

  const form = useForm<Values>({
    resolver: zodResolver(schema),
    mode: "onTouched",
    defaultValues: { consent: false },
  });
  const { register, formState: { errors }, trigger, getValues, watch } = form;
  useSessionDraft(`tb-seller-${lang}`, form);
  const consent = watch("consent");
  const o = t.optional;

  const stepFields: (keyof Values)[][] = [["make", "model", "year"], [], [], []];

  return (
    <FormShell
      lang={lang}
      formLabel={t.form}
      canSend={!!consent}
      validateStep={(i) => (stepFields[i]?.length ? trigger(stepFields[i], { shouldFocus: true }) : Promise.resolve(true))}
      buildMessage={() => buildSellerMessage(getValues(), lang)}
      previewExtra={
        <div className="grid gap-4 rounded-sm bg-paper p-5">
          <div>
            <p className="font-medium">{t.photosTitle}</p>
            <p className="mt-1 text-sm text-muted">{t.photosList}</p>
          </div>
          <CheckboxField label={t.consent} reg={register("consent")} error={errors.consent} />
        </div>
      }
      steps={[
        {
          title: t.s1,
          content: (
            <>
              <datalist id={`makes-${lang}`}>
                {(lang === "he" ? makes : makesEn).map((m) => <option key={m} value={m} />)}
              </datalist>
              <div className="grid gap-6 md:grid-cols-2">
                <TextField label={t.make} placeholder={t.makePh} list={`makes-${lang}`} autoComplete="off" reg={register("make")} error={errors.make} />
                <TextField label={t.model} placeholder={t.modelPh} autoComplete="off" reg={register("model")} error={errors.model} />
                <SelectField label={t.year} placeholder={t.yearPh} options={years()} reg={register("year")} error={errors.year} />
                <TextField label={t.trim} optionalLabel={o} autoComplete="off" reg={register("trim")} />
              </div>
            </>
          ),
        },
        {
          title: t.s2,
          skippable: true,
          content: (
            <>
              <div className="grid gap-6 md:grid-cols-2">
                <TextField label={t.km} optionalLabel={o} hint={t.kmHint} inputMode="numeric" autoComplete="off" reg={register("km")} />
                <TextField label={t.test} optionalLabel={o} placeholder={t.testPh} autoComplete="off" reg={register("testUntil")} />
              </div>
              <RadioGroup legend={t.hands} optionalLabel={o} options={t.handsOpts.map((h) => ({ value: h, label: h }))} reg={register("hands")} />
              <RadioGroup legend={t.service} optionalLabel={o} options={t.serviceOpts.map(([v, l]) => ({ value: v, label: l }))} reg={register("service")} />
              <TextField label={t.serviceNote} optionalLabel={o} autoComplete="off" reg={register("serviceNote")} />
              <RadioGroup legend={t.acc} optionalLabel={o} hint={t.accHint} options={t.accOpts.map(([v, l]) => ({ value: v, label: l }))} reg={register("accidents")} />
              <TextField label={t.accNote} optionalLabel={o} autoComplete="off" reg={register("accidentsNote")} />
            </>
          ),
        },
        {
          title: t.s3,
          skippable: true,
          content: (
            <>
              <TextField label={t.price} optionalLabel={o} inputMode="numeric" autoComplete="off" reg={register("price")} />
              <RadioGroup legend={t.priceMode} optionalLabel={o} options={t.priceOpts.map(([v, l]) => ({ value: v, label: l }))} reg={register("priceMode")} />
              <SelectField label={t.region} optionalLabel={o} hint={t.regionHint} placeholder={t.regionPh} options={regions(lang)} reg={register("region")} />
            </>
          ),
        },
        {
          title: t.s4,
          skippable: true,
          content: (
            <>
              <TextField label={t.extras} optionalLabel={o} placeholder={t.extrasPh} autoComplete="off" reg={register("extras")} />
              <TextField label={t.name} optionalLabel={o} hint={t.nameHint} autoComplete="given-name" reg={register("name")} />
            </>
          ),
        },
      ]}
    />
  );
}
