import Link from "next/link";
import { PageHero, Accordion, JsonLd, WhatsAppButton } from "@/components/ui";
import { pageMeta, faqLd, breadcrumbLd } from "@/lib/seo";
import { homeFaq, sellFaq, findFaq } from "@/content/faq";
import { guidesByLang } from "@/content/guides";

export const metadata = pageMeta({
  title: "שאלות נפוצות על מכירה וקנייה של רכב דרך מתווך",
  description: "כל התשובות במקום אחד: איך The_brokers עובד, כמה זה עולה, מה קורה עם הפרטים שלכם, ומה לבדוק לפני שמוכרים או קונים רכב יד שנייה.",
  path: "/faq/",
});

const guideFaq = guidesByLang("he").flatMap((g) => g.faq ?? []);

const groups = [
  { title: "על השירות", items: homeFaq },
  { title: "מכירת רכב", items: sellFaq },
  { title: "איתור רכב", items: findFaq },
  { title: "שאלות כלליות על רכב יד שנייה", items: guideFaq },
];

export default function Page() {
  return (
    <>
      <PageHero eyebrow="שאלות נפוצות" title="כל מה ששואלים אותנו, במקום אחד" lead="לא מצאתם תשובה? כתבו לנו ב-WhatsApp." />
      <section className="section">
        <div className="container-x grid gap-14 lg:grid-cols-[240px_1fr]">
          <nav aria-label="נושאים" className="hidden lg:block">
            <ol className="sticky top-24 grid gap-2 text-muted">
              {groups.map((g, i) => (
                <li key={g.title}><a href={`#g${i}`} className="hover:text-ink">{g.title}</a></li>
              ))}
            </ol>
          </nav>
          <div className="grid gap-14">
            {groups.map((g, i) => (
              <section key={g.title} id={`g${i}`} aria-labelledby={`g${i}-h`}>
                <h2 id={`g${i}-h`} className="mb-4 text-2xl font-semibold">{g.title}</h2>
                <Accordion items={g.items} />
              </section>
            ))}
            <div>
              <p className="mb-4 text-muted">
                רוצים להעמיק? <Link href="/guides/" className="underline decoration-gold underline-offset-4">כל המדריכים</Link>
              </p>
              <WhatsAppButton variant="primary" />
            </div>
          </div>
        </div>
      </section>
      <JsonLd data={faqLd(groups.flatMap((g) => g.items))} />
      <JsonLd data={breadcrumbLd([{ name: "דף הבית", path: "/" }, { name: "שאלות נפוצות", path: "/faq/" }])} />
    </>
  );
}
