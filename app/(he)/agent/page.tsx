import { PageHero } from "@/components/ui";
import { AgentApp } from "@/components/agent/AgentApp";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "לעובדי הרשת",
  description: "עמוד לעובדי הרשת של The_brokers: הרשמה, כניסה עם קוד אישי, צפייה בבקשות פתוחות והעלאת רכבים מתאימים.",
  path: "/agent/",
  noindex: true,
});

export default function Page() {
  return (
    <>
      <PageHero title="לעובדי הרשת" lead="מצאתם רכב שמתאים לאחד המחפשים? העלו אותו כאן. המערכת בודקת לבד שהוא מתאים, ובעל העסק מאשר לפני שהקונה רואה אותו." />
      <section className="section">
        <div className="container-x max-w-4xl">
          <AgentApp />
        </div>
      </section>
    </>
  );
}
