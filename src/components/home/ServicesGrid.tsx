import Link from "next/link";
import { ArrowUpRight, Bot, Box, Code2, Globe, Layers, Sparkles, type LucideIcon } from "lucide-react";
import { SERVICES } from "@/data/config";

const ICONS: Record<string, LucideIcon> = {
  Globe,
  Sparkles,
  Box,
  Layers,
  Bot,
  Code2,
};

export default function ServicesGrid() {
  return (
    <div className="grid-cols-1 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
      {SERVICES.map((s, i) => {
        const Icon = ICONS[s.icon] || Globe;
        return (
          <article
            key={s.slug}
            className="group relative flex flex-col rounded-3xl border border-slate-900/[0.09] bg-white p-6 transition duration-300 hover:border-blue-600/35 sm:p-8"
          >
            <div className="flex items-center justify-between">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-blue-600/25 bg-blue-600/10 text-gold transition group-hover:bg-gold group-hover:text-white">
                <Icon className="h-5 w-5" />
              </span>
              <span className="font-mono text-xs text-cream-muted/50">0{i + 1}</span>
            </div>

            <h3 className="mt-6 font-display text-2xl font-bold tracking-tight text-cream">{s.title}</h3>
            <p className="mt-1.5 font-serif-display text-xl italic text-gold-soft">{s.tagline}</p>
            <p className="mt-3 text-sm leading-relaxed text-cream-muted">{s.description}</p>

            <ul className="mt-5 flex-1 space-y-2 border-t border-slate-900/[0.08] pt-4 text-xs text-cream-muted">
              {s.deliverables.map((d) => (
                <li key={d} className="flex items-center gap-2">
                  <span className="h-1 w-1 rounded-full bg-gold" /> {d}
                </li>
              ))}
            </ul>

            <div className="mt-7 flex flex-wrap items-center gap-4">
              <Link
                href={`/start-a-project?service=${s.slug}`}
                className="inline-flex items-center gap-1.5 rounded-full bg-slate-900/[0.07] px-4 py-2.5 text-xs font-bold text-cream transition group-hover:bg-gold group-hover:text-white"
              >
                Start a project <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
              <a
                href={s.officialUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[11px] font-medium text-cream-muted underline-offset-4 transition hover:text-gold hover:underline"
              >
                More on rovaware.com
              </a>
            </div>
          </article>
        );
      })}
    </div>
  );
}
