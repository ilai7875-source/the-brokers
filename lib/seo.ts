import type { Metadata } from "next";
import { site } from "@/site.config";

export const abs = (path: string) => new URL(path, site.url).toString();

/** מטא-דאטה אחידה לכל עמוד: כותרת, תיאור, canonical, hreflang ו-Open Graph */
export function pageMeta({
  title,
  description,
  path,
  lang = "he",
  alternate,
  noindex = false,
}: {
  title: string;
  description: string;
  path: string;
  lang?: "he" | "en";
  /** הנתיב המקביל בשפה השנייה, אם קיים */
  alternate?: string;
  noindex?: boolean;
}): Metadata {
  const languages: Record<string, string> = {};
  if (lang === "he") {
    languages["he-IL"] = abs(path);
    if (alternate) languages["en"] = abs(alternate);
  } else {
    languages["en"] = abs(path);
    if (alternate) languages["he-IL"] = abs(alternate);
  }
  const fullTitle = title.includes("The_brokers") ? title : `${title} | The_brokers`;
  return {
    title: fullTitle,
    description,
    alternates: { canonical: abs(path), languages },
    openGraph: {
      title: fullTitle,
      description,
      url: abs(path),
      siteName: site.name,
      locale: lang === "he" ? "he_IL" : "en_US",
      type: "website",
      images: [{ url: abs("/og.png"), width: 1200, height: 630, alt: "The_brokers" }],
    },
    twitter: { card: "summary_large_image", title: fullTitle, description, images: [abs("/og.png")] },
    robots: noindex ? { index: false, follow: false } : undefined,
  };
}

export const organizationLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": abs("/#organization"),
  name: site.name,
  alternateName: ["The Brokers", "דה ברוקרס", "הברוקרס"],
  url: abs("/"),
  logo: abs("/icon-512.png"),
  description:
    "מתווך רכב בלבד: לא מגרש, לא סוחר ולא סוכנות רכב. The_brokers מחבר בין מוכרי רכב פרטיים לקונים ומאתר רכבים לפי דרישה בישראל. התקשורת מתבצעת ב-WhatsApp.",
  areaServed: { "@type": "Country", name: "Israel" },
  founder: { "@id": abs("/about/#founder") },
  contactPoint: {
    "@type": "ContactPoint",
    contactType: "customer service",
    url: `https://wa.me/${site.whatsapp}`,
    availableLanguage: ["Hebrew", "English"],
  },
  knowsAbout: ["מכירת רכב יד שנייה", "איתור רכב משומש", "העברת בעלות ברכב", "בדיקת רכב לפני קנייה"],
};

export const founderLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  "@id": abs("/about/#founder"),
  name: site.owner,
  alternateName: site.ownerEn,
  jobTitle: "מייסד The_brokers",
  worksFor: { "@id": abs("/#organization") },
  url: abs("/about/"),
};

export function serviceLd(name: string, description: string, path: string) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name,
    description,
    url: abs(path),
    provider: { "@id": abs("/#organization") },
    areaServed: { "@type": "Country", name: "Israel" },
    serviceType: "Car brokerage",
  };
}

export function faqLd(items: { q: string; a: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((i) => ({
      "@type": "Question",
      name: i.q,
      acceptedAnswer: { "@type": "Answer", text: i.a },
    })),
  };
}

export function breadcrumbLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: abs(it.path) })),
  };
}
