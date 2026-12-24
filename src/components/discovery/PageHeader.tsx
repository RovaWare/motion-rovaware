import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export default function DiscoveryPageHeader({
  eyebrow,
  title,
  accentItalic,
  description,
  chips,
}: {
  eyebrow: string;
  title: string;
  accentItalic?: string;
  description: string;
  chips?: string[];
}) {
  return (
    <section className="border-b border-slate-900/[0.07] bg-gradient-to-b from-[#eef2ff] via-graphite to-graphite">
      <div className="container-rw pb-10 pt-12 md:pb-14 md:pt-20">
        <div className="flex items-center gap-2 text-xs text-cream-muted">
          <Link href="/" className="transition hover:text-gold">Home</Link>
          <span className="text-slate-400">/</span>
          <span className="text-gold">{eyebrow}</span>
        </div>
        <h1 className="mt-5 max-w-4xl font-display text-4xl font-semibold leading-[1.03] tracking-[-0.04em] text-cream sm:text-6xl lg:text-7xl">
          {title}{accentItalic ? <>{" "}<span className="font-serif-display font-normal italic text-gold-soft">{accentItalic}</span></> : null}
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-relaxed text-cream-muted md:text-lg">{description}</p>
        {chips && chips.length > 0 && (
          <div className="mt-7 flex flex-wrap items-center gap-2.5">
            {chips.map((c) => (
              <span key={c} className="rounded-full border border-slate-900/10 bg-slate-900/[0.03] px-3.5 py-1.5 text-xs text-cream-muted">
                {c}
              </span>
            ))}
            <Link href="/start-a-project" className="inline-flex items-center gap-1 px-2 text-xs font-semibold text-gold hover:underline">
              Build like these <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
