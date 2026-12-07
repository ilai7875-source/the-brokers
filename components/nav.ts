import type { Lang } from "@/lib/whatsapp";

export const nav: Record<Lang, { main: { href: string; label: string }[]; more: { href: string; label: string }[]; legal: { href: string; label: string }[]; switchTo: { href: string; label: string; lang: string } }> = {
  he: {
    main: [
      { href: "/sell/", label: "מכירת רכב" },
      { href: "/find/", label: "איתור רכב" },
      { href: "/cars/", label: "רכבים זמינים" },
      { href: "/how-it-works/", label: "איך זה עובד" },
    ],
    more: [
      { href: "/fees/", label: "עמלות" },
      { href: "/guides/", label: "מדריכים" },
      { href: "/faq/", label: "שאלות נפוצות" },
      { href: "/ad-generator/", label: "מחולל מודעה" },
      { href: "/about/", label: "אודות" },
      { href: "/agent/", label: "לעובדי הרשת" },
    ],
    legal: [
      { href: "/terms/", label: "תקנון" },
      { href: "/privacy/", label: "מדיניות פרטיות" },
      { href: "/accessibility/", label: "הצהרת נגישות" },
    ],
    switchTo: { href: "/en/", label: "English", lang: "en" },
  },
  en: {
    main: [
      { href: "/en/sell/", label: "Sell a car" },
      { href: "/en/find/", label: "Find a car" },
      { href: "/en/guides/", label: "Guides" },
      { href: "/en/about/", label: "About" },
    ],
    more: [],
    legal: [
      { href: "/terms/", label: "Terms (Hebrew)" },
      { href: "/privacy/", label: "Privacy (Hebrew)" },
      { href: "/accessibility/", label: "Accessibility (Hebrew)" },
    ],
    switchTo: { href: "/", label: "עברית", lang: "he" },
  },
};
