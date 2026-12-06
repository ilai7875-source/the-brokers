import { site } from "@/site.config";
import type { Lang } from "@/lib/whatsapp";

/**
 * מקום לסרטון ההסבר. כל עוד site.video.src ריק, מוצג תרשים שלבים סטטי.
 * כדי להוסיף סרטון: שמים MP4 ב-public/video, ממלאים src (ו-poster, captions) ב-site.config.ts.
 */
export function VideoSlot({ lang = "he" }: { lang?: Lang }) {
  const v = site.video;
  const t = lang === "he"
    ? {
        label: "סרטון הסבר: איך The_brokers עובד",
        steps: ["מוכר שולח פרטי רכב", "הרשת מפיצה ומחפשת", "קונה מקבל הצעה מסודרת"],
        note: "סרטון הסבר קצר יעלה כאן בקרוב.",
      }
    : {
        label: "Explainer video: how The_brokers works",
        steps: ["A seller sends car details", "The network shares and searches", "A buyer gets one organised offer"],
        note: "A short explainer video will be added here soon.",
      };

  if (v.src) {
    return (
      <figure>
        <video
          controls
          preload="none"
          playsInline
          poster={v.poster || undefined}
          className="aspect-video w-full rounded-sm bg-ink"
          aria-label={t.label}
        >
          <source src={v.src} type="video/mp4" />
          {v.captions && <track kind="captions" src={v.captions} srcLang={lang} label={lang === "he" ? "עברית" : "English"} default />}
        </video>
        <figcaption className="sr-only">{t.label}</figcaption>
      </figure>
    );
  }

  return (
    <figure className="rounded-sm border border-line-dark bg-surface p-6 md:p-10">
      <ol className="grid gap-6 md:grid-cols-3 md:gap-0">
        {t.steps.map((s, i) => (
          <li key={s} className="relative flex items-center gap-4 md:flex-col md:items-start md:pe-8">
            <span className="tabular flex h-10 w-10 shrink-0 items-center justify-center rounded-sm border border-gold text-gold" aria-hidden="true">
              {i + 1}
            </span>
            <span className="text-paper">{s}</span>
            {i < t.steps.length - 1 && (
              <span aria-hidden="true" className="absolute top-5 end-0 hidden h-px w-6 bg-gold md:block" />
            )}
          </li>
        ))}
      </ol>
      <figcaption className="mt-8 text-sm text-muted-dark">{t.note}</figcaption>
    </figure>
  );
}
