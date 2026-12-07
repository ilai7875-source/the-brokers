import { PageHero } from "@/components/ui";
import { MyRequest } from "@/components/MyRequest";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({ title: "My request", description: "Your personal link to your The_brokers request: view the details, add photos or delete the request.", path: "/en/my/", lang: "en", noindex: true });

export default function Page() {
  return (
    <>
      <PageHero title="My request" />
      <section className="section">
        <div className="container-x max-w-4xl">
          <MyRequest lang="en" />
        </div>
      </section>
    </>
  );
}
