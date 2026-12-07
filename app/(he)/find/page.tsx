import Link from "next/link";
import { PageHero, SectionHeading, Steps, Accordion, WhatsAppButton, JsonLd, btnClass } from "@/components/ui";
import { BuyerForm } from "@/components/forms/BuyerForm";
import { PackageExample } from "@/components/PackageExample";
import { NotADealer } from "@/components/NotADealer";
import { pageMeta, faqLd, serviceLd, breadcrumbLd } from "@/lib/seo";
import { findFaq } from "@/content/faq";

const desc =
  "מחפשים רכב משומש ואין לכם זמן לחפש? שולחים ל-The_brokers מה אתם מחפשים ובאיזה תקציב, ורשת של סוכנים, אנשי קשר ובעלי מגרשים מחפשת עבורכם.";

export const metadata = pageMeta({ title: "איתור רכב משומש לפי דרישה", description: desc, path: "/find/", alternate: "/en/find/" });

export default function FindPage() {
  return (
    <>
      <PageHero
        eyebrow="מסלול ב׳ · איתור רכב"
        title="מחפשים רכב? תגידו לנו מה, ואנחנו נחפש בשבילכם."
        lead="רשת של עשרות סוכנים, אנשי קשר ובעלי מגרשים מחפשת לפי הדרישה שלכם. כל הצעה מגיעה אליכם מסודרת, בהודעה אחת."
      >
        <div className="flex flex-col gap-3 sm:flex-row">
          <a href="#form" className={btnClass("gold")}>למילוי דרישה קצרה</a>
          <WhatsAppButton kind="buy" variant="outline-light" />
        </div>
      </PageHero>
      <NotADealer />

      <section className="section" id="form" aria-labelledby="form-title">
        <div className="container-x grid gap-12 lg:grid-cols-[1fr_1.6fr]">
          <div>
            <h2 id="form-title" className="text-[1.6rem] font-semibold md:text-3xl">שאלון קצר, ומחפשים בדיוק מה שאתם רוצים</h2>
            <span className="rule-gold mt-5" aria-hidden="true" />
            <p className="mt-5 text-muted">חובה רק דגם (או פתיחות להצעות), תקציב, אזור, תזמון ופרטי קשר. כל העדפה נוספת עוזרת לנו להציע רק רכבים שבאמת מתאימים. אין צורך להירשם.</p>
            <p className="mt-4 text-muted">מעדיפים לכתוב חופשי?</p>
            <WhatsAppButton kind="buy" variant="outline" className="mt-3" />
          </div>
          <BuyerForm />
        </div>
      </section>

      <section className="on-dark section bg-ink text-paper">
        <div className="container-x">
          <SectionHeading eyebrow="התהליך" title="מהדרישה ועד ההצעה" />
          <Steps
            items={[
              { title: "מתעדים את הדרישה", text: "מוודאים שהבנו נכון מה אתם מחפשים, ומסכמים את תנאי השירות." },
              { title: "הרשת מחפשת", text: "סוכנים, אנשי קשר, בעלי מגרשים, קבוצות ואתרי מודעות." },
              { title: "מסננים", text: "בודקים שההצעות מתאימות לדרישה, ומבקשים מהמוכרים פרטים חסרים." },
              { title: "שולחים לכם חבילה מסודרת", text: "רכב אחד, הודעה אחת. משם אתם בודקים את הרכב ומתקדמים." },
            ]}
          />
        </div>
      </section>

      <section className="section">
        <div className="container-x grid gap-12 lg:grid-cols-2">
          <div>
            <SectionHeading eyebrow="חבילת רכב" title="ככה נראית הצעה מאיתנו" lead="כל מה שידוע מרוכז במקום אחד, ומה שלא ידוע מסומן. בלי הודעות מפוזרות." />
          </div>
          <PackageExample />
        </div>
      </section>

      <section className="border-t border-line section">
        <div className="container-x grid gap-12 md:grid-cols-[1fr_1.4fr]">
          <div>
            <SectionHeading eyebrow="שאלות נפוצות" title="על איתור רכב" />
            <p className="text-muted">
              לפני שקונים: <Link href="/guides/used-car-checklist/" className="underline decoration-gold underline-offset-4">מה לבדוק לפני קניית רכב משומש</Link>.
            </p>
          </div>
          <Accordion items={findFaq} />
        </div>
      </section>

      <JsonLd data={serviceLd("איתור רכב משומש לפי דרישה", desc, "/find/")} />
      <JsonLd data={faqLd(findFaq)} />
      <JsonLd data={breadcrumbLd([{ name: "דף הבית", path: "/" }, { name: "איתור רכב", path: "/find/" }])} />
    </>
  );
}
