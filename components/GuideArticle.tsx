import Link from "next/link";
import type { Guide } from "@/content/guides";
import { Accordion, Breadcrumbs, JsonLd, LinkButton } from "./ui";
import { abs, faqLd, breadcrumbLd } from "@/lib/seo";
import { site } from "@/site.config";

export function GuideArticle({ guide }: { guide: Guide }) {
  const he = guide.lang === "he";
  const base = he ? "/guides/" : "/en/guides/";
  const path = `${base}${guide.slug}/`;
  const t = he
    ? { home: "דף הבית", guides: "מדריכים", updated: "עודכן", answer: "בקצרה", faq: "שאלות נפוצות", sources: "מקורות", author: "נכתב על ידי", sell: "למכור רכב דרכנו", find: "לאתר רכב דרכנו", cta: "רוצים שנעשה את זה בשבילכם?", toc: "בעמוד הזה", note: "המידע כללי ואינו ייעוץ משפטי. תהליכים ממשלתיים עשויים להשתנות; בדקו במקור לפני שאתם פועלים." }
    : { home: "Home", guides: "Guides", updated: "Updated", answer: "In short", faq: "FAQ", sources: "Sources", author: "Written by", sell: "Sell with us", find: "Find a car with us", cta: "Want us to handle it for you?", toc: "On this page", note: "General information, not legal advice. Government procedures may change; check the source before acting." };
  const date = new Date(guide.updated).toLocaleDateString(he ? "he-IL" : "en-GB", { day: "numeric", month: "long", year: "numeric" });

  return (
    <article className="container-x py-12 md:py-20">
      <Breadcrumbs lang={guide.lang} items={[{ name: t.home, href: he ? "/" : "/en/" }, { name: t.guides, href: base }, { name: guide.title }]} />
      <header className="max-w-3xl">
        <h1 className="text-[2rem] leading-tight font-semibold md:text-5xl">{guide.title}</h1>
        <p className="mt-4 text-sm text-muted">
          {t.updated}: <time dateTime={guide.updated}>{date}</time> · {t.author} <Link href={he ? "/about/" : "/en/about/"} className="underline underline-offset-4">{he ? site.owner : site.ownerEn}</Link>
        </p>
      </header>

      <div className="mt-10 grid gap-12 lg:grid-cols-[1fr_260px]">
        <div className="max-w-3xl">
          <section aria-labelledby="answer" className="border-s-2 border-gold bg-white p-6 md:p-8">
            <h2 id="answer" className="eyebrow mb-3">{t.answer}</h2>
            <p className="text-lg leading-relaxed">{guide.answer}</p>
          </section>

          <div className="prose-x mt-4">
            {guide.sections.map((s, i) => (
              <section key={s.h} aria-labelledby={`s${i}`}>
                <h2 id={`s${i}`}>{s.h}</h2>
                {s.blocks.map((b, j) =>
                  "p" in b ? <p key={j}>{b.p}</p> : "ul" in b ? (
                    <ul key={j}>{b.ul.map((x) => <li key={x}>{x}</li>)}</ul>
                  ) : (
                    <ol key={j}>{b.ol.map((x) => <li key={x}>{x}</li>)}</ol>
                  ),
                )}
              </section>
            ))}
          </div>

          {guide.faq && (
            <section aria-labelledby="faq" className="mt-14">
              <h2 id="faq" className="mb-4 text-2xl font-semibold">{t.faq}</h2>
              <Accordion items={guide.faq} />
            </section>
          )}

          <section className="on-dark mt-14 bg-ink p-7 text-paper md:p-10">
            <p className="text-xl font-semibold">{t.cta}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              {(guide.cta === "sell" || guide.cta === "both") && <LinkButton href={he ? "/sell/" : "/en/sell/"} variant="gold">{t.sell}</LinkButton>}
              {(guide.cta === "find" || guide.cta === "both") && <LinkButton href={he ? "/find/" : "/en/find/"} variant={guide.cta === "both" ? "outline-light" : "gold"}>{t.find}</LinkButton>}
            </div>
          </section>

          {guide.sources && (
            <section aria-labelledby="sources" className="mt-14 border-t border-line pt-8">
              <h2 id="sources" className="mb-4 text-lg font-semibold">{t.sources}</h2>
              <ul className="grid gap-2 text-[0.95rem]">
                {guide.sources.map((s) => (
                  <li key={s.url}>
                    <a href={s.url} rel="noopener noreferrer" target="_blank" className="underline decoration-gold underline-offset-4">{s.title}</a>
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-sm text-muted">{t.note}</p>
            </section>
          )}
        </div>

        <nav aria-label={t.toc} className="hidden lg:block">
          <div className="sticky top-24">
            <p className="eyebrow mb-3">{t.toc}</p>
            <ol className="grid gap-2 text-[0.95rem] text-muted">
              {guide.sections.map((s, i) => (
                <li key={s.h}><a href={`#s${i}`} className="hover:text-ink">{s.h}</a></li>
              ))}
            </ol>
          </div>
        </nav>
      </div>

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: guide.title,
          description: guide.description,
          inLanguage: he ? "he-IL" : "en",
          dateModified: guide.updated,
          datePublished: guide.updated,
          mainEntityOfPage: abs(path),
          author: { "@id": abs("/about/#founder") },
          publisher: { "@id": abs("/#organization") },
        }}
      />
      {guide.faq && <JsonLd data={faqLd(guide.faq)} />}
      <JsonLd data={breadcrumbLd([{ name: t.home, path: he ? "/" : "/en/" }, { name: t.guides, path: base }, { name: guide.title, path }])} />
    </article>
  );
}