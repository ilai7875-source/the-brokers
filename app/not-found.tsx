import Link from "next/link";
import "./globals.css";

export default function NotFound() {
  return (
    <main id="main" className="on-dark flex min-h-screen items-center bg-ink text-paper">
      <div className="container-x py-24">
        <p className="eyebrow mb-4">404</p>
        <h1 className="text-3xl font-semibold md:text-5xl">העמוד לא נמצא</h1>
        <p className="mt-5 text-muted-dark">ייתכן שהקישור שגוי או שהעמוד הוסר.</p>
        <div className="mt-10 flex flex-wrap gap-4">
          <Link href="/" className="underline decoration-gold underline-offset-4">לדף הבית</Link>
          <Link href="/sell/" className="underline decoration-gold underline-offset-4">מכירת רכב</Link>
          <Link href="/find/" className="underline decoration-gold underline-offset-4">איתור רכב</Link>
          <Link href="/en/" lang="en" className="underline decoration-gold underline-offset-4">English</Link>
        </div>
      </div>
    </main>
  );
}
