import { site } from "@/site.config";
import { btnClass, WhatsAppIcon } from "./ui";
import { freeMessage, waLink, type Lang } from "@/lib/whatsapp";

/** כפתור לאישור התקנון בהודעת WhatsApp, לאנשים שפונים ישירות ולא דרך הטפסים */
export function TermsApproval({ lang = "he" }: { lang?: Lang }) {
  const t = lang === "he"
    ? { title: "אישור התקנון ב-WhatsApp", lead: "פניתם אלינו ישירות ב-WhatsApp? לחצו כדי לשלוח לנו הודעת אישור מוכנה. ההודעה נשלחת רק אחרי שתלחצו \"שליחה\" ב-WhatsApp.", btn: "אישור התקנון ב-WhatsApp", sr: "(נפתח ב-WhatsApp)" }
    : { title: "Accept the terms on WhatsApp", lead: "Contacted us directly on WhatsApp? Tap to send us a ready-made approval message. Nothing is sent until you press \"Send\" in WhatsApp.", btn: "Accept the terms on WhatsApp", sr: "(opens WhatsApp)" };
  return (
    <div className="mt-12 rounded-sm border border-gold bg-white p-6 not-prose">
      <h2 className="!mt-0">{t.title}</h2>
      <p>{t.lead}</p>
      <a href={waLink(site.whatsapp, freeMessage("terms", lang))} target="_blank" rel="noopener noreferrer" className={btnClass("primary", "!no-underline !text-paper")}>
        <WhatsAppIcon />
        {t.btn}
        <span className="sr-only"> {t.sr}</span>
      </a>
    </div>
  );
}
