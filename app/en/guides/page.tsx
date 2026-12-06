import { GuideIndex } from "@/components/GuideIndex";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Guides to buying and selling a used car in Israel",
  description: "Practical guides for buying or selling a used car in Israel: history checks, liens, inspection, safe payment and ownership transfer.",
  path: "/en/guides/",
  lang: "en",
  alternate: "/guides/",
});

export default function Page() {
  return <GuideIndex lang="en" />;
}
