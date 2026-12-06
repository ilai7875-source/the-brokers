import Link from "next/link";
import { guidesByLang } from "@/content/guides";
import { PageHero } from "./ui";

export function GuideIndex({ lang }: { lang: "he" | "en" }) {
  const he = lang === "he";
  const list = guidesByLang(lang);
  return (
    <>
      <PageHero
        eyebrow={he ? "מרכז ידע" : "Guides"}
        title={he ? "מדריכים למכירה וקנייה של רכב יד שנייה" : "Guides to buying and selling a used car in Israel"}
        lead={he ? "תשובות ברורות לשאלות שכל מוכר וכל קונה שואלים, עם קישורים למקורות רשמיים." : "Clear answers to the questions every buyer and seller asks, with links to official sources."}
      />
      <section className="section">
        <div className="container-x">
          <ul className="grid gap-px overflow-hidden rounded-sm border border-line bg-line md:grid-cols-2">
            {list.map((g) => (
              <li key={g.slug} className="bg-paper">
                <Link href={`${he ? "/guides/" : "/en/guides/"}${g.slug}/`} className="group block h-full p-7 md:p-9">
                  <h2 className="text-xl font-semibold group-hover:underline group-hover:decoration-gold group-hover:underline-offset-4">{g.title}</h2>
                  <p className="mt-3 text-muted">{g.description}</p>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
