import type { Lang } from "@/lib/whatsapp";

/** הצהרה בולטת: אנחנו מתווכים בלבד. מוצגת בעמודים המרכזיים לפי בקשת בעל העסק. */
export function NotADealer({ lang = "he", tone = "light" }: { lang?: Lang; tone?: "light" | "dark" }) {
  const t = lang === "he"
    ? {
        title: "חשוב לנו שיהיה ברור: אנחנו מתווכים, וזהו.",
        items: ["לא מגרש רכבים", "לא סוחרי רכב", "לא סוכנות רכב", "לא מחזיקים מלאי"],
        text: "אנחנו לא קונים ולא מוכרים רכבים. אנחנו מחברים בין מי שרוצה למכור רכב לבין מי שרוצה לקנות, ועוזרים לשני הצדדים להגיע לעסקה. המכירה עצמה היא בין המוכר לקונה.",
      }
    : {
        title: "To be clear: we are brokers, and only brokers.",
        items: ["Not a car lot", "Not car dealers", "Not a dealership", "No stock"],
        text: "We don't buy or sell cars. We connect people who want to sell a car with people who want to buy one, and help both sides reach a deal. The sale itself is between the seller and the buyer.",
      };
  const dark = tone === "dark";
  return (
    <section
      aria-labelledby={`not-dealer-${lang}`}
      className={`${dark ? "on-dark bg-surface text-paper" : "bg-white"} border-y-2 border-gold`}
    >
      <div className="container-x grid gap-6 py-10 md:grid-cols-[1.1fr_1fr] md:items-center md:py-12">
        <div>
          <h2 id={`not-dealer-${lang}`} className="text-xl font-semibold md:text-2xl">{t.title}</h2>
          <p className={`mt-3 ${dark ? "text-muted-dark" : "text-muted"}`}>{t.text}</p>
        </div>
        <ul className="grid grid-cols-2 gap-3">
          {t.items.map((i) => (
            <li key={i} className={`flex min-h-[52px] items-center gap-3 rounded-sm border px-4 font-medium ${dark ? "border-line-dark" : "border-line"}`}>
              <span aria-hidden="true" className="relative h-4 w-4 shrink-0">
                <span className="absolute top-1/2 left-0 h-0.5 w-4 -translate-y-1/2 rotate-45 bg-gold-dark" />
                <span className="absolute top-1/2 left-0 h-0.5 w-4 -translate-y-1/2 -rotate-45 bg-gold-dark" />
              </span>
              {i}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
