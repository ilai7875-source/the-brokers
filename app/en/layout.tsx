import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { JsonLd } from "@/components/ui";
import { organizationLd } from "@/lib/seo";
import { FloatingWhatsApp } from "@/components/FloatingWhatsApp";

export default function EnglishLayout({ children }: { children: React.ReactNode }) {
  return (
    <div lang="en" dir="ltr">
      <Header lang="en" />
      <main id="main" tabIndex={-1} className="outline-none">
        {children}
      </main>
      <Footer lang="en" />
      <FloatingWhatsApp lang="en" />
      <JsonLd data={organizationLd} />
    </div>
  );
}
