"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { btnClass, WhatsAppIcon } from "../ui";
import { site } from "@/site.config";
import { waLink, MAX_MESSAGE_LENGTH, type Lang } from "@/lib/whatsapp";

const T = {
  he: {
    step: (i: number, n: number) => `שלב ${i} מתוך ${n}`,
    next: "המשך",
    back: "חזרה",
    skip: "דלג על השלב",
    previewTitle: "ההודעה שלך",
    previewLead: "אפשר לערוך את הטקסט לפני השליחה. שום דבר לא יישלח עד שתלחצו \"שליחה\" בתוך WhatsApp.",
    open: "פתיחת WhatsApp עם ההודעה",
    sr: "(נפתח ב-WhatsApp)",
    tooLong: (n: number) => `ההודעה ארוכה (${n} תווים). מומלץ לקצר אותה כדי שתיפתח בכל מכשיר.`,
    copy: "העתקת ההודעה",
    copied: "ההודעה הועתקה",
    textareaLabel: "טקסט ההודעה",
  },
  en: {
    step: (i: number, n: number) => `Step ${i} of ${n}`,
    next: "Continue",
    back: "Back",
    skip: "Skip this step",
    previewTitle: "Your message",
    previewLead: "You can edit the text before sending. Nothing is sent until you press \"Send\" inside WhatsApp.",
    open: "Open WhatsApp with this message",
    sr: "(opens WhatsApp)",
    tooLong: (n: number) => `The message is long (${n} characters). Consider shortening it so it opens on every device.`,
    copy: "Copy message",
    copied: "Message copied",
    textareaLabel: "Message text",
  },
};

export type StepDef = { title: string; content: ReactNode; skippable?: boolean };

export function FormShell({
  lang,
  steps,
  validateStep,
  buildMessage,
  previewExtra,
  canSend,
  formLabel,
}: {
  lang: Lang;
  steps: StepDef[];
  /** מחזיר true אם אפשר להתקדם מהשלב */
  validateStep: (index: number) => Promise<boolean>;
  buildMessage: () => string;
  /** תוכן נוסף במסך התצוגה המקדימה (למשל הסכמה) */
  previewExtra?: ReactNode;
  canSend: boolean;
  formLabel: string;
}) {
  const t = T[lang];
  const total = steps.length + 1;
  const [index, setIndex] = useState(0);
  const [message, setMessage] = useState("");
  const [copied, setCopied] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const first = useRef(true);
  const isPreview = index === steps.length;

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    headingRef.current?.focus();
  }, [index]);

  async function next() {
    const ok = await validateStep(index);
    if (!ok) return;
    if (index === steps.length - 1) setMessage(buildMessage());
    setIndex((i) => i + 1);
  }
  function skip() {
    if (index === steps.length - 1) setMessage(buildMessage());
    setIndex((i) => i + 1);
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      /* העתקה לא נתמכת: המשתמש יכול לסמן ולהעתיק ידנית */
    }
  }

  const current = isPreview ? { title: t.previewTitle } : steps[index];

  return (
    <form
      aria-label={formLabel}
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        if (!isPreview) void next();
      }}
      className="rounded-sm border border-line bg-white p-5 md:p-10"
    >
      <div className="mb-8">
        <p className="tabular mb-3 text-sm text-muted" aria-live="polite">{t.step(index + 1, total)}</p>
        <div className="flex gap-1.5" aria-hidden="true">
          {Array.from({ length: total }).map((_, i) => (
            <span key={i} className={`h-0.5 flex-1 ${i <= index ? "bg-gold" : "bg-line"}`} />
          ))}
        </div>
        <h3 ref={headingRef} tabIndex={-1} className="mt-6 text-xl font-semibold outline-none md:text-2xl">
          {current.title}
        </h3>
      </div>

      {!isPreview && <div className="grid gap-6">{steps[index].content}</div>}

      {isPreview && (
        <div className="grid gap-5">
          <p className="text-muted">{t.previewLead}</p>
          <label className="sr-only" htmlFor="wa-message">{t.textareaLabel}</label>
          <textarea
            id="wa-message"
            dir="auto"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows={14}
            className="field-input font-sans text-[0.95rem] leading-relaxed"
          />
          {message.length > MAX_MESSAGE_LENGTH && <p className="field-error" role="status">{t.tooLong(message.length)}</p>}
          {previewExtra}
          <div className="flex flex-col gap-3 sm:flex-row">
            {canSend && message.trim() ? (
              <a
                href={waLink(site.whatsapp, message)}
                target="_blank"
                rel="noopener noreferrer"
                className={btnClass("primary")}
              >
                <WhatsAppIcon />
                {t.open}
                <span className="sr-only"> {t.sr}</span>
              </a>
            ) : (
              <button type="button" disabled className={btnClass("primary", "cursor-not-allowed opacity-40")}>
                <WhatsAppIcon />
                {t.open}
              </button>
            )}
            <button type="button" onClick={copy} className={btnClass("outline")}>
              {copied ? t.copied : t.copy}
            </button>
          </div>
          <p className="sr-only" aria-live="polite">{copied ? t.copied : ""}</p>
        </div>
      )}

      <div className="mt-10 flex flex-wrap items-center gap-3 border-t border-line pt-6">
        {index > 0 && (
          <button type="button" onClick={() => setIndex((i) => i - 1)} className={btnClass("outline")}>
            {t.back}
          </button>
        )}
        {!isPreview && (
          <button type="submit" className={btnClass("primary")}>
            {t.next}
          </button>
        )}
        {!isPreview && steps[index].skippable && (
          <button type="button" onClick={skip} className="min-h-[52px] px-3 text-muted underline underline-offset-4 hover:text-ink">
            {t.skip}
          </button>
        )}
      </div>
    </form>
  );
}
