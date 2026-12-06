import Link from "next/link";
import { PageHero, SectionHeading, Accordion, WhatsAppButton, JsonLd } from "@/components/ui";
import { pageMeta, breadcrumbLd } from "@/lib/seo";

export const metadata = pageMeta({
  title: "עמלות ותנאי שירות",
  description: "כמה עולה השירות של The_brokers? העמלה נקבעת בתיאום אישי לפי המסלול והעסקה, ומסוכמת מראש לפני תחילת העבודה.",
  path: "/fees/",
});

const faq = [
  { q: "יש תשלום על שליחת הודעה או קבלת הסבר?", a: "לא. פנייה, שאלות והסבר על התהליך לא עולים כסף ולא מחייבים אתכם." },
  { q: "מתי משלמים?", a: "זה חלק מהסיכום האישי. מועד התשלום ותנאיו נקבעים מראש ובכתב, לפני שאנחנו מתחילים לעבוד." },
  { q: "מה קורה אם הרכב לא נמכר, או שלא נמצא רכב?", a: "גם את זה מסכמים מראש. חשוב לנו שתדעו בדיוק על מה אתם משלמים, לפני שמתחילים." },
  { q: "אפשר להפסיק באמצע?", a: "את תנאי ההפסקה מסכמים מראש, כחלק מהסיכום האישי. בכל שלב אפשר לכתוב לנו ב-WhatsApp ולשאול." },
];

export default function Page() {
  return (
    <>
      <PageHero eyebrow="עמלות" title="העמלה נקבעת בתיאום אישי, ומסוכמת איתכם מראש." lead="אין מחיר אחד לכל השירותים. התנאים נקבעים לפי המסלול ולפי העסקה, ותמיד בכתב, לפני תחילת העבודה." />
      <section className="section">
        <div className="container-x grid gap-px overflow-hidden rounded-sm border border-line bg-line md:grid-cols-2">
          {[
            { title: "מסלול מכירה", items: ["עמלה בתיאום אישי", "סיכום בכתב לפני שהרכב יוצא להפצה", "בלי תשלום על פנייה או הסבר"] },
            { title: "מסלול איתור", items: ["עמלה בתיאום אישי", "סיכום בכתב לפני תחילת האיתור", "בלי תשלום על פנייה או הסבר"] },
          ].map((c) => (
            <article key={c.title} className="bg-paper p-7 md:p-10">
              <h2 className="text-2xl font-semibold">{c.title}</h2>
              <ul className="mt-6 grid gap-3">
                {c.items.map((i) => (
                  <li key={i} className="flex gap-3">
                    <span aria-hidden="true" className="mt-3 h-px w-4 shrink-0 bg-gold" />
                    {i}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>
      <section className="border-t border-line section">
        <div className="container-x grid gap-12 md:grid-cols-[1fr_1.4fr]">
          <div>
            <SectionHeading eyebrow="שאלות" title="על תשלום ותנאים" />
            <p className="text-muted">
              The_brokers הוא גורם מתווך, ואינו מחליף בדיקה עצמאית של הרכב על ידי הקונה. התנאים המלאים ב<Link href="/terms/" className="underline decoration-gold underline-offset-4">תקנון</Link>.
            </p>
            <WhatsAppButton className="mt-6" label="לשאול על העמלה ב-WhatsApp" />
          </div>
          <Accordion items={faq} />
        </div>
      </section>
      <JsonLd data={breadcrumbLd([{ name: "דף הבית", path: "/" }, { name: "עמלות", path: "/fees/" }])} />
    </>
  );
}
