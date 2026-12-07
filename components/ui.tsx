import Link from "next/link";
import type { ReactNode } from "react";
import { site } from "@/site.config";
import { waLink, freeMessage, type Lang } from "@/lib/whatsapp";

type BtnVariant = "primary" | "gold" | "outline" | "outline-light";

const btnBase =
  "inline-flex min-h-[52px] items-center justify-center gap-2 rounded-sm px-6 text-base font-medium transition-colors duration-150 select-none";
const btnVariants: Record<BtnVariant, string> = {
  primary: "bg-ink text-paper hover:bg-surface-2 shadow-[inset_0_-2px_0_var(--color-gold)]",
  gold: "bg-gold text-ink hover:bg-[#c9a96b]",
  outline: "border border-ink text-ink hover:bg-ink hover:text-paper",
  "outline-light": "border border-line-dark text-paper hover:border-gold",
};

export function btnClass(variant: BtnVariant = "primary", extra = "") {
  return `${btnBase} ${btnVariants[variant]} ${extra}`;
}

export function LinkButton({
  href,
  children,
  variant = "primary",
  className = "",
}: {
  href: string;
  children: ReactNode;
  variant?: BtnVariant;
  className?: string;
}) {
  return (
    <Link href={href} className={btnClass(variant, className)}>
      {children}
    </Link>
  );
}

export function WhatsAppIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M20.5 11.6a8.5 8.5 0 0 1-12.6 7.4L3.5 20.5l1.6-4.2A8.5 8.5 0 1 1 20.5 11.6Z" strokeLinejoin="round" />
      <path d="M9 8.5c.2-.5.5-.5.8-.5h.5c.2 0 .4 0 .5.4l.7 1.6c.1.2 0 .4-.1.6l-.5.6c-.1.1-.2.3 0 .5.4.7 1.4 1.8 2.6 2.3.2.1.4 0 .5-.1l.6-.7c.2-.2.4-.2.6-.1l1.5.7c.3.1.4.3.3.6-.1.9-.8 1.6-1.8 1.6-2.6 0-5.8-3-6-5.6 0-.7.2-1.3.8-1.9Z" fill="currentColor" stroke="none" />
    </svg>
  );
}

const waLabels = {
  he: { sell: "שליחת הודעה ב-WhatsApp", buy: "שליחת הודעה ב-WhatsApp", general: "כתבו לנו ב-WhatsApp", sr: "(נפתח ב-WhatsApp)" },
  en: { sell: "Message us on WhatsApp", buy: "Message us on WhatsApp", general: "Message us on WhatsApp", sr: "(opens WhatsApp)" },
};

export function WhatsAppButton({
  kind = "general",
  lang = "he",
  variant = "outline",
  label,
  className = "",
}: {
  kind?: "sell" | "buy" | "general";
  lang?: Lang;
  variant?: BtnVariant;
  label?: string;
  className?: string;
}) {
  const l = waLabels[lang];
  return (
    <a
      href={waLink(site.whatsapp, freeMessage(kind, lang))}
      target="_blank"
      rel="noopener noreferrer"
      className={btnClass(variant, className)}
    >
      <WhatsAppIcon />
      <span>{label ?? l[kind]}</span>
      <span className="sr-only"> {l.sr}</span>
    </a>
  );
}

export function Logo({ dark = false }: { dark?: boolean }) {
  return (
    <span className={`text-lg font-semibold tracking-[0.08em] ${dark ? "text-paper" : "text-ink"}`} dir="ltr">
      THE<span className="text-gold">_</span>BROKERS
    </span>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  lead,
  as: As = "h2",
}: {
  eyebrow?: string;
  title: string;
  lead?: string;
  as?: "h1" | "h2";
}) {
  return (
    <div className="mb-10 max-w-2xl md:mb-14">
      {/* התווית שמעל הכותרת הוסרה בסבב העיצוב; הכותרת מספיקה */}
      {void eyebrow}
      <As className={As === "h1" ? "text-[2.1rem] leading-[1.15] font-semibold md:text-[3.25rem]" : "text-[1.75rem] leading-[1.2] font-semibold md:text-[2.6rem]"}>
        {title}
      </As>
      <span className="rule-gold mt-5" aria-hidden="true" />
      {lead && <p className="mt-5 text-lg text-muted [.on-dark_&]:text-muted-dark">{lead}</p>}
    </div>
  );
}

