"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Play, RotateCcw, Search, X } from "lucide-react";
import { DEMO_TAGS, MOTION_DEMOS, type DemoTag, type MotionDemoMeta } from "@/data/demos";
import { useBodyScrollLock } from "@/components/providers/AppProviders";
import LazyMotionDemo from "./LazyMotionDemo";

export default function AnimationsGallery() {
  const [activeTag, setActiveTag] = useState<DemoTag | "">("");
  const [themeFilter, setThemeFilter] = useState<string>("");
  const [newOnly, setNewOnly] = useState(false);
  const [query, setQuery] = useState("");
  const [playing, setPlaying] = useState<MotionDemoMeta | null>(null);
  useBodyScrollLock(Boolean(playing));

  useEffect(() => {
    if (!playing) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPlaying(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [playing]);

  const availableTags = useMemo(() => {
    const used = new Set(MOTION_DEMOS.flatMap((d) => d.tags));
    return DEMO_TAGS.filter((t) => used.has(t));
  }, []);

  const newCount = useMemo(() => MOTION_DEMOS.filter((d) => d.isNew).length, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return MOTION_DEMOS.filter((d) => {
      if (activeTag && !d.tags.includes(activeTag)) return false;
      if (themeFilter && d.theme !== themeFilter) return false;
      if (newOnly && !d.isNew) return false;
      if (q) {
        const text = `${d.title} ${d.discipline} ${d.subtitle} ${d.summary} ${d.technologies.join(" ")} ${d.tags.join(" ")}`.toLowerCase();
        if (!text.includes(q)) return false;
      }
      return true;
    });
  }, [activeTag, themeFilter, newOnly, query]);

  const hasFilters = Boolean(activeTag || themeFilter || newOnly || query);
  const resetFilters = () => {
    setActiveTag("");
    setThemeFilter("");
    setNewOnly(false);
    setQuery("");
  };

  return (
    <div className="container-rw pb-24">
      {/* Filter toolbar */}
      <div className="mb-7 rounded-3xl border border-slate-900/10 bg-white p-4 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <label className="relative flex flex-1 items-center lg:max-w-md">
            <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-gold" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search demos — shaders, GSAP, type, video, particles..."
              aria-label="Search live motion demos"
              className="w-full rounded-xl border border-slate-900/10 bg-graphite py-2.5 pl-10 pr-9 text-sm text-cream placeholder:text-cream-muted/55 focus:border-blue-600/50 focus:outline-none"
            />
            {query && (
              <button type="button" onClick={() => setQuery("")} aria-label="Clear demo search" className="absolute right-2.5 text-cream-muted hover:text-cream">
                <X className="h-4 w-4" />
              </button>
            )}
          </label>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              aria-pressed={newOnly}
              onClick={() => setNewOnly((v) => !v)}
              className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                newOnly ? "border-gold bg-gold text-white" : "border-slate-900/10 bg-graphite text-cream-muted hover:text-cream"
              }`}
            >
              New ({newCount})
            </button>
            <div className="flex rounded-xl border border-slate-900/10 bg-graphite p-1 text-xs">
              {[
                { v: "", l: "All themes" },
                { v: "dark", l: "Dark" },
                { v: "light", l: "Light" },
              ].map((t) => (
                <button
                  key={t.v || "all"}
                  type="button"
                  onClick={() => setThemeFilter(t.v)}
                  className={`rounded-lg px-3 py-1.5 font-medium transition ${themeFilter === t.v ? "bg-gold text-white" : "text-cream-muted hover:text-cream"}`}
                >
                  {t.l}
                </button>
              ))}
            </div>
            {hasFilters && (
              <button type="button" onClick={resetFilters} className="inline-flex items-center gap-1.5 text-xs font-medium text-gold hover:underline">
                <RotateCcw className="h-3 w-3" /> Reset filters
              </button>
            )}
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {availableTags.map((tag) => (
            <button
              key={tag}
              type="button"
              aria-pressed={activeTag === tag}
              onClick={() => setActiveTag(activeTag === tag ? "" : tag)}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
                activeTag === tag ? "border-gold bg-blue-600/10 text-gold" : "border-slate-900/10 bg-slate-900/[0.02] text-cream-muted hover:text-cream"
              }`}
            >
              {tag}
            </button>
          ))}
        </div>
      </div>

      <p className="mb-5 text-xs text-cream-muted" aria-live="polite">
        Showing <strong className="text-cream">{filtered.length}</strong> of {MOTION_DEMOS.length} live interactive motion studies · heavier scenes load only when launched.
      </p>

      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((d, idx) => (
            <motion.article
              key={d.slug}
              layout
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: Math.min(idx * 0.03, 0.2) }}
              className="group flex flex-col overflow-hidden rounded-2xl border border-slate-900/[0.09] bg-white transition hover:border-blue-600/30"
            >
              <button
                type="button"
                onClick={() => setPlaying(d)}
                aria-label={`Play ${d.title} demo`}
                className="relative block aspect-[16/10] w-full overflow-hidden bg-black text-left"
              >
                <Image
                  src={d.poster}
                  alt={`${d.title} preview poster`}
                  fill
                  loading={idx < 3 ? "eager" : "lazy"}
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/20" />
                <span className="absolute left-3 top-3 rounded-full bg-black/65 px-2.5 py-1 font-mono text-[10px] text-white backdrop-blur">{d.engine}</span>
                {d.isNew && (
                  <span className="absolute right-3 top-3 rounded-full bg-[#2563eb] px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-white">New</span>
                )}
                <span className="absolute inset-0 flex items-center justify-center">
                  <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white text-black shadow-xl transition-transform duration-300 group-hover:scale-110">
                    <Play className="ml-0.5 h-5 w-5 fill-black" />
                  </span>
                </span>
              </button>

              <div className="flex flex-1 flex-col p-5">
                <p className="font-mono text-[10px] uppercase tracking-widest text-gold">{d.discipline}</p>
                <Link href={`/motion/${d.slug}`} className="mt-1.5 block font-display text-xl font-bold tracking-tight text-cream transition group-hover:text-gold">
                  {d.title}
                </Link>
                <p className="mt-2 text-sm leading-relaxed text-cream-muted">{d.summary}</p>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {d.tags.slice(0, 3).map((t) => (
                    <span key={t} className="rounded-md bg-slate-900/[0.05] px-2 py-1 text-[10.5px] text-cream-muted">
                      {t}
                    </span>
                  ))}
                </div>

                <div className="mt-5 flex items-center gap-2 pt-2">
                  <button type="button" onClick={() => setPlaying(d)} className="btn-gold flex flex-1 items-center justify-center gap-1.5 rounded-full py-2.5 text-xs font-bold">
                    <Play className="h-3.5 w-3.5" /> Play Demo
                  </button>
                  <Link href={`/motion/${d.slug}`} className="btn-ghost inline-flex items-center gap-1 rounded-full px-4 py-2.5 text-xs font-semibold">
                    Open Page <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      ) : (
        <div className="rounded-3xl border border-slate-900/10 bg-white py-20 text-center">
          <p className="font-display text-xl font-bold text-cream">No demos match that combination</p>
          <p className="mt-2 text-sm text-cream-muted">Try clearing a tag filter or searching for another motion technique.</p>
          <button type="button" onClick={resetFilters} className="btn-gold mt-6 rounded-full px-6 py-3 text-xs font-bold">
            Show all {MOTION_DEMOS.length} demos
          </button>
        </div>
      )}

      {/* Theater modal — mounts only one lazy demo at a time */}
      <AnimatePresence>
        {playing && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setPlaying(null)}
            className="fixed inset-0 z-[90] flex items-center justify-center overflow-y-auto bg-black/85 p-3 backdrop-blur-md sm:p-8"
            role="dialog"
            aria-modal="true"
            aria-label={`Playing ${playing.title}`}
          >
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98, transition: { duration: 0.2, ease: "easeOut" } }}
              onClick={(e) => e.stopPropagation()}
              className="my-auto w-full max-w-5xl overflow-hidden rounded-3xl border border-slate-900/10 bg-white shadow-2xl"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-900/10 px-5 py-4">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-widest text-gold">{playing.discipline}</p>
                  <h2 className="font-display text-lg font-bold text-cream sm:text-xl">{playing.title}</h2>
                </div>
                <div className="flex items-center gap-2">
                  <Link href={`/motion/${playing.slug}`} className="btn-ghost inline-flex items-center gap-1 rounded-full px-3.5 py-2 text-xs font-semibold">
                    Full page <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => setPlaying(null)}
                    aria-label="Close demo player"
                    className="rounded-full border border-slate-900/15 p-2 text-cream transition hover:border-blue-600/50"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <div className="p-3 sm:p-5">
                <LazyMotionDemo slug={playing.slug} />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
