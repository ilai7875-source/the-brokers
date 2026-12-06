"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { FormShell } from "./FormShell";
import { TextField, SelectField, RadioGroup, CheckboxField } from "./fields";
import { regions, years } from "./data";
import { buildBuyerMessage, type Lang } from "@/lib/whatsapp";
import { useSessionDraft } from "./useSessionDraft";

const L = {
  he: {
    form: "טופס איתור רכב",
    optional: "(לא חובה)",
    s1: "מה אתם מחפשים",
    s2: "העדפות",
    s3: "עוד כמה פרטים",
    models: "דגם או דגמים",
    modelsPh: "למשל: מאזדה 3, קיה ספורטאז'",
    open: "פתוח/ה גם להצעות של דגמים אחרים",
    carType: "סוג רכב",
    carTypes: ["משפחתי", "קטן / עירוני", "ג'יפון / SUV", "מנהלים", "מסחרי", "חשמלי"],
    budgetMin: "תקציב מינימלי (₪)",
    budgetMax: "תקציב מקסימלי (₪)",
    minYear: "שנתון מינימלי",
    minYearPh: "לא משנה",
    maxKm: "קילומטראז' מקסימלי",
    maxKmOpts: ["50,000", "80,000", "100,000", "150,000", "200,000"],
    maxKmPh: "לא משנה",
    engine: "מנוע",
    engines: ["בנזין", "היברידי", "פלאג-אין", "חשמלי", "דיזל", "לא משנה"],
    gearbox: "תיבת הילוכים",
    gearboxes: ["אוטומט", "ידני", "לא משנה"],
    region: "אזור",
    regionPh: "בחרו אזור",
    timing: "מתי תרצו לקנות",
    timings: ["מיידי", "עד חודש", "עד 3 חודשים", "רק בודק/ת"],
    special: "דרישות מיוחדות",
    specialPh: "למשל: 7 מקומות, וו גרירה, יד ראשונה בלבד",
    name: "שם פרטי",
    modelsReq: "כתבו לפחות דגם אחד, או סמנו שאתם פתוחים להצעות.",
    budgetReq: "כמה בערך אתם מוכנים להוציא?",
  },
  en: {
    form: "Find a car form",
    optional: "(optional)",
    s1: "What are you looking for",
    s2: "Preferences",
    s3: "A few more details",
    models: "Model or models",
    modelsPh: "e.g. Mazda 3, Kia Sportage",
    open: "Also open to other suggestions",
    carType: "Car type",
    carTypes: ["Family", "Small / city", "SUV / crossover", "Executive", "Commercial", "Electric"],
    budgetMin: "Minimum budget (ILS)",
    budgetMax: "Maximum budget (ILS)",
    minYear: "Minimum year",
    minYearPh: "Any",
    maxKm: "Maximum mileage (km)",
    maxKmOpts: ["50,000", "80,000", "100,000", "150,000", "200,000"],
    maxKmPh: "Any",
    engine: "Engine",
    engines: ["Petrol", "Hybrid", "Plug-in", "Electric", "Diesel", "Any"],
    gearbox: "Gearbox",
    gearboxes: ["Automatic", "Manual", "Any"],
    region: "Area",
    regionPh: "Choose an area",
    timing: "When do you want to buy",
    timings: ["Now", "Within a month", "Within 3 months", "Just looking"],
    special: "Special requirements",
    specialPh: "e.g. 7 seats, tow bar, first owner only",
    name: "First name",
    modelsReq: "Enter at least one model, or tick that you're open to suggestions.",
    budgetReq: "Roughly how much would you like to spend?",
  },
};

export function BuyerForm({ lang = "he" }: { lang?: Lang }) {
  const t = L[lang];
  const schema = z
    .object({
      models: z.string().max(200).optional(),
      openToSuggestions: z.boolean().optional(),
      carType: z.string().nullish(),
      budgetMin: z.string().max(12).optional(),
      budgetMax: z.string().max(12).optional(),
      minYear: z.string().nullish(),
      maxKm: z.string().nullish(),
      engine: z.string().nullish(),
      gearbox: z.string().nullish(),
      region: z.string().nullish(),
      timing: z.string().nullish(),
      special: z.string().max(300).optional(),
      name: z.string().max(60).optional(),
    })
    // שתי הבדיקות יחד, כדי ששתי השגיאות יוצגו באותו זמן
    .superRefine((v, ctx) => {
      if (!v.models?.trim() && !v.openToSuggestions) ctx.addIssue({ code: "custom", path: ["models"], message: t.modelsReq });
      if (!v.budgetMax?.trim()) ctx.addIssue({ code: "custom", path: ["budgetMax"], message: t.budgetReq });
    });
  type Values = z.infer<typeof schema>;

  const form = useForm<Values>({ resolver: zodResolver(schema), mode: "onTouched" });
  const { register, formState: { errors }, trigger, getValues } = form;
  useSessionDraft(`tb-buyer-${lang}`, form);
  const o = t.optional;
  const opts = (arr: string[]) => arr.map((v) => ({ value: v, label: v }));

  return (
    <FormShell
      lang={lang}
      formLabel={t.form}
      canSend
      validateStep={(i) => (i === 0 ? trigger(["models", "budgetMax"], { shouldFocus: true }) : Promise.resolve(true))}
      buildMessage={() => buildBuyerMessage(getValues(), lang)}
      steps={[
        {
          title: t.s1,
          content: (
            <>
              <TextField label={t.models} placeholder={t.modelsPh} autoComplete="off" reg={register("models")} error={errors.models} />
              <CheckboxField label={t.open} reg={register("openToSuggestions")} />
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
          skippable: true,
          content: (
            <>
              <div className="grid gap-6 md:grid-cols-2">
                <SelectField label={t.minYear} optionalLabel={o} placeholder={t.minYearPh} options={years(20)} reg={register("minYear")} />
                <SelectField label={t.maxKm} optionalLabel={o} placeholder={t.maxKmPh} options={opts(t.maxKmOpts)} reg={register("maxKm")} />
              </div>
              <RadioGroup legend={t.engine} optionalLabel={o} options={opts(t.engines)} reg={register("engine")} />
              <RadioGroup legend={t.gearbox} optionalLabel={o} options={opts(t.gearboxes)} reg={register("gearbox")} />
            </>
          ),
        },
        {
          title: t.s3,
          skippable: true,
          content: (
            <>
              <SelectField label={t.region} optionalLabel={o} placeholder={t.regionPh} options={regions(lang, true)} reg={register("region")} />
              <RadioGroup legend={t.timing} optionalLabel={o} options={opts(t.timings)} reg={register("timing")} />
              <TextField label={t.special} optionalLabel={o} placeholder={t.specialPh} autoComplete="off" reg={register("special")} />
              <TextField label={t.name} optionalLabel={o} autoComplete="given-name" reg={register("name")} />
            </>
          ),
        },
      ]}
    />
  );
}
