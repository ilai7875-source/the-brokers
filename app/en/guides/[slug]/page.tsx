import { notFound } from "next/navigation";
import { GuideArticle } from "@/components/GuideArticle";
import { getGuide, guidesByLang } from "@/content/guides";
import { pageMeta } from "@/lib/seo";

export const dynamicParams = false;
export function generateStaticParams() {
  return guidesByLang("en").map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const g = getGuide("en", (await params).slug);
  if (!g) return {};
  return pageMeta({ title: g.title, description: g.description, path: `/en/guides/${g.slug}/`, lang: "en" });
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const g = getGuide("en", (await params).slug);
  if (!g) notFound();
  return <GuideArticle guide={g} />;
}
