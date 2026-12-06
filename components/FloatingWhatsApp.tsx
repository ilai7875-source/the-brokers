import { site } from "@/site.config";
import { waLink, freeMessage, type Lang } from "@/lib/whatsapp";
import { WhatsAppIcon } from "./ui";

/** כפתור WhatsApp קבוע בפינה. מוצג רק בסוף הקוד כדי שלא יקדים את התוכן בסדר הקריאה. */
export function FloatingWhatsApp({ lang = "he" }: { lang?: Lang }) {
  const label = lang === "he" ? "כתבו לנו ב-WhatsApp (נפתח באפליקציה)" : "Message us on WhatsApp (opens the app)";
  return (
    <a
      href={waLink(site.whatsapp, freeMessage("general", lang))}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      title={label}
      className="fixed bottom-5 z-30 flex h-14 w-14 items-center justify-center rounded-sm border border-gold bg-ink text-paper shadow-[0_6px_24px_rgba(0,0,0,0.25)] transition-colors hover:bg-surface-2 ltr:right-5 rtl:left-5 print:hidden"
    >
      <WhatsAppIcon className="h-7 w-7" />
    </a>
  );
}
