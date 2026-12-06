import { PageHero, JsonLd } from "@/components/ui";
import { AdGenerator } from "@/components/AdGenerator";
import { pageMeta, abs } from "@/lib/seo";

const desc = "מחולל מודעות חינמי למכירת רכב: מזינים פרטים ומקבלים מודעה מסודרת להעתקה ולשיתוף ב-WhatsApp, Facebook ויד2. בלי הרשמה, ובלי לשמור פרטים.";

export const metadata = pageMeta({ title: "מחולל מודעת מכירה לרכב, בחינם", description: desc, path: "/ad-generator/" });

export default function Page() {
  return (
    <>
      <PageHero eyebrow="כלי חינמי" title="מחולל מודעת מכירה לרכב" lead="ממלאים את מה שידוע, ומקבלים מודעה מסודרת וברורה. בלי להמציא נתונים: מה שלא מולא מסומן." />
      <section className="section">
        <div className="container-x">
          <AdGenerator />
        </div>
      </section>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: "מחולל מודעת מכירה לרכב",
          url: abs("/ad-generator/"),
          description: desc,
          applicationCategory: "UtilitiesApplication",
          operatingSystem: "Any",
          inLanguage: "he-IL",
          offers: { "@type": "Offer", price: "0", priceCurrency: "ILS" },
          provider: { "@id": abs("/#organization") },
        }}
      />
    </>
  );
}