export function Steps({ items, start = 1 }: { items: { title: string; text: string }[]; start?: number }) {
  return (
    <ol className="grid gap-px overflow-hidden rounded-sm border border-line bg-line md:grid-cols-2 [.on-dark_&]:border-line-dark [.on-dark_&]:bg-line-dark">
      {items.map((s, i) => (
        <li key={s.title} className="flex gap-5 bg-paper p-6 md:p-7 [.on-dark_&]:bg-ink">
          <span className="tabular mt-0.5 text-sm font-medium text-gold-dark [.on-dark_&]:text-gold" aria-hidden="true">
            {String(i + start).padStart(2, "0")}
          </span>
          <div>
            <h3 className="mb-1.5 font-semibold">{s.title}</h3>
            <p className="text-muted [.on-dark_&]:text-muted-dark">{s.text}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

/** אקורדיון מבוסס details/summary: נגיש למקלדת ולקוראי מסך, ועובד בלי JavaScript. */
export function Accordion({ items }: { items: { q: string; a: ReactNode }[] }) {
  return (
    <div className="border-t border-line [.on-dark_&]:border-line-dark">
      {items.map((it) => (
        <details key={it.q} className="group border-b border-line [.on-dark_&]:border-line-dark">
          <summary className="flex min-h-[60px] cursor-pointer list-none items-center justify-between gap-4 py-4 text-start text-[1.05rem] font-medium [&::-webkit-details-marker]:hidden">
            <span>{it.q}</span>
            <span aria-hidden="true" className="relative h-4 w-4 shrink-0 text-gold-dark [.on-dark_&]:text-gold">
              <span className="absolute top-1/2 left-0 h-px w-4 -translate-y-1/2 bg-current" />
              <span className="absolute top-0 left-1/2 h-4 w-px -translate-x-1/2 bg-current transition-transform duration-200 group-open:scale-y-0" />
            </span>
          </summary>
          <div className="pb-6 text-muted [.on-dark_&]:text-muted-dark">{it.a}</div>
        </details>
      ))}
    </div>
  );
}

export function JsonLd({ data }: { data: unknown }) {
  return (
    <script
      type="application/ld+json"
      // JSON.stringify + החלפת "<" מונעים שבירה של תג ה-script
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}

export function Breadcrumbs({ items, lang = "he" }: { items: { name: string; href?: string }[]; lang?: Lang }) {
  return (
    <nav aria-label={lang === "he" ? "פירורי לחם" : "Breadcrumb"} className="mb-8 text-sm text-muted">
      <ol className="flex flex-wrap items-center gap-2">
        {items.map((it, i) => (
          <li key={it.name} className="flex items-center gap-2">
            {it.href ? (
              <Link href={it.href} className="hover:text-ink hover:underline">
                {it.name}
              </Link>
            ) : (
              <span aria-current="page">{it.name}</span>
            )}
            {i < items.length - 1 && <span aria-hidden="true">/</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function PageHero({ eyebrow, title, lead, children }: { eyebrow?: string; title: string; lead?: string; children?: ReactNode }) {
  return (
    <section className="on-dark bg-ink text-paper">
      <div className="container-x pt-14 pb-16 md:pt-24 md:pb-24">
        {void eyebrow}
        <h1 className="max-w-3xl text-[2.2rem] leading-[1.12] font-semibold md:text-[3.6rem]">{title}</h1>
        <span className="rule-gold mt-7" aria-hidden="true" />
        {lead && <p className="mt-6 max-w-2xl text-lg text-muted-dark">{lead}</p>}
        {children && <div className="mt-10">{children}</div>}
      </div>
    </section>
  );
}
