import { site } from "@/site.config";

/** סרטון רקע שקט ומעומעם מאחורי הכותרת. לא מוצג למי שביקש פחות תנועה, ולא נטען בכלל כשאין סרטון. */
export function HeroVideo() {
  if (!site.heroVideo) return null;
  return (
    <div aria-hidden="true" className="absolute inset-0">
      <video className="h-full w-full object-cover opacity-35 motion-reduce:hidden" src={site.heroVideo} autoPlay muted loop playsInline preload="metadata" />
      <div className="absolute inset-0 bg-gradient-to-l from-ink via-ink/70 to-ink/30" />
    </div>
  );
}
