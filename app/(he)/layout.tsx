import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { JsonLd } from "@/components/ui";
import { organizationLd } from "@/lib/seo";
import { FloatingWhatsApp } from "@/components/FloatingWhatsApp";

export default function HebrewLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header lang="he" />
      <main id="main" tabIndex={-1} className="outline-none">
        {children}
      </main>
      <Footer lang="he" />
      <FloatingWhatsApp lang="he" />
      <JsonLd data={organizationLd} />
    </>
  );
}
