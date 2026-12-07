import { PageHero } from "@/components/ui";
import { AdminApp } from "@/components/admin/AdminApp";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({ title: "ניהול פניות", description: "עמוד ניהול פרטי של The_brokers לפניות מוכרים ומחפשי רכב. הגישה בסיסמה בלבד.", path: "/admin/", noindex: true });

export default function Page() {
  return (
    <>
      <PageHero title="ניהול פניות" lead="כל הרכבים למכירה וכל מחפשי הרכב שהגיעו דרך האתר. העמוד פרטי ומוגן בסיסמה." />
      <section className="section">
        <div className="container-x">
          <AdminApp />
        </div>
      </section>
    </>
  );
}
