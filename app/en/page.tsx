import Link from "next/link";
import { LinkButton, SectionHeading, Accordion, JsonLd } from "@/components/ui";
import { VideoSlot } from "@/components/VideoSlot";
import { NotADealer } from "@/components/NotADealer";
import { pageMeta, faqLd } from "@/lib/seo";
import { site } from "@/site.config";

export const metadata = pageMeta({
  title: "The_brokers | Sell or find a used car in Israel without the hassle",
  description:
    "Selling or buying a used car in Israel? The_brokers connects private sellers with buyers and finds cars on request through a nationwide network. Message us on WhatsApp.",
  path: "/en/",
  lang: "en",
  alternate: "/",
});

const faq = [
  { q: "Do you buy the car?", a: "No. We are not a dealership and we hold no stock. We are brokers: we connect private sellers with buyers, and find cars on request." },
  { q: "How much does it cost?", a: "The fee is agreed individually, depending on the service and the deal, and always in advance, before any work starts. Asking questions costs nothing." },
  { q: "Do you guarantee a sale, or that you'll find a car?", a: "No. We increase how many people see your car, or how many people search for you, but no one can honestly guarantee a sale or a find." },
  { q: "Do you speak English?", a: "Yes. Message us on WhatsApp in English." },
];

export default function Home() {
  return (
    <>
      <section className="on-dark bg-ink text-paper">
        <div className="container-x pt-16 pb-20 md:pt-28 md:pb-32">
          <p className="eyebrow mb-5">Private car brokerage · Car search on request · Israel</p>
          <h1 className="max-w-3xl text-[2.1rem] leading-[1.15] font-semibold md:text-[3.5rem]">
            Selling or looking for a car in Israel? We connect both sides.
          </h1>
          <span className="rule-gold mt-7" aria-hidden="true" />
          <p className="mt-7 max-w-xl text-xl text-muted-dark">Less hassle. More ways to close a deal.</p>
          <div className="mt-12 grid max-w-xl gap-3 sm:grid-cols-2">
            <LinkButton href="/en/sell/" variant="gold" className="min-h-[60px] text-lg">I want to sell a car</LinkButton>
            <LinkButton href="/en/find/" variant="outline-light" className="min-h-[60px] text-lg">I&apos;m looking for a car</LinkButton>
          </div>
          <p className="mt-6 text-sm text-muted-dark">We are not a car lot. We are brokers.</p>
        </div>
      </section>

      <NotADealer lang="en" />

      <section className="section">
        <div className="container-x grid gap-12 md:grid-cols-2 md:items-start">
          <SectionHeading
            eyebrow="Why people use us"
            title="Built for people who don't have time"
            lead={`Relocating, busy, or new to Israel? Our distribution network has ${site.networkClaimEn}, and a separate search network of dozens of agents, contacts and lot owners looks for cars on request.`}
          />
          <ul className="grid gap-4 text-lg">
            <li><strong>Sellers:</strong> your car reaches many potential buyers, without your name and number being passed around.</li>
            <li><strong>Buyers:</strong> each matching car arrives as one organised offer, with anything unverified clearly marked.</li>
            <li><strong>Everyone:</strong> one WhatsApp chat, in Hebrew or English.</li>
            <li><Link href="/en/guides/" className="underline decoration-gold underline-offset-4">Read our guides</Link> on buying and selling in Israel.</li>
          </ul>
        </div>
      </section>

      <section className="on-dark section bg-ink text-paper">
        <div className="container-x grid gap-12 lg:grid-cols-2 lg:items-center">
          <SectionHeading eyebrow="How it works" title="Two services, two separate networks" />
          <VideoSlot lang="en" />
        </div>
      </section>

      <section className="section">
        <div className="container-x grid gap-12 md:grid-cols-[1fr_1.4fr]">
          <SectionHeading eyebrow="FAQ" title="Before you start" />
          <Accordion items={faq} />
        </div>
      </section>
      <JsonLd data={faqLd(faq)} />
    </>
  );
}
