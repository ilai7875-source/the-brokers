import Link from "next/link";
import { PageHero, SectionHeading, Steps, Accordion, WhatsAppButton, JsonLd, btnClass } from "@/components/ui";
import { SellerForm } from "@/components/forms/SellerForm";
import { NotADealer } from "@/components/NotADealer";
import { pageMeta, faqLd, serviceLd, breadcrumbLd } from "@/lib/seo";
import { sellFaq } from "@/content/faq";
import { site } from "@/site.config";

const desc =
  "רוצים למכור רכב בלי להתעסק? שולחים פרטים ותמונות ב-WhatsApp, ו-The_brokers מעביר את הרכב לרשת הפצה ארצית ומסנן עבורכם את הפניות.";

export const metadata = pageMeta({ title: "מכירת רכב יד שנייה בלי להתעסק", description: desc, path: "/sell/", alternate: "/en/sell/" });

export default function SellPage() {
  return (
    <>
      <PageHero
        eyebrow="מסלול א׳ · מכירת רכב"
        title="רוצים למכור רכב? שלחו לנו את הפרטים, ואנחנו נדאג שיותר אנשים יראו אותו."
        lead={`הרכב עובר לרשת הפצה של ${site.networkClaim}. הפניות מגיעות אלינו, ואתם מקבלים רק את הרלוונטיות.`}
      >
        <div className="flex flex-col gap-3 sm:flex-row">
          <a href="#form" className={btnClass("gold")}>למילוי טופס קצר</a>
          <WhatsAppButton kind="sell" variant="outline-light" />
        </div>
      </PageHero>
      <NotADealer />

      <section className="section" id="form" aria-labelledby="form-title">
        <div className="container-x grid gap-12 lg:grid-cols-[1fr_1.6fr]">
          <div>
            <h2 id="form-title" className="text-[1.6rem] font-semibold md:text-3xl">כל הפרטים פעם אחת, בלי סבבי שאלות</h2>
            <span className="rule-gold mt-5" aria-hidden="true" />
            <p className="mt-5 text-muted">
              ככל שהפרטים והתמונות מלאים יותר, קונים מחליטים מהר יותר, ואתם לא צריכים לענות על אותן שאלות שוב ושוב. אין צורך להירשם. בסוף הפרטים נשמרים אצלנו, תקבלו קישור אישי לעדכון, ותשלחו לנו הודעה מסודרת ב-WhatsApp.
            </p>
            <p className="mt-4 text-muted">מעדיפים לכתוב חופשי? גם זה בסדר:</p>
            <WhatsAppButton kind="sell" variant="outline" className="mt-3" />
          </div>
          <SellerForm />
        </div>
      </section>

      <section className="on-dark section bg-ink text-paper">
        <div className="container-x">
          <SectionHeading eyebrow="אחרי ששלחתם" title="מה קורה עם הרכב שלכם" />
          <Steps
            items={[
              { title: "בודקים ומסדרים", text: "עוברים על הפרטים והתמונות, ומבקשים השלמות אם צריך." },
              { title: "מאשרים איתכם", text: "שולחים לכם את החבילה שתצא להפצה ואת תנאי העמלה, ומתחילים רק אחרי אישור." },
              { title: "מפיצים", text: "הרכב יוצא לרשת בלי השם והטלפון שלכם. כל משתתף מפרסם בערוצים שלו." },
              { title: "מסננים פניות", text: "קונים פונים אלינו. אנחנו מעבירים לכם את הרלוונטיים ומעדכנים אתכם." },
            ]}
          />
        </div>
      </section>

      <section className="section">
        <div className="container-x grid gap-12 md:grid-cols-[1fr_1.4fr]">
          <div>
            <SectionHeading eyebrow="שאלות נפוצות" title="על מכירה דרכנו" />
            <p className="text-muted">
              רוצים לפרסם בעצמכם? נסו את <Link href="/ad-generator/" className="underline decoration-gold underline-offset-4">מחולל המודעות</Link>, או קראו את <Link href="/guides/sell-car-without-hassle/" className="underline decoration-gold underline-offset-4">המדריך למכירת רכב</Link>.
            </p>
          </div>
          <Accordion items={sellFaq} />
        </div>
      </section>

      <JsonLd data={serviceLd("מכירת רכב דרך רשת הפצה", desc, "/sell/")} />
      <JsonLd data={faqLd(sellFaq)} />
      <JsonLd data={breadcrumbLd([{ name: "דף הבית", path: "/" }, { name: "מכירת רכב", path: "/sell/" }])} />
    </>
  );
}
