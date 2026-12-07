import { PageHero, Steps, WhatsAppButton, JsonLd, btnClass, SectionHeading } from "@/components/ui";
import { SellerForm } from "@/components/forms/SellerForm";
import { NotADealer } from "@/components/NotADealer";
import { pageMeta, serviceLd } from "@/lib/seo";
import { site } from "@/site.config";

const desc = "Sell your used car in Israel without the hassle. Send details and photos on WhatsApp, and The_brokers shares your car with a nationwide network and filters enquiries for you.";
export const metadata = pageMeta({ title: "Sell your used car in Israel", description: desc, path: "/en/sell/", lang: "en", alternate: "/sell/" });

export default function Page() {
  return (
    <>
      <PageHero eyebrow="Sell a car" title="Selling a car? Send us the details, and more people will see it." lead={`Your car goes out to a distribution network with ${site.networkClaimEn}. Enquiries come to us, and you only get the relevant ones.`}>
        <div className="flex flex-col gap-3 sm:flex-row">
          <a href="#form" className={btnClass("gold")}>Fill in a short form</a>
          <WhatsAppButton kind="sell" lang="en" variant="outline-light" />
        </div>
      </PageHero>
      <NotADealer lang="en" />
      <section className="section" id="form">
        <div className="container-x grid gap-12 lg:grid-cols-[1fr_1.6fr]">
          <div>
            <h2 className="text-[1.6rem] font-semibold md:text-3xl">All the details once, no rounds of questions</h2>
            <span className="rule-gold mt-5" aria-hidden="true" />
            <p className="mt-5 text-muted">The more complete the details and photos, the faster buyers decide and the fewer questions you answer again and again. No sign-up needed. At the end your details are saved with us, you get a personal link for updates, and you send us an organised WhatsApp message.</p>
          </div>
          <SellerForm lang="en" />
        </div>
      </section>
      <section className="on-dark section bg-ink text-paper">
        <div className="container-x">
          <SectionHeading eyebrow="After you send" title="What happens next" />
          <Steps items={[
            { title: "We review and organise", text: "We go over the details and photos and ask for anything missing." },
            { title: "We confirm with you", text: "You approve what will be shared, and the fee terms, before we start." },
            { title: "We distribute", text: "Your car goes out without your name or phone number." },
            { title: "We filter enquiries", text: "Buyers contact us; we pass on the relevant ones and keep you updated." },
          ]} />
          <p className="mt-8 text-muted-dark">We can't guarantee publication, a sale, or a timeframe.</p>
        </div>
      </section>
      <JsonLd data={serviceLd("Used car sale through a distribution network", desc, "/en/sell/")} />
    </>
  );
}
