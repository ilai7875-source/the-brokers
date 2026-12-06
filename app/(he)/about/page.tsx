import { PageHero, WhatsAppButton, JsonLd } from "@/components/ui";
import { NotADealer } from "@/components/NotADealer";
import { pageMeta, founderLd, breadcrumbLd } from "@/lib/seo";
import { site } from "@/site.config";

export const metadata = pageMeta({
  title: "אודות: מי עומד מאחורי The_brokers",
  description: "עילאי כהן, מייסד The_brokers: כחמש שנים בתחום הרכב, ליווי אישי, ושקיפות מלאה לגבי מה ידוע ומה לא על כל רכב.",
  path: "/about/",
  alternate: "/en/about/",
});

export default function Page() {
  return (
    <>
      <PageHero eyebrow="אודות" title="מי עומד מאחורי The_brokers" />
      <NotADealer />
      <section className="section">
        <div className="container-x grid gap-12 md:grid-cols-[1.6fr_1fr]">
          <div className="max-w-2xl space-y-6 text-lg leading-relaxed">
            <p className="text-2xl font-semibold">נעים מאוד, אני עילאי כהן.</p>
            <p>
              אני בן 22, מהצפון, לוחם משוחרר שמשרת היום במילואים. למדתי בישיבה באור עקיבא, ומשם לקחתי איתי עיקרון שמלווה אותי גם בעסק: לעשות דברים עד הסוף, וביושר.
            </p>
            <p>
              אני בתחום הרכב כבר כחמש שנים. בתקופה הזו הוצאתי לפועל עסקאות, בניתי קשרים עם אנשי מקצוע ובעלי מגרשים, וראיתי מקרוב כמה מתיש למכור או לחפש רכב לבד. מזה נולד The_brokers: שירות שמחבר בין מוכרים לקונים ומאתר רכבים לפי דרישה, כדי שתתעסקו פחות ויהיו לכם יותר אפשרויות להגיע לעסקה.
            </p>
            <p>
              העסק עוד צעיר, ואני לא מסתיר את זה. אני לא מבטיח מכירה או רכב, כי זה לא תלוי רק בי. מה שכן תלוי בי: עבודה קשה, זמינות, שקיפות מלאה לגבי מה ידוע ומה לא על כל רכב, וליווי אישי מההודעה הראשונה ועד הסוף.
            </p>
            <p>רוצים לדבר? כתבו לי ב-WhatsApp.</p>
            <WhatsAppButton variant="primary" label="כתבו לעילאי ב-WhatsApp" />
          </div>
          <aside className="self-start border-t-2 border-gold bg-white p-7">
            <h2 className="mb-5 font-semibold">על העסק</h2>
            <dl className="grid gap-4 text-[0.95rem]">
              <div><dt className="text-muted">שם</dt><dd>The_brokers</dd></div>
              <div><dt className="text-muted">מייסד</dt><dd>{site.owner}</dd></div>
              <div><dt className="text-muted">שירותים</dt><dd>תיווך בין מוכרי רכב פרטיים לקונים, איתור רכב לפי דרישה</dd></div>
              <div><dt className="text-muted">אזור שירות</dt><dd>כל הארץ</dd></div>
              <div><dt className="text-muted">יצירת קשר</dt><dd>WhatsApp בלבד, בהודעות: <span dir="ltr" className="tabular">{site.whatsappDisplay}</span></dd></div>
            </dl>
          </aside>
        </div>
      </section>
      <JsonLd data={founderLd} />
      <JsonLd data={breadcrumbLd([{ name: "דף הבית", path: "/" }, { name: "אודות", path: "/about/" }])} />
    </>
  );
}
