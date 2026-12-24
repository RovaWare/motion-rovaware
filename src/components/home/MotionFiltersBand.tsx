"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight, Play, Sparkles, X } from "lucide-react";
import { MOTION_FILTERS, type MotionFilter } from "@/data/config";
import { projects } from "@/data/projects";
import ProjectCard from "@/components/gallery/ProjectCard";

export default function MotionFiltersBand() {
  const [active, setActive] = useState<MotionFilter | null>("Scroll Animation");

  const matches = useMemo(() => {
    const filtered = active ? projects.filter((p) => p.animationTypes.includes(active)) : projects;
    return filtered.sort((a, b) => Number(b.featured) - Number(a.featured) || b.popularity - a.popularity);
  }, [active]);

  return (
    <section id="motion-filters" className="container-rw py-20 md:py-28">
      <div className="rounded-[2rem] border border-slate-900/10 bg-gradient-to-br from-[#eef2ff] via-[#f6f7f9] to-[#ffffff] p-6 sm:p-10">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-xl">
            <p className="eyebrow flex items-center gap-2 text-gold"><Sparkles className="h-3.5 w-3.5" /> Motion Filters</p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-cream sm:text-4xl">
              Filter by how it <span className="font-serif-display font-normal italic text-gold-soft">feels.</span>
            </h2>
            <p className="mt-3 text-sm text-cream-muted">Select a motion style below to preview matching concepts right here — or open them all in Explore.</p>
          </div>
          <Link href="/animations" className="btn-ghost inline-flex items-center gap-2 rounded-full px-5 py-3 text-xs font-semibold">
            <Play className="h-3.5 w-3.5 text-gold" /> Open Live Motion Lab
          </Link>
        </div>

        <div className="mt-8 flex flex-wrap gap-2.5">
          {MOTION_FILTERS.map((m) => {
            const on = active === m;
            const count = projects.filter((p) => p.animationTypes.includes(m)).length;
            return (
              <button
                key={m}
                type="button"
                aria-pressed={on}
                onClick={() => setActive(on ? null : m)}
                className={`group flex items-center gap-2 rounded-full border px-4 py-2.5 text-xs font-medium transition-all sm:text-sm ${
                  on
                    ? "border-gold bg-gold text-white shadow-[0_8px_30px_-8px_rgba(37,99,235,0.28)]"
                    : "border-slate-900/12 bg-slate-900/[0.03] text-cream hover:border-blue-600/40 hover:text-gold"
                }`}
              >
                <span>{m}</span>
                <span className={`font-mono text-[10px] ${on ? "text-white/70" : "text-cream-muted/70"}`}>{count}</span>
              </button>
            );
          })}
          {active && (
            <button
              type="button"
              onClick={() => setActive(null)}
              className="inline-flex items-center gap-1 rounded-full px-3 py-2 text-xs text-cream-muted hover:text-cream"
            >
              <X className="h-3 w-3" /> Clear
            </button>
          )}
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-slate-900/10 pt-6">
          <p className="text-sm text-cream-muted">
            {active ? <><strong className="text-cream">{matches.length}</strong> concepts tagged <span className="font-semibold text-gold">{active}</span></> : <>Showing all <strong className="text-cream">{matches.length}</strong> concepts — pick a filter above</>}
          </p>
          <Link
            href={active ? `/explore?motion=${encodeURIComponent(active)}` : "/explore"}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-gold hover:underline"
          >
            Open {active ? `"${active}"` : "all concepts"} in Explore ({matches.length}) <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <motion.div layout className="grid-cols-1 mt-6 grid gap-5 md:grid-cols-3">
          {matches.slice(0, 3).map((p) => (
            <ProjectCard key={`${active || "all"}-${p.slug}`} project={p} />
          ))}
        </motion.div>
      </div>
    </section>
  );
}
