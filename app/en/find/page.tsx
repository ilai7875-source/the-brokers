import { PageHero, Steps, WhatsAppButton, JsonLd, btnClass, SectionHeading } from "@/components/ui";
import { BuyerForm } from "@/components/forms/BuyerForm";
import { PackageExample } from "@/components/PackageExample";
import { NotADealer } from "@/components/NotADealer";
import { pageMeta, serviceLd } from "@/lib/seo";

const desc = "Looking for a used car in Israel? Tell The_brokers what you need and your budget, and a network of agents, car-trade contacts and lot owners searches for you.";
export const metadata = pageMeta({ title: "Find a used car in Israel, on request", description: desc, path: "/en/find/", lang: "en", alternate: "/find/" });

export default function Page() {
  return (
    <>
      <PageHero eyebrow="Find a car" title="Looking for a car? Tell us what you need, and we'll search for you." lead="Dozens of agents, contacts and lot owners search according to your requirements. Every offer reaches you as one organised message.">
        <div className="flex flex-col gap-3 sm:flex-row">
          <a href="#form" className={btnClass("gold")}>Send a short request</a>
          <WhatsAppButton kind="buy" lang="en" variant="outline-light" />
        </div>
      </PageHero>
      <NotADealer lang="en" />
      <section className="section" id="form">
        <div className="container-x grid gap-12 lg:grid-cols-[1fr_1.6fr]">
          <div>
            <h2 className="text-[1.6rem] font-semibold md:text-3xl">A short questionnaire, and we search for exactly what you want</h2>
            <span className="rule-gold mt-5" aria-hidden="true" />
            <p className="mt-5 text-muted">Only a model (or openness to suggestions), budget, area, timing and contact details are required. Every extra preference helps us offer only cars that truly fit. No sign-up needed.</p>
          </div>
          <BuyerForm lang="en" />
        </div>
      </section>
      <section className="on-dark section bg-ink text-paper">
        <div className="container-x">
          <SectionHeading eyebrow="The process" title="From request to offer" />
          <Steps items={[
            { title: "We record your request", text: "We make sure we understood you and agree on terms." },
            { title: "The network searches", text: "Agents, contacts, lot owners, groups and listing sites." },
            { title: "We filter", text: "We check offers match your request and fill in missing details." },
            { title: "You get one organised offer per car", text: "Then you inspect the car and decide." },
          ]} />
        </div>
      </section>
      <section className="section">
        <div className="container-x grid gap-12 lg:grid-cols-2">
          <SectionHeading eyebrow="Car package" title="What an offer from us looks like" lead="Everything known in one place, and anything unknown clearly marked. An independent inspection is always recommended." />
          <PackageExample lang="en" />
        </div>
      </section>
      <JsonLd data={serviceLd("Used car search on request", desc, "/en/find/")} />
    </>
  );
}
