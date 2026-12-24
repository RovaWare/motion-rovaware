"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { AnimatePresence, motion, useScroll, useTransform } from "framer-motion";
import { ArrowUpRight, Bookmark, Eye, Moon, Play, Sun } from "lucide-react";
import { getCategorySlug, projects, type Project } from "@/data/projects";
import { useApp } from "@/components/providers/AppProviders";

type Tab = "featured" | "popular" | "recent";
const TABS: { id: Tab; label: string }[] = [
  { id: "featured", label: "Featured" },
  { id: "popular", label: "Popular" },
  { id: "recent", label: "Recent" },
];

const VERIFIED_IMAGE_SLUGS = new Set([
  "fuzzhollow",
  "mindai",
  "vibrant-wellness",
  "aurai",
]);

function StackingGalleryCard({
  project: p,
  index,
  total,
}: {
  project: Project;
  index: number;
  total: number;
}) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const { isSaved, toggleSaved, openQuickView, reduceMotion } = useApp();
  const saved = isSaved(p.slug);
  const catSlug = getCategorySlug(p.category);

  const { scrollYProgress } = useScroll({
    target: cardRef,
    offset: ["start end", "end start"],
  });

  // Top-to-bottom scroll choreography inspired by romainvincens.com
  const enterY = useTransform(scrollYProgress, [0, 0.35], [70, 0]);
  const scale = useTransform(
    scrollYProgress,
    [0, 0.28, 0.65, 1],
    [0.94, 1, 1, 0.94 - (total - 1 - index) * 0.012]
  );
  const imgScale = useTransform(scrollYProgress, [0, 0.5, 1], [1.14, 1.0, 1.06]);
  const rotateX = useTransform(scrollYProgress, [0, 0.3], [6, 0]);

  return (
    <div
      ref={cardRef}
      className="sticky pb-8 md:pb-12"
      style={{
        top: `calc(88px + ${index * 24}px)`,
        zIndex: index + 1,
      }}
    >
      <motion.article
        style={
          reduceMotion
            ? undefined
            : {
                y: enterY,
                scale,
                rotateX,
                transformPerspective: 1200,
              }
        }
        className={`group overflow-hidden rounded-[28px] border bg-white shadow-[0_30px_90px_-30px_rgba(15,23,42,0.22)] transition-colors duration-300 ${
          saved ? "border-blue-600/40" : "border-slate-900/10 hover:border-slate-900/20"
        }`}
      >
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Visual side */}
          <div className="relative overflow-hidden bg-slate-950 lg:col-span-7">
            <Link
              href={`/experience/${p.slug}`}
              aria-label={`View details of ${p.title}`}
              className="block aspect-[16/10] w-full overflow-hidden lg:h-full lg:min-h-[380px] lg:aspect-auto"
            >
              <motion.div
                style={reduceMotion ? undefined : { scale: imgScale }}
                className="relative h-full w-full"
              >
                <Image
                  src={p.previewImage}
                  alt={`${p.title} — ${p.category} concept preview`}
                  fill
                  sizes="(max-width: 1024px) 100vw, 58vw"
                  priority={index < 2}
                  className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
                />
              </motion.div>
            </Link>

            {/* Top badges */}
            <div className="pointer-events-none absolute left-4 top-4 flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-white/20 bg-black/55 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-white backdrop-blur-md">
                0{index + 1} · Concept
              </span>
              {p.kind !== "website" && (
                <span className="rounded-full border border-blue-400/35 bg-black/60 px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-blue-200 backdrop-blur-md">
                  {p.kind === "3d" ? "3D WebGL2" : p.kind}
                </span>
              )}
            </div>

            {/* Save button */}
            <button
              type="button"
              onClick={() => toggleSaved(p.slug)}
              aria-label={saved ? `Remove ${p.title} from saved` : `Save ${p.title}`}
              aria-pressed={saved}
              className={`absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full border backdrop-blur-md transition ${
                saved
                  ? "border-gold bg-gold text-white"
                  : "border-white/25 bg-black/45 text-white hover:border-blue-400 hover:text-blue-200"
              }`}
            >
              <Bookmark className="h-4 w-4" fill={saved ? "currentColor" : "none"} />
            </button>
          </div>

          {/* Info side */}
          <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-5 lg:p-10">
            <div>
              <div className="flex items-center justify-between gap-2 text-xs">
                <Link
                  href={`/category/${catSlug}`}
                  className="font-semibold uppercase tracking-wider text-gold hover:underline"
                >
                  {p.category}
                </Link>
                <span className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-cream-muted">
                  {p.theme === "light" ? (
                    <Sun className="h-3.5 w-3.5 text-gold" />
                  ) : (
                    <Moon className="h-3.5 w-3.5 text-gold" />
                  )}
                  {p.theme}
                </span>
              </div>

              <Link href={`/experience/${p.slug}`} className="group/title mt-3 block">
                <h3 className="font-display text-3xl font-semibold tracking-[-0.03em] text-cream transition group-hover/title:text-gold sm:text-4xl">
                  {p.title}
                </h3>
              </Link>

              <p className="mt-3 text-sm leading-relaxed text-cream-muted sm:text-[15px]">
                {p.description}
              </p>

              <div className="mt-5 flex flex-wrap gap-1.5">
                {p.animationTypes
                  .filter((t) => t !== "Light" && t !== "Dark")
                  .slice(0, 3)
                  .map((tag) => (
                    <Link
                      key={tag}
                      href={`/explore?motion=${encodeURIComponent(tag)}`}
                      className="rounded-md border border-slate-900/10 bg-slate-900/[0.03] px-2.5 py-1 text-[11px] font-medium text-cream-muted transition hover:border-blue-600/40 hover:text-gold"
                    >
                      {tag}
                    </Link>
                  ))}
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-2.5 border-t border-slate-900/[0.08] pt-6">
              <Link
                href={`/experience/${p.slug}`}
                className="btn-gold inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-xs font-bold"
              >
                Open Preview &amp; Prompt <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
              {p.demoRoute && (
                <Link
                  href={p.demoRoute}
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-900/15 bg-slate-900/[0.04] px-4 py-2.5 text-xs font-semibold text-cream transition hover:border-blue-600/50 hover:text-gold"
                >
                  <Play className="h-3.5 w-3.5 text-gold" /> Live Demo
                </Link>
              )}
              <button
                type="button"
                onClick={() => openQuickView(p.slug)}
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-900/12 px-4 py-2.5 text-xs font-medium text-cream-muted transition hover:text-cream"
              >
                <Eye className="h-3.5 w-3.5" /> Quick View
              </button>
            </div>
          </div>
        </div>
      </motion.article>
    </div>
  );
}

