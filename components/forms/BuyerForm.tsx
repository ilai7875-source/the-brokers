"use client";

import { useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { FormShell, type SubmitOutcome } from "./FormShell";
import { TextField, SelectField, RadioGroup, CheckboxField, CheckboxGroup, RequiredRadio } from "./fields";
import { regions, years } from "./data";
import { buildBuyerMessage, isIsraeliPhone, type Lang } from "@/lib/whatsapp";
import { myLink, saveOrUpdate, type SaveResult } from "@/lib/api";
import { useSessionDraft } from "./useSessionDraft";

const L = {
  he: {
    form: "שאלון איתור רכב",
    optional: "(רשות)",
    req: "שדה חובה",
    progressNote: "ככל שהשאלון מלא יותר, נציע לכם רק רכבים שבאמת מתאימים, בלי סבבי שאלות.",
    s1: "מה אתם מחפשים",
    s2: "העדפות לרכב",
    s3: "תזמון ופרטים נוספים",
    s4: "פרטי קשר ואישור",
    models: "דגם או דגמים",
    modelsPh: "למשל: מאזדה 3, קיה ספורטאז'",
    open: "פתוח/ה גם להצעות של דגמים אחרים",
    carType: "סוג רכב",
    carTypes: ["משפחתי", "קטן / עירוני", "ג'יפון / SUV", "7 מקומות", "מנהלים", "מסחרי"],
    budgetMin: "תקציב מינימלי (₪)",
    budgetMax: "תקציב מקסימלי (₪)",
    minYear: "שנתון: לא ישן משנת",
    minYearPh: "בחרו שנה",
    maxKm: "קילומטראז' מקסימלי",
    maxKmOpts: ["50,000", "80,000", "100,000", "150,000", "200,000", "לא משנה"],
    maxKmPh: "בחרו",
    maxHands: "יד מקסימלית",
    maxHandsOpts: ["1", "2", "3", "4", "לא משנה"],
    requests: "בקשות מיוחדות",
    requestOpts: ["רק מבעלים פרטיים (לא ממגרשים או סוחרים)", "בלי תאונות", "טיפולים מסודרים בלבד", "יד ראשונה מהיבואן", "חייב לאפשר בדיקה במכון", "בלי עבר של ליסינג או השכרה"],
    engine: "סוג מנוע",
    engines: ["בנזין", "היברידי", "פלאג-אין", "חשמלי", "דיזל", "לא משנה"],
    gearbox: "תיבת הילוכים",
    gearboxes: ["אוטומט", "ידני", "לא משנה"],
    exLeasing: "רכב שהיה בליסינג או בהשכרה",
    exLeasingOpts: ["מתאים לי", "רק פרטי", "לא משנה"],
    mustHave: "חובה ברכב",
    mustHaveOpts: ["מצלמת רוורס", "חיישני חניה", "CarPlay / Android Auto", "בקרת שיוט אדפטיבית", "גג נפתח", "מושבי עור", "וו גרירה", "כניסה והנעה ללא מפתח"],
    region: "אזור",
    regionPh: "בחרו אזור",
    timing: "מתי תרצו לקנות",
    timings: ["מיידי", "עד חודש", "עד 3 חודשים", "רק בודק/ת"],
    tradeIn: "יש לכם רכב למכור או להחליף",
    tradeInOpts: ["כן", "לא"],
    tradeInHint: "אם כן, נשמח לעזור גם במכירה. אפשר למלא גם את טופס המכירה.",
    financing: "צריכים מימון או הלוואה",
    financingOpts: ["כן", "אולי", "לא"],
    special: "בקשות פרטניות נוספות",
    specialPh: "למשל: צבע לבן בלבד, צריכת דלק נמוכה, עד 30 דקות נסיעה ממני",
    name: "שם",
    phone: "טלפון",
    phoneHint: "נשמר אצלנו בלבד ולא מועבר הלאה.",
    phoneErr: "מספר טלפון לא תקין",
    modelsReq: "כתבו לפחות דגם אחד, או סמנו שאתם פתוחים להצעות.",
    budgetReq: "כמה בערך אתם מוכנים להוציא?",
    termsA: "קראתי ואני מאשר/ת את ",
    termsLink: "התקנון ומדיניות הפרטיות",
    termsErr: "כדי להמשיך צריך לאשר את התקנון.",
  },
  en: {
    form: "Find a car questionnaire",
    optional: "(optional)",
    req: "Required",
    progressNote: "The more complete the questionnaire, the more precisely we can offer you only cars that fit, without rounds of questions.",
    s1: "What are you looking for",
    s2: "Car preferences",
    s3: "Timing and more",
    s4: "Contact and approval",
    models: "Model or models",
    modelsPh: "e.g. Mazda 3, Kia Sportage",
    open: "Also open to other suggestions",
    carType: "Car type",
    carTypes: ["Family", "Small / city", "SUV / crossover", "7 seats", "Executive", "Commercial"],
    budgetMin: "Minimum budget (ILS)",
    budgetMax: "Maximum budget (ILS)",
    minYear: "Year: not older than",
    minYearPh: "Choose a year",
    maxKm: "Maximum mileage (km)",
    maxKmOpts: ["50,000", "80,000", "100,000", "150,000", "200,000", "Any"],
    maxKmPh: "Choose",
    maxHands: "Max previous owners",
    maxHandsOpts: ["1", "2", "3", "4", "Any"],
    requests: "Special requests",
    requestOpts: ["Private owners only (no car lots or dealers)", "No accidents", "Full service history only", "First owner from the importer", "Must allow a garage inspection", "No leasing or rental history"],
    engine: "Engine type",
    engines: ["Petrol", "Hybrid", "Plug-in", "Electric", "Diesel", "Any"],
    gearbox: "Gearbox",
    gearboxes: ["Automatic", "Manual", "Any"],
    exLeasing: "Ex-leasing or rental car",
    exLeasingOpts: ["Fine with me", "Private only", "Any"],
    mustHave: "Must have",
    mustHaveOpts: ["Reverse camera", "Parking sensors", "CarPlay / Android Auto", "Adaptive cruise control", "Sunroof", "Leather seats", "Tow bar", "Keyless entry and start"],
    region: "Area",
    regionPh: "Choose an area",
    timing: "When do you want to buy",
    timings: ["Now", "Within a month", "Within 3 months", "Just looking"],
    tradeIn: "Do you have a car to sell or trade in",
    tradeInOpts: ["Yes", "No"],
    tradeInHint: "If so, we can help sell it too. You can also fill in the sell form.",
    financing: "Do you need financing or a loan",
    financingOpts: ["Yes", "Maybe", "No"],
    special: "Other specific requests",
    specialPh: "e.g. white only, low fuel consumption, within 30 minutes' drive",
    name: "Name",
    phone: "Phone",
    phoneHint: "Kept by us only and never shared.",
    phoneErr: "Invalid phone number",
    modelsReq: "Enter at least one model, or tick that you're open to suggestions.",
    budgetReq: "Roughly how much would you like to spend?",
    termsA: "I have read and accept the ",
    termsLink: "terms and privacy policy",
    termsErr: "Please accept the terms to continue.",
  },
};

const ALL_KEYS = ["models", "carType", "budgetMin", "budgetMax", "minYear", "maxKm", "maxHands", "engine", "gearbox", "exLeasing", "mustHave", "region", "timing", "tradeIn", "financing", "requests", "special", "name", "phone"];

export function BuyerForm({ lang = "he" }: { lang?: Lang }) {
  const t = L[lang];
  const reqChoice = z.string().nullish().refine((v) => !!v, t.req);
  const schema = z
    .object({
      models: z.string().max(200).optional(),
      openToSuggestions: z.boolean().optional(),
      carType: z.string().nullish(),
      budgetMin: z.string().max(12).optional(),
      budgetMax: z.string().trim().min(1, t.budgetReq).max(12),
      minYear: reqChoice,
      maxKm: reqChoice,
      maxHands: reqChoice,
      engine: z.string().nullish(),
      gearbox: z.string().nullish(),
      exLeasing: reqChoice,
      mustHave: z.union([z.array(z.string()), z.string(), z.boolean()]).nullish(),
      region: reqChoice,
      timing: reqChoice,
      tradeIn: z.string().nullish(),
      financing: reqChoice,
      requests: z.union([z.array(z.string()), z.string(), z.boolean()]).nullish(),
      special: z.string().max(300).optional(),
      name: z.string().trim().min(1, t.req).max(60),
      phone: z.string().trim().refine(isIsraeliPhone, t.phoneErr),
      terms: z.boolean().refine((v) => v, t.termsErr),
      website: z.string().optional(),
    })
    // בדיקה שתלויה בשני שדות. zod מריץ אותה רק כשכל השאר תקין, ולכן בודקים אותה גם ידנית בשלב הראשון (ראו validateStep)
    .superRefine((v, ctx) => {
      if (!v.models?.trim() && !v.openToSuggestions) ctx.addIssue({ code: "custom", path: ["models"], message: t.modelsReq });
    });
  type Values = z.infer<typeof schema>;

  const form = useForm<Values>({ resolver: zodResolver(schema), mode: "onChange", defaultValues: { terms: false } });
  const { register, formState: { errors }, trigger, getValues, watch, setError, clearErrors, setFocus } = form;
  useSessionDraft(`tb-buyer2-${lang}`, form);
  const o = t.optional;
  const opts = (arr: readonly string[]) => arr.map((v) => ({ value: v, label: v }));
  const saved = useRef<SaveResult | null>(null);

  const values = watch() as Record<string, unknown>;
  const filled = (k: string) => {
    const v = values[k];
    if (Array.isArray(v)) return v.length > 0;
    return typeof v === "string" ? v.trim().length > 0 : !!v;
  };
  const progress = ALL_KEYS.filter((k) => filled(k) || (k === "models" && !!values.openToSuggestions)).length / ALL_KEYS.length;

  const stepFields: (keyof Values)[][] = [["models", "budgetMax"], ["minYear", "maxKm", "maxHands", "exLeasing"], ["region", "timing", "financing"], ["name", "phone", "terms"]];
  const arr = (v: unknown) => (Array.isArray(v) ? v : typeof v === "string" ? [v] : []);

  async function submit(): Promise<SubmitOutcome> {
    const v = getValues();
    const { name, phone, website, terms, ...rest } = v;
    void terms;
    const res = await saveOrUpdate(saved.current, "buyer", lang, name, phone, { ...rest, mustHave: arr(rest.mustHave), requests: arr(rest.requests) }, website || "");
    saved.current = res;
    return { saved: { ref: res.ref }, link: myLink(res.id, res.token, lang) };
  }

  return (
    <FormShell
      lang={lang}
      formLabel={t.form}
      canSend
      progress={progress}
      progressNote={t.progressNote}
      validateStep={async (i) => {
        if (i === 0) {
          const v = getValues();
          const modelsOk = !!v.models?.trim() || !!v.openToSuggestions;
          const budgetOk = await trigger("budgetMax");
          if (!modelsOk) {
            setError("models", { type: "custom", message: t.modelsReq });
            setFocus("models");
          } else clearErrors("models");
          if (modelsOk && !budgetOk) setFocus("budgetMax");
          return modelsOk && budgetOk;
        }
        return stepFields[i]?.length ? trigger(stepFields[i], { shouldFocus: true }) : true;
      }}
      submit={submit}
      buildMessage={(s) => {
        const v = getValues();
        return buildBuyerMessage({ ...v, mustHave: arr(v.mustHave), requests: arr(v.requests) }, lang, s);
      }}
      steps={[
        {
          title: t.s1,
          content: (
            <>
              <TextField label={t.models} placeholder={t.modelsPh} autoComplete="off" reg={register("models")} error={errors.models} />
              <CheckboxField label={t.open} reg={register("openToSuggestions", { onChange: () => clearErrors("models") })} />
              <RadioGroup legend={t.carType} optionalLabel={o} options={opts(t.carTypes)} reg={register("carType")} />
              <div className="grid gap-6 md:grid-cols-2">
                <TextField label={t.budgetMin} optionalLabel={o} inputMode="numeric" autoComplete="off" reg={register("budgetMin")} />
                <TextField label={t.budgetMax} inputMode="numeric" autoComplete="off" reg={register("budgetMax")} error={errors.budgetMax} />
              </div>
            </>
          ),
        },
        {
          title: t.s2,
          content: (
            <>
              <div className="grid gap-6 md:grid-cols-2">
                <SelectField label={t.minYear} placeholder={t.minYearPh} options={years(20)} reg={register("minYear")} error={errors.minYear} />
                <SelectField label={t.maxKm} placeholder={t.maxKmPh} options={opts(t.maxKmOpts)} reg={register("maxKm")} error={errors.maxKm} />
              </div>
              <RequiredRadio legend={t.maxHands} options={opts(t.maxHandsOpts)} reg={register("maxHands")} error={errors.maxHands} />
              <RadioGroup legend={t.engine} optionalLabel={o} options={opts(t.engines)} reg={register("engine")} />
              <RadioGroup legend={t.gearbox} optionalLabel={o} options={opts(t.gearboxes)} reg={register("gearbox")} />
              <RequiredRadio legend={t.exLeasing} options={opts(t.exLeasingOpts)} reg={register("exLeasing")} error={errors.exLeasing} />
              <CheckboxGroup legend={t.mustHave} optionalLabel={o} options={opts(t.mustHaveOpts)} reg={register("mustHave")} />
            </>
          ),
        },
        {
          title: t.s3,
          content: (
            <>
              <SelectField label={t.region} placeholder={t.regionPh} options={regions(lang, true)} reg={register("region")} error={errors.region} />
              <RequiredRadio legend={t.timing} options={opts(t.timings)} reg={register("timing")} error={errors.timing} />
              <RadioGroup legend={t.tradeIn} optionalLabel={o} hint={t.tradeInHint} options={opts(t.tradeInOpts)} reg={register("tradeIn")} />
              <RequiredRadio legend={t.financing} options={opts(t.financingOpts)} reg={register("financing")} error={errors.financing} />
              <CheckboxGroup legend={t.requests} optionalLabel={o} options={opts(t.requestOpts)} reg={register("requests")} />
              <TextField label={t.special} optionalLabel={o} placeholder={t.specialPh} autoComplete="off" reg={register("special")} />
            </>
          ),
        },
        {
          title: t.s4,
          content: (
            <>
              <div className="grid gap-6 md:grid-cols-2">
                <TextField label={t.name} autoComplete="name" reg={register("name")} error={errors.name} />
                <TextField label={t.phone} hint={t.phoneHint} type="tel" inputMode="tel" autoComplete="tel" dir="ltr" reg={register("phone")} error={errors.phone} />
              </div>
              <div className="hidden" aria-hidden="true">
                <label>Website<input tabIndex={-1} autoComplete="off" {...register("website")} /></label>
              </div>
              <CheckboxField label={t.termsA} reg={register("terms")} error={errors.terms}>
                <a href="/terms/" target="_blank" rel="noopener" className="underline decoration-gold underline-offset-4">{t.termsLink}</a>
              </CheckboxField>
            </>
          ),
        },
      ]}
    />
  );
}
