import { notFound } from "next/navigation";
import { GuideArticle } from "@/components/GuideArticle";
import { getGuide, guidesByLang } from "@/content/guides";
import { pageMeta } from "@/lib/seo";

export const dynamicParams = false;
export function generateStaticParams() {
  return guidesByLang("he").map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const g = getGuide("he", (await params).slug);
  if (!g) return {};
  return pageMeta({ title: g.title, description: g.description, path: `/guides/${g.slug}/` });
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const g = getGuide("he", (await params).slug);
  if (!g) notFound();
  return <GuideArticle guide={g} />;
}
