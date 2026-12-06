import { PageHero, WhatsAppButton, JsonLd } from "@/components/ui";
import { NotADealer } from "@/components/NotADealer";
import { pageMeta, founderLd } from "@/lib/seo";

export const metadata = pageMeta({
  title: "About: who is behind The_brokers",
  description: "Ilai Cohen, founder of The_brokers: about five years in the car trade, personal guidance, and full transparency about what is and isn't known about every car.",
  path: "/en/about/",
  lang: "en",
  alternate: "/about/",
});

export default function Page() {
  return (
    <>
      <PageHero eyebrow="About" title="Who is behind The_brokers" />
      <NotADealer lang="en" />
      <section className="section">
        <div className="container-x max-w-2xl space-y-6 text-lg leading-relaxed">
          <p className="text-2xl font-semibold">Hi, I&apos;m Ilai Cohen.</p>
          <p>I&apos;m 22, from northern Israel, a discharged combat soldier currently serving in the reserves. I studied at a yeshiva in Or Akiva, and took one principle from there into my business: finish what you start, and do it honestly.</p>
          <p>I&apos;ve been in the car trade for about five years. I&apos;ve closed deals, built relationships with professionals and lot owners, and seen up close how exhausting it is to sell or find a car alone. That&apos;s why I started The_brokers: a service that connects sellers with buyers and finds cars on request, so you deal with less and have more ways to close a deal.</p>
          <p>The business is still young, and I don&apos;t hide that. I don&apos;t promise a sale or a car, because that doesn&apos;t depend only on me. What does depend on me: hard work, availability, full transparency about what is and isn&apos;t known about each car, and personal guidance from the first message to the end.</p>
          <WhatsAppButton lang="en" variant="primary" label="Message Ilai on WhatsApp" />
        </div>
      </section>
      <JsonLd data={founderLd} />
    </>
  );
}
