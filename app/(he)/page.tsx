import Link from "next/link";
import { LinkButton, SectionHeading, Accordion, JsonLd } from "@/components/ui";
import { VideoSlot } from "@/components/VideoSlot";
import { NotADealer } from "@/components/NotADealer";
import { pageMeta, faqLd } from "@/lib/seo";
import { homeFaq } from "@/content/faq";
import { site } from "@/site.config";

export const metadata = pageMeta({
  title: "The_brokers | מתווכים בין מוכרי רכב לקונים, ומאתרים רכב לפי דרישה",
  description:
    "The_brokers הוא מתווך, לא מגרש ולא סוחר: מחברים בין מוכרי רכב פרטיים לקונים ומאתרים רכבים לפי דרישה דרך רשת ארצית. פונים ב-WhatsApp, בלי התעסקות.",
  path: "/",
  alternate: "/en/",
});

const paths = [
  {
    href: "/sell/",
    eyebrow: "מסלול א׳",
    title: "אני רוצה למכור רכב",
    steps: ["שולחים פרטים ותמונות ב-WhatsApp", "אנחנו מסדרים ומעבירים לרשת ההפצה", "פניות רלוונטיות מגיעות דרכנו"],
  },
  {
    href: "/find/",
    eyebrow: "מסלול ב׳",
    title: "אני מחפש רכב",
    steps: ["שולחים מה אתם מחפשים ובאיזה תקציב", "רשת האיתור מחפשת עבורכם", "מקבלים הצעה מסודרת אחת לכל רכב"],
  },
];

export default function Home() {
  return (
    <>
      <section className="on-dark bg-ink text-paper">
        <div className="container-x pt-16 pb-20 md:pt-28 md:pb-32">
          <p className="eyebrow mb-5">תיווך רכב פרטי · איתור רכב לפי דרישה</p>
          <h1 className="max-w-3xl text-[2.1rem] leading-[1.15] font-semibold md:text-[3.75rem]">
            מוכרים רכב או מחפשים רכב? אנחנו מחברים בין הצדדים.
          </h1>
          <span className="rule-gold mt-7" aria-hidden="true" />
          <p className="mt-7 max-w-xl text-xl text-muted-dark">פחות התעסקות. יותר אפשרויות להגיע לעסקה.</p>
          <div className="mt-12 grid max-w-xl gap-3 sm:grid-cols-2">
            <LinkButton href="/sell/" variant="gold" className="min-h-[60px] text-lg">אני רוצה למכור רכב</LinkButton>
            <LinkButton href="/find/" variant="outline-light" className="min-h-[60px] text-lg">אני מחפש רכב</LinkButton>
          </div>
          <p className="mt-6 text-sm text-muted-dark">אנחנו לא מגרש רכבים. אנחנו מתווכים.</p>
        </div>
      </section>

      <NotADealer />

      <section className="section">
        <div className="container-x">
          <SectionHeading eyebrow="שני מסלולים" title="בוחרים מסלול, ואנחנו לוקחים את זה משם" />
          <div className="grid gap-px overflow-hidden rounded-sm border border-line bg-line md:grid-cols-2">
            {paths.map((p) => (
              <article key={p.href} className="flex flex-col bg-paper p-7 md:p-10">
                <p className="eyebrow mb-2">{p.eyebrow}</p>
                <h3 className="text-2xl font-semibold">{p.title}</h3>
                <ol className="mt-6 grid gap-3">
                  {p.steps.map((s, i) => (
                    <li key={s} className="flex gap-4">
                      <span className="tabular text-sm text-gold-dark" aria-hidden="true">0{i + 1}</span>
                      <span>{s}</span>
                    </li>
                  ))}
                </ol>
                <Link href={p.href} className="mt-8 inline-flex min-h-[44px] items-center gap-2 self-start font-medium underline decoration-gold underline-offset-[6px] hover:text-gold-dark">
                  לפרטים ולהתחלה
                  <span aria-hidden="true">←</span>
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="on-dark section bg-ink text-paper">
        <div className="container-x grid gap-12 md:grid-cols-2 md:items-center">
          <div>
            <p className="eyebrow mb-3">הרשת</p>
            <h2 className="text-[1.6rem] leading-snug font-semibold md:text-4xl">רשת הפצה של {site.networkClaim}</h2>
            <span className="rule-gold mt-5" aria-hidden="true" />
            <p className="mt-5 text-lg text-muted-dark">
              משתתפים פרטיים מפיצים רכבים בערוצים שמתאימים להם. בנפרד, רשת איתור של עשרות סוכנים, אנשי קשר ובעלי מגרשים מחפשת רכבים לפי דרישה.
            </p>
            <div className="mt-6">
              <Accordion
                items={[
                  {
                    q: "מה זה \"במצטבר\"?",
                    a: "המספר הוא סך החברים בכל הקבוצות והקהילות יחד. אדם שנמצא בכמה קבוצות נספר יותר מפעם אחת, ולכן זה לא מספר האנשים הייחודיים.",
                  },
                  {
                    q: "זה אומר שכל המשתתפים יפרסמו את הרכב שלי?",
                    a: "לא. כל משתתף מחליט מה ואיפה לפרסם. אין התחייבות לכמות פרסומים או לתוצאה.",
                  },
                ]}
              />
            </div>
          </div>
          <VideoSlot />
        </div>
      </section>

      <section className="section">
        <div className="container-x grid gap-12 md:grid-cols-[1fr_1.4fr]">
          <SectionHeading eyebrow="שאלות נפוצות" title="לפני שמתחילים" />
          <Accordion items={homeFaq} />
        </div>
      </section>

      <section className="border-t border-line">
        <div className="container-x flex flex-col items-start justify-between gap-6 py-14 md:flex-row md:items-center">
          <p className="text-2xl font-semibold">מה מתאים לכם?</p>
          <div className="flex flex-wrap gap-3">
            <LinkButton href="/sell/">למכור רכב</LinkButton>
            <LinkButton href="/find/" variant="outline">לחפש רכב</LinkButton>
          </div>
        </div>
      </section>

      <JsonLd data={faqLd(homeFaq)} />
    </>
  );
}
