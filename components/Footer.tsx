import Link from "next/link";
import { Logo, WhatsAppButton } from "./ui";
import { nav } from "./nav";
import { site } from "@/site.config";
import type { Lang } from "@/lib/whatsapp";

export function Footer({ lang = "he" }: { lang?: Lang }) {
  const n = nav[lang];
  const t = lang === "he"
    ? {
        tagline: "תיווך וחיבור בין מוכרי רכב פרטיים לקונים, ואיתור רכבים לפי דרישה. לא מגרש, ולא מחזיקים מלאי.",
        pages: "עמודים",
        legal: "מידע משפטי",
        disclaimer: "The_brokers הוא גורם מתווך. אין באמור באתר התחייבות לפרסום, למכירה או למציאת רכב, והוא אינו מחליף בדיקה מקצועית עצמאית של הרכב.",
      }
    : {
        tagline: "Connecting private car sellers with buyers, and finding cars on request across Israel. Not a dealership, no stock.",
        pages: "Pages",
        legal: "Legal",
        disclaimer: "The_brokers is an intermediary. Nothing on this site guarantees publication, a sale or finding a car, and it does not replace an independent professional inspection.",
      };
  return (
    <footer className="on-dark bg-ink text-paper">
      <div className="container-x grid gap-12 py-16 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Logo dark />
          <p className="mt-4 max-w-sm text-muted-dark">{t.tagline}</p>
          <WhatsAppButton lang={lang} variant="outline-light" className="mt-6" label={site.whatsappDisplay} />
        </div>
        <nav aria-label={t.pages}>
          <h2 className="mb-4 text-sm font-medium text-gold">{t.pages}</h2>
          <ul className="space-y-2.5">
            {[...n.main, ...n.more].map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="text-muted-dark hover:text-paper">{l.label}</Link>
              </li>
            ))}
            <li>
              <Link href={n.switchTo.href} hrefLang={n.switchTo.lang} lang={n.switchTo.lang} className="text-muted-dark hover:text-paper">{n.switchTo.label}</Link>
            </li>
          </ul>
        </nav>
        <nav aria-label={t.legal}>
          <h2 className="mb-4 text-sm font-medium text-gold">{t.legal}</h2>
          <ul className="space-y-2.5">
            {n.legal.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="text-muted-dark hover:text-paper">{l.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="border-t border-line-dark">
        <p className="container-x py-6 text-sm text-muted-dark">
          {t.disclaimer} © {new Date().getFullYear()} The_brokers
        </p>
      </div>
    </footer>
  );
}
