import type { Lang } from "@/lib/whatsapp";

/** דוגמה למבנה של חבילת רכב. כל הערכים מסומנים בבירור כדוגמה, ולא כרכב אמיתי. */
export function PackageExample({ lang = "he" }: { lang?: Lang }) {
  const t = lang === "he"
    ? {
        badge: "דוגמה למבנה בלבד · לא רכב אמיתי",
        title: "[יצרן] [דגם] · [שנתון]",
        photos: "6–10 תמונות מצורפות",
        rows: [
          ["גימור", "[כפי שנמסר]"],
          ["קילומטראז'", "[כפי שנמסר]"],
          ["יד", "[כפי שנמסר]"],
          ["מנוע ותיבה", "[כפי שנמסר]"],
          ["מחיר מבוקש", "[כפי שנמסר]"],
          ["אזור", "[אזור כללי]"],
        ],
        missingTitle: "לא נמסר",
        missing: "היסטוריית טיפולים",
        unverifiedTitle: "נמסר ולא אומת",
        unverified: "ללא תאונות (הצהרת המוכר)",
        note: "מומלץ לבצע בדיקה מקצועית עצמאית לפני רכישה.",
      }
    : {
        badge: "Structure example only · not a real car",
        title: "[Make] [Model] · [Year]",
        photos: "6–10 photos attached",
        rows: [
          ["Trim", "[as provided]"],
          ["Mileage", "[as provided]"],
          ["Owners", "[as provided]"],
          ["Engine & gearbox", "[as provided]"],
          ["Asking price", "[as provided]"],
          ["Area", "[general area]"],
        ],
        missingTitle: "Not provided",
        missing: "Service history",
        unverifiedTitle: "Provided, not verified",
        unverified: "No accidents (seller's statement)",
        note: "An independent professional inspection is recommended before buying.",
      };
  return (
    <figure className="rounded-sm border border-line bg-white p-6 md:p-8" aria-label={t.badge}>
      <p className="mb-5 inline-block border border-gold-dark px-2.5 py-1 text-xs font-medium text-gold-dark">{t.badge}</p>
      <p className="text-xl font-semibold">{t.title}</p>
      <p className="mt-1 text-sm text-muted">{t.photos}</p>
      <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-3 border-t border-line pt-6 text-[0.95rem]">
        {t.rows.map(([k, v]) => (
          <div key={k} className="contents">
            <dt className="text-muted">{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-6 grid gap-3 border-t border-line pt-6 text-[0.95rem]">
        <p><span className="font-medium">{t.missingTitle}: </span>{t.missing}</p>
        <p><span className="font-medium">{t.unverifiedTitle}: </span>{t.unverified}</p>
      </div>
      <figcaption className="mt-6 text-sm text-muted">{t.note}</figcaption>
    </figure>
  );
}
