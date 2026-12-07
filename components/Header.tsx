"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Logo } from "./ui";
import { nav } from "./nav";
import type { Lang } from "@/lib/whatsapp";

export function Header({ lang = "he" }: { lang?: Lang }) {
  const n = nav[lang];
  const [open, setOpen] = useState(false);
  const [more, setMore] = useState(false);
  const moreRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const btnRef = useRef<HTMLButtonElement>(null);
  const home = lang === "he" ? "/" : "/en/";
  const all = [...n.main, ...n.more];

  useEffect(() => { setOpen(false); setMore(false); }, [pathname]);
  // סגירת התפריט "עוד" בלחיצה מחוץ לו או ב-Escape
  useEffect(() => {
    if (!more) return;
    const onDown = (e: PointerEvent) => { if (!moreRef.current?.contains(e.target as Node)) setMore(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setMore(false); };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("pointerdown", onDown); document.removeEventListener("keydown", onKey); };
  }, [more]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        btnRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const t = lang === "he"
    ? { skip: "דילוג לתוכן", menu: "תפריט", close: "סגירת תפריט", home: "דף הבית של The_brokers", main: "ניווט ראשי", more: "עוד" }
    : { skip: "Skip to content", menu: "Menu", close: "Close menu", home: "The_brokers home", main: "Main navigation", more: "More" };

  return (
    <header className="on-dark sticky top-0 z-40 border-b border-white/10 bg-ink text-paper">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:start-2 focus:z-50 focus:bg-gold focus:px-4 focus:py-2 focus:text-ink">
        {t.skip}
      </a>
      <div className="container-x flex h-16 items-center justify-between gap-6">
        <Link href={home} aria-label={t.home} className="py-2">
          <Logo dark />
        </Link>
        <nav aria-label={t.main} className="hidden items-center gap-7 lg:flex">
          {n.main.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              aria-current={pathname === l.href ? "page" : undefined}
              className="whitespace-nowrap py-2 text-[0.95rem] text-muted-dark transition-colors hover:text-paper aria-[current=page]:text-paper aria-[current=page]:shadow-[inset_0_-2px_0_var(--color-gold)]"
            >
              {l.label}
            </Link>
          ))}
          {n.more.length > 0 && (
            <div ref={moreRef} className="relative">
              <button
                type="button"
                aria-expanded={more}
                aria-controls="more-menu"
                onClick={() => setMore((v) => !v)}
                className="flex items-center gap-1.5 whitespace-nowrap py-2 text-[0.95rem] text-muted-dark transition-colors hover:text-paper aria-expanded:text-paper"
              >
                {t.more}
                <svg aria-hidden="true" viewBox="0 0 12 12" className={`h-3 w-3 transition-transform ${more ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M2.5 4.5 6 8l3.5-3.5" /></svg>
              </button>
              <ul id="more-menu" hidden={!more} className="absolute end-0 top-full mt-3 min-w-[220px] border border-white/10 bg-surface py-2 shadow-2xl">
                {n.more.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} aria-current={pathname === l.href ? "page" : undefined} className="block whitespace-nowrap px-5 py-2.5 text-[0.95rem] text-muted-dark hover:bg-surface-2 hover:text-paper aria-[current=page]:text-gold">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <Link href={n.switchTo.href} hrefLang={n.switchTo.lang} lang={n.switchTo.lang} className="whitespace-nowrap py-2 text-[0.95rem] text-gold hover:underline">
            {n.switchTo.label}
          </Link>
        </nav>
        <button
          ref={btnRef}
          type="button"
          className="flex h-11 w-11 items-center justify-center lg:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? t.close : t.menu}
          onClick={() => setOpen((v) => !v)}
        >
          <span aria-hidden="true" className="relative block h-3 w-6">
            <span className={`absolute inset-x-0 top-0 h-px bg-paper transition-transform ${open ? "translate-y-1.5 rotate-45" : ""}`} />
            <span className={`absolute inset-x-0 bottom-0 h-px bg-paper transition-transform ${open ? "-translate-y-1.5 -rotate-45" : ""}`} />
          </span>
        </button>
      </div>
      <nav id="mobile-menu" aria-label={t.main} hidden={!open} className="border-t border-line-dark lg:hidden">
        <ul className="container-x py-3">
          {all.map((l) => (
            <li key={l.href}>
              <Link href={l.href} aria-current={pathname === l.href ? "page" : undefined} className="flex min-h-[52px] items-center border-b border-line-dark text-lg aria-[current=page]:text-gold">
                {l.label}
              </Link>
            </li>
          ))}
          <li>
            <Link href={n.switchTo.href} hrefLang={n.switchTo.lang} lang={n.switchTo.lang} className="flex min-h-[52px] items-center text-lg text-gold">
              {n.switchTo.label}
            </Link>
          </li>
        </ul>
      </nav>
    </header>
  );
}
