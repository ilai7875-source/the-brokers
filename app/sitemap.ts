import type { MetadataRoute } from "next";
import { abs } from "@/lib/seo";
import { guides } from "@/content/guides";

export const dynamic = "force-static";

const he = ["/", "/sell/", "/find/", "/cars/", "/how-it-works/", "/fees/", "/ad-generator/", "/guides/", "/faq/", "/about/", "/privacy/", "/terms/", "/accessibility/"];
const en = ["/en/", "/en/sell/", "/en/find/", "/en/guides/", "/en/about/"];
const pairs: Record<string, string> = { "/": "/en/", "/sell/": "/en/sell/", "/find/": "/en/find/", "/guides/": "/en/guides/", "/about/": "/en/about/" };

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const entry = (path: string, priority: number): MetadataRoute.Sitemap[number] => {
    const heAlt = Object.entries(pairs).find(([, e]) => e === path)?.[0];
    const enAlt = pairs[path];
    const languages: Record<string, string> = {};
    if (enAlt) Object.assign(languages, { "he-IL": abs(path), en: abs(enAlt) });
    if (heAlt) Object.assign(languages, { "he-IL": abs(heAlt), en: abs(path) });
    return { url: abs(path), lastModified: now, priority, alternates: Object.keys(languages).length ? { languages } : undefined };
  };
  return [
    ...he.map((p) => entry(p, p === "/" ? 1 : ["/sell/", "/find/"].includes(p) ? 0.9 : 0.6)),
    ...en.map((p) => entry(p, p === "/en/" ? 0.8 : 0.6)),
    ...guides.map((g) => ({
      url: abs(`${g.lang === "he" ? "" : "/en"}/guides/${g.slug}/`),
      lastModified: new Date(g.updated),
      priority: 0.7,
    })),
  ];
}
