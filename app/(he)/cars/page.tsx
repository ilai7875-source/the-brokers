import { PageHero, Breadcrumbs } from "@/components/ui";
import { CarCatalog } from "@/components/cars/CarCatalog";
import { NotADealer } from "@/components/NotADealer";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "רכבים זמינים למכירה מבעלים פרטיים",
  description: "רכבים יד שנייה מבעלים פרטיים שזמינים עכשיו דרך The_brokers: פרטים מלאים ותמונות, בלי מגרשים ובלי סוחרים. מתעניינים? פונים אלינו ב-WhatsApp.",
  path: "/cars/",
});

export default function Page() {
  return (
    <>
      <PageHero
        title="רכבים זמינים"
        lead="רכבים של בעלים פרטיים שמוכרים דרכנו. כל רכב עם הפרטים והתמונות שהבעלים מסרו. פרטי הקשר של הבעלים נשארים אצלנו, ואנחנו מחברים ביניכם."
      />
      <section className="section">
        <div className="container-x grid gap-10">
          <Breadcrumbs items={[{ name: "דף הבית", href: "/" }, { name: "רכבים זמינים" }]} />
          <CarCatalog />
          <NotADealer />
        </div>
      </section>
    </>
  );
}
