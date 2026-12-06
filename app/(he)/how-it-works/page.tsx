import { PageHero, SectionHeading, Steps, LinkButton, JsonLd } from "@/components/ui";
import { VideoSlot } from "@/components/VideoSlot";
import { PackageExample } from "@/components/PackageExample";
import { NotADealer } from "@/components/NotADealer";
import { pageMeta, breadcrumbLd } from "@/lib/seo";
import { site } from "@/site.config";

export const metadata = pageMeta({
  title: "איך זה עובד: שני מסלולים, שתי רשתות נפרדות",
  description: "איך The_brokers עובד: מסלול מכירה דרך רשת הפצה, ומסלול איתור רכב דרך רשת סוכנים ובעלי מגרשים. מה אנחנו עושים, ומה אנחנו לא.",
  path: "/how-it-works/",
});

export default function Page() {
  return (
    <>
      <PageHero eyebrow="איך זה עובד" title="שני מסלולים, שתי רשתות נפרדות." lead="אנחנו לא קונים ולא מוכרים רכבים. אנחנו מחברים בין הצדדים, מסדרים את המידע ומסננים פניות." />
      <NotADealer />

      <section className="section" aria-labelledby="sell-h">
        <div className="container-x">
          <SectionHeading eyebrow="מסלול א׳" title="מכירת רכב" lead={`רשת ההפצה כוללת ${site.networkClaim}. המשתתפים הם אנשים פרטיים שמפיצים רכבים בערוצים שלהם: קבוצות WhatsApp ו-Facebook, אינסטגרם, טיקטוק, יוטיוב, סנאפצ'ט וקשרים אישיים. אין ערוץ אחד, ואין התחייבות לכמות פרסומים.`} />
          <Steps
            items={[
              { title: "נכנסים למסלול מכירה", text: "שולחים הודעה חופשית או ממלאים טופס קצר." },
              { title: "מוסרים פרטים ותמונות", text: "מה שידוע. מה שלא ידוע מסומן." },
              { title: "אנחנו בודקים ומסדרים", text: "מארגנים את הכול לחבילת רכב אחת." },
              { title: "מאשרים איתכם", text: "את החבילה ואת תנאי העמלה, לפני שמתחילים." },
              { title: "הפצה ברשת", text: "בלי השם והטלפון שלכם." },
              { title: "פניות מגיעות אלינו", text: "מסננים ומעבירים לכם רק את הרלוונטיות." },
              { title: "עדכונים והתקדמות", text: "ממשיכים מול קונים פוטנציאליים עד סגירה, או עד שמחליטים לעצור." },
            ]}
          />
        </div>
      </section>

      <section className="on-dark section bg-ink text-paper" aria-labelledby="find-h">
        <div className="container-x">
          <SectionHeading eyebrow="מסלול ב׳" title="איתור רכב לפי דרישה" lead="רשת איתור נפרדת: עשרות סוכנים, אנשי קשר בתחום הרכב ובעלי מגרשים. הם מחפשים גם בקבוצות, ברשתות חברתיות ובאתרי מודעות." />
          <Steps
            items={[
              { title: "שולחים דרישה", text: "דגם, תקציב והעדפות, ב-WhatsApp או בטופס." },
              { title: "מתעדים ומעבירים לאיתור", text: "מוודאים שהבנו נכון, ומסכמים תנאים." },
              { title: "הרשת מחפשת", text: "בכל המקורות שלה במקביל." },
              { title: "בודקים ומסדרים", text: "מסננים הצעות שלא מתאימות, ומשלימים פרטים." },
              { title: "חבילה מסודרת", text: "כל רכב מתאים מגיע אליכם בהודעה אחת." },
              { title: "אתם בודקים ומחליטים", text: "בדיקה עצמאית של הרכב, ואז התקדמות מול הגורם הרלוונטי." },
            ]}
          />
        </div>
      </section>

      <section className="section">
        <div className="container-x grid gap-12 lg:grid-cols-2">
          <div>
            <SectionHeading eyebrow="חבילת רכב" title="כל הצעה במקום אחד" lead="תמונות, יצרן ודגם, שנתון וגימור, קילומטראז', יד, מחיר, אזור, מנוע ותיבה, היסטוריית טיפולים ותאונות אם נמסרה, ותוספות. מה שלא נמסר, או נמסר ולא אומת, מסומן במפורש." />
          </div>
          <PackageExample />
        </div>
      </section>

      <section className="on-dark section bg-ink text-paper">
        <div className="container-x grid gap-12 lg:grid-cols-2 lg:items-center">
          <SectionHeading eyebrow="בקצרה" title="ככה זה נראה" />
          <VideoSlot />
        </div>
      </section>

      <section className="section">
        <div className="container-x max-w-3xl">
          <SectionHeading eyebrow="חשוב לדעת" title="מה אנחנו לא" />
          <ul className="grid gap-4 text-lg">
            <li>לא מגרש רכבים, ולא מחזיקים מלאי.</li>
            <li>לא מבטיחים פרסום, מכירה, מציאת רכב או זמנים.</li>
            <li>לא מחליפים בדיקה מקצועית עצמאית של הרכב על ידי הקונה.</li>
            <li>לא מציגים מידע שלא אומת כאילו נבדק.</li>
          </ul>
          <div className="mt-10 flex flex-wrap gap-3">
            <LinkButton href="/sell/">למכור רכב</LinkButton>
            <LinkButton href="/find/" variant="outline">לחפש רכב</LinkButton>
          </div>
        </div>
      </section>
      <JsonLd data={breadcrumbLd([{ name: "דף הבית", path: "/" }, { name: "איך זה עובד", path: "/how-it-works/" }])} />
    </>
  );
}
