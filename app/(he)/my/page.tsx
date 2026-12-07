import { PageHero } from "@/components/ui";
import { MyRequest } from "@/components/MyRequest";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({ title: "הפנייה שלי", description: "הקישור האישי לפנייה שלכם ב-The_brokers: צפייה בפרטים, הוספת תמונות ומחיקת הפנייה.", path: "/my/", noindex: true });

export default function Page() {
  return (
    <>
      <PageHero title="הפנייה שלי" />
      <section className="section">
        <div className="container-x max-w-4xl">
          <MyRequest lang="he" />
        </div>
      </section>
    </>
  );
}