export default function FeaturedGallery() {
  const [tab, setTab] = useState<Tab>("featured");

  const list = (() => {
    const withImages = projects.filter((p) => VERIFIED_IMAGE_SLUGS.has(p.slug));
    if (tab === "featured") return withImages;
    if (tab === "popular") return [...withImages].sort((a, b) => b.popularity - a.popularity);
    return [...withImages].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  })();

  const sortParam = tab === "featured" ? "featured" : tab === "popular" ? "popular" : "newest";

  return (
    <section className="container-rw py-20 md:py-28" id="featured-gallery">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="eyebrow text-gold">The Gallery</p>
          <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-cream sm:text-5xl">
            Curated for every mood.
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <div
            className="flex rounded-full border border-slate-900/12 bg-white p-1.5"
            role="tablist"
            aria-label="Gallery sorting tabs"
          >
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={tab === t.id}
                onClick={() => setTab(t.id)}
                className={`relative rounded-full px-4 py-2 text-xs font-semibold transition sm:px-6 sm:text-sm ${
                  tab === t.id ? "text-white" : "text-cream-muted hover:text-cream"
                }`}
              >
                {tab === t.id && (
                  <motion.span
                    layoutId="featured-tab-pill"
                    className="absolute inset-0 rounded-full bg-gold"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                  />
                )}
                <span className="relative z-10">{t.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Romain Vincens-style top-to-bottom sticky stacking cards */}
      <AnimatePresence mode="wait">
        <motion.div
          key={tab}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="relative mt-12 flex flex-col"
        >
          {list.map((p, i) => (
            <StackingGalleryCard key={p.slug} project={p} index={i} total={list.length} />
          ))}
        </motion.div>
      </AnimatePresence>

      <div className="mt-8 flex justify-center">
        <Link
          href={`/explore?sort=${sortParam}`}
          className="btn-ghost inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-xs font-semibold"
        >
          Explore all {tab} concepts <ArrowUpRight className="h-4 w-4 text-gold" />
        </Link>
      </div>
    </section>
  );
}
