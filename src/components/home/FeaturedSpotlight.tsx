"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, ArrowUpRight, Eye, Play } from "lucide-react";
import { getCategorySlug, projects } from "@/data/projects";
import { useApp } from "@/components/providers/AppProviders";

export default function FeaturedSpotlight() {
  const spotlight = projects.filter((p) => p.featured).slice(0, 7);
  const [idx, setIdx] = useState(0);
  const { openQuickView } = useApp();
  const p = spotlight[idx];

  return (
    <section className="border-y border-slate-900/[0.07] bg-white py-20 md:py-28" id="featured-experiences">
      <div className="container-rw">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="eyebrow text-gold">Featured Experiences</p>
            <h2 className="mt-3 font-display text-4xl font-semibold tracking-[-0.035em] text-cream sm:text-5xl">
              Spotlight on <span className="font-serif-display font-normal italic text-gold-soft">craft.</span>
            </h2>
          </div>
          <Link href="/collections" className="inline-flex items-center gap-1.5 text-xs font-semibold text-gold hover:underline">
            Browse curated collections <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid-cols-1 mt-10 grid items-stretch gap-6 lg:grid-cols-12">
          {/* Big spotlight card */}
          <div className="lg:col-span-8">
            <AnimatePresence mode="wait">
              <motion.div
                key={p.slug}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                className="flex h-full flex-col overflow-hidden rounded-3xl border border-slate-900/12 bg-white"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-black">
                  <Link href={`/experience/${p.slug}`} className="relative block h-full w-full">
                    <Image
                      src={p.previewImage}
                      alt={`${p.title} concept website preview`}
                      fill
                      sizes="(max-width: 1024px) 100vw, 860px"
                      className="object-cover transition-transform duration-700 hover:scale-[1.03]"
                    />
                  </Link>
                  <div className="pointer-events-none absolute left-4 top-4 flex flex-wrap gap-2">
                    <span className="rounded-full bg-black/70 px-3 py-1 font-mono text-[10px] uppercase tracking-widest text-gold backdrop-blur">
                      Concept Experience
                    </span>
                    <span className="rounded-full bg-black/65 px-3 py-1 text-[10px] text-cream backdrop-blur">{p.category}</span>
                  </div>
                </div>

                <div className="flex flex-1 flex-col justify-between p-6 sm:p-8">
                  <div>
                    <div className="flex items-start justify-between gap-4">
                      <Link href={`/experience/${p.slug}`} className="font-display text-2xl font-bold tracking-tight text-cream hover:text-gold sm:text-3xl">
                        {p.title}
                      </Link>
                      <div className="flex shrink-0 gap-1.5">
                        <button
                          type="button"
                          onClick={() => setIdx((i) => (i - 1 + spotlight.length) % spotlight.length)}
                          aria-label="Previous featured concept"
                          className="rounded-full border border-slate-900/12 p-2.5 text-cream-muted hover:border-blue-600/40 hover:text-cream"
                        >
                          <ArrowLeft className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setIdx((i) => (i + 1) % spotlight.length)}
                          aria-label="Next featured concept"
                          className="rounded-full border border-slate-900/12 p-2.5 text-cream-muted hover:border-blue-600/40 hover:text-cream"
                        >
                          <ArrowRight className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                    <p className="mt-3 max-w-2xl text-sm leading-relaxed text-cream-muted">{p.description}</p>
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {p.animationTypes.map((m) => (
                        <Link
                          key={m}
                          href={`/explore?motion=${encodeURIComponent(m)}`}
                          className="rounded-md border border-slate-900/10 bg-slate-900/[0.03] px-2.5 py-1 text-[11px] text-cream-muted hover:border-blue-600/40 hover:text-gold"
                        >
                          {m}
                        </Link>
                      ))}
                    </div>
                  </div>

                  <div className="mt-6 flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => openQuickView(p.slug)}
                      className="btn-gold inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold"
                    >
                      <Eye className="h-3.5 w-3.5" /> Live Preview
                    </button>
                    <Link href={`/experience/${p.slug}`} className="btn-ghost rounded-full px-4 py-2.5 text-xs font-semibold">
                      Full Details
                    </Link>
                    {p.demoRoute && (
                      <Link href={p.demoRoute} className="inline-flex items-center gap-1.5 rounded-full px-3 py-2.5 text-xs font-semibold text-gold hover:underline">
                        <Play className="h-3 w-3" /> Motion Demo
                      </Link>
                    )}
                    <Link href={`/category/${getCategorySlug(p.category)}`} className="ml-auto text-xs text-cream-muted hover:text-gold">
                      {p.category}
                    </Link>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Playlist */}
          <div className="rounded-3xl border border-slate-900/10 bg-white p-3 sm:p-4 lg:col-span-4">
            <p className="px-3 pb-3 pt-2 font-mono text-[10px] uppercase tracking-widest text-cream-muted">
              Curated Playlist · {idx + 1} of {spotlight.length}
            </p>
            <div className="space-y-1.5">
              {spotlight.map((item, i) => {
                const active = i === idx;
                return (
                  <button
                    key={item.slug}
                    type="button"
                    onClick={() => setIdx(i)}
                    aria-pressed={active}
                    className={`flex w-full items-center gap-3 rounded-2xl p-2.5 text-left transition ${active ? "bg-slate-900/[0.08] ring-1 ring-blue-600/40" : "hover:bg-slate-900/[0.04]"}`}
                  >
                    <div className="relative h-14 w-24 shrink-0 overflow-hidden rounded-xl bg-black">
                      <Image src={item.thumbnailImage} alt="" fill sizes="96px" className="object-cover" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className={`truncate font-display text-sm font-semibold ${active ? "text-gold" : "text-cream"}`}>{item.title}</p>
                      <p className="mt-0.5 truncate text-[11px] text-cream-muted">{item.category}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
