import { GuideIndex } from "@/components/GuideIndex";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "מדריכים למכירה וקנייה של רכב יד שנייה",
  description: "מדריכים מעשיים: איך מוכרים רכב בלי להתעסק, מה לבדוק לפני קניית רכב משומש, העברת בעלות בבטחה, ומה ההבדל בין מתווך, מגרש ומכירה עצמאית.",
  path: "/guides/",
  alternate: "/en/guides/",
});

export default function Page() {
  return <GuideIndex lang="he" />;
}
