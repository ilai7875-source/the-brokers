"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { btnClass, WhatsAppIcon } from "../ui";
import { site } from "@/site.config";
import { waLink, MAX_MESSAGE_LENGTH, type Lang, type SavedInfo } from "@/lib/whatsapp";

export type SubmitOutcome = { saved: SavedInfo; link?: string; error?: string };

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
    finish: "שמירה והמשך לשליחה",
    saving: "שומרים את הפרטים…",
    savedTitle: (ref: string) => `הפרטים נשמרו. מספר הפנייה שלך: ${ref}`,
    savedLead: "זה הקישור האישי שלך. דרכו אפשר לחזור בכל זמן, להוסיף תמונות או למחוק את הפנייה. כדאי לשמור אותו.",
    copyLink: "העתקת הקישור האישי",
    linkCopied: "הקישור הועתק",
    saveFailed: "לא הצלחנו לשמור את הפרטים באתר כרגע. אפשר עדיין לשלוח אותם ב-WhatsApp, והכול יגיע אלינו.",
    lastStep: "השלב האחרון: לחצו כדי לפתוח את WhatsApp ולשלוח לנו את ההודעה.",
    progress: (p: number) => `השלמת ${p}% מהפרטים`,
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
    finish: "Save and continue",
    saving: "Saving your details…",
    savedTitle: (ref: string) => `Saved. Your reference number: ${ref}`,
    savedLead: "This is your personal link. Use it any time to come back, add photos or delete your request. Keep it somewhere safe.",
    copyLink: "Copy personal link",
    linkCopied: "Link copied",
    saveFailed: "We couldn't save your details on the website right now. You can still send them on WhatsApp and everything will reach us.",
    lastStep: "Last step: open WhatsApp and send us the message.",
    progress: (p: number) => `${p}% of the details completed`,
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
  submit,
  progress,
  progressNote,
}: {
  lang: Lang;
  steps: StepDef[];
  /** מחזיר true אם אפשר להתקדם מהשלב */
  validateStep: (index: number) => Promise<boolean>;
  buildMessage: (saved: SavedInfo) => string;
  /** שמירה בשרת בסוף השלב האחרון. מקבל פונקציה לעדכון טקסט ההתקדמות. */
  submit?: (onStatus: (text: string) => void) => Promise<SubmitOutcome>;
  /** כמה מהטופס מולא, בין 0 ל-1 */
  progress?: number;
  progressNote?: string;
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
  const [busy, setBusy] = useState("");
  const [outcome, setOutcome] = useState<SubmitOutcome | null>(null);
  const [linkCopied, setLinkCopied] = useState(false);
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

  async function finish() {
    if (!submit) {
      setMessage(buildMessage(null));
      return;
    }
    setBusy(t.saving);
    try {
      const out = await submit((text) => setBusy(text));
      setOutcome(out);
      setMessage(buildMessage(out.saved));
    } catch {
      setOutcome({ saved: null, error: "failed" });
      setMessage(buildMessage(null));
    } finally {
      setBusy("");
    }
  }

  async function next() {
    if (busy) return;
    const ok = await validateStep(index);
    if (!ok) return;
    if (index === steps.length - 1) await finish();
    setIndex((i) => i + 1);
  }
  async function skip() {
    if (index === steps.length - 1) await finish();
    setIndex((i) => i + 1);
  }

  async function copyLink() {
    if (!outcome?.link) return;
    try {
      await navigator.clipboard.writeText(outcome.link);
      setLinkCopied(true);
      setTimeout(() => setLinkCopied(false), 2500);
    } catch {
      /* העתקה לא נתמכת */
    }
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
        {progress !== undefined && !isPreview && (
          <div className="mt-5 rounded-sm bg-paper p-4">
            <div className="flex items-baseline justify-between gap-3">
              <p className="tabular text-sm font-medium">{t.progress(Math.round(progress * 100))}</p>
            </div>
            <div className="mt-2 h-1.5 w-full bg-line" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress * 100)} aria-label={t.progress(Math.round(progress * 100))}>
              <div className="h-full bg-gold transition-all" style={{ width: `${Math.round(progress * 100)}%` }} />
            </div>
            {progressNote && <p className="mt-2 text-sm text-muted">{progressNote}</p>}
          </div>
        )}
        <h3 ref={headingRef} tabIndex={-1} className="mt-6 text-xl font-semibold outline-none md:text-2xl">
          {current.title}
        </h3>
      </div>

      {!isPreview && <div className="grid gap-6">{steps[index].content}</div>}
      <p className="sr-only" aria-live="polite">{busy}</p>

      {isPreview && (
        <div className="grid gap-5">
          {outcome?.saved?.ref && (
            <div className="rounded-sm border border-gold bg-paper p-5" role="status">
              <p className="font-semibold">{t.savedTitle(outcome.saved.ref)}</p>
              {outcome.link && (
                <>
                  <p className="mt-2 text-sm text-muted">{t.savedLead}</p>
                  <p dir="ltr" className="mt-3 break-all rounded-sm bg-white p-3 text-sm">{outcome.link}</p>
                  <button type="button" onClick={copyLink} className={btnClass("outline", "mt-3")}>
                    {linkCopied ? t.linkCopied : t.copyLink}
                  </button>
                </>
              )}
            </div>
          )}
          {outcome?.error && <p className="rounded-sm border border-line bg-paper p-4 text-sm" role="status">{t.saveFailed}</p>}
          <p className="font-medium">{t.lastStep}</p>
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
        {index > 0 && !busy && (
          <button type="button" onClick={() => setIndex((i) => i - 1)} className={btnClass("outline")}>
            {t.back}
          </button>
        )}
        {!isPreview && (
          <button type="submit" disabled={!!busy} aria-busy={!!busy} className={btnClass("primary", `order-first w-full sm:order-none sm:w-auto sm:min-w-[180px] ${busy ? "opacity-60" : ""}`)}>
            {busy || (index === steps.length - 1 && submit ? t.finish : t.next)}
          </button>
        )}
        {!isPreview && !busy && steps[index].skippable && (
          <button type="button" onClick={skip} className="min-h-[52px] px-3 text-muted underline underline-offset-4 hover:text-ink">
            {t.skip}
          </button>
        )}
      </div>
    </form>
  );
}
