import type { ReactNode } from "react";
import { PageHero } from "./ui";
import { site } from "@/site.config";

export function LegalPage({ title, children, draft = true }: { title: string; children: ReactNode; draft?: boolean }) {
  const date = new Date(site.lastLegalUpdate).toLocaleDateString("he-IL", { day: "numeric", month: "long", year: "numeric" });
  return (
    <>
      <PageHero title={title} />
      <section className="section">
        <div className="container-x max-w-3xl">
          {draft && (
            <p role="note" className="mb-10 border-s-2 border-gold bg-white p-5 text-[0.95rem]">
              <strong>טיוטה.</strong> המסמך טרם נבדק על ידי עורך דין, ועשוי להשתנות.
            </p>
          )}
          <p className="mb-8 text-sm text-muted">עדכון אחרון: <time dateTime={site.lastLegalUpdate}>{date}</time></p>
          <div className="prose-x">{children}</div>
        </div>
      </section>
    </>
  );
}

export function ContactLine() {
  return (
    <>
      ב-WhatsApp, בהודעה למספר <span dir="ltr" className="tabular">{site.whatsappDisplay}</span>
      {site.email ? <> , או במייל <a href={`mailto:${site.email}`}>{site.email}</a></> : null}.
    </>
  );
}
