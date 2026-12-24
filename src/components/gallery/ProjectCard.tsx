"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, Bookmark, Eye, Moon, Play, Sun } from "lucide-react";
import { getCategorySlug, type Project } from "@/data/projects";
import { useApp } from "@/components/providers/AppProviders";

export default function ProjectCard({
  project: p,
  priority = false,
  large = false,
  index = 0,
}: {
  project: Project;
  priority?: boolean;
  large?: boolean;
  index?: number;
}) {
  const { isSaved, toggleSaved, openQuickView } = useApp();
  const saved = isSaved(p.slug);
  const catSlug = getCategorySlug(p.category);

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: Math.min(index * 0.03, 0.24), ease: [0.22, 1, 0.36, 1] }}
      className={`group relative flex flex-col overflow-hidden rounded-2xl border bg-white transition-colors duration-300 ${
        saved ? "border-blue-600/35" : "border-slate-900/[0.08] hover:border-slate-900/[0.2]"
      }`}
    >
      <div className="relative overflow-hidden bg-white">
        <Link
          href={`/experience/${p.slug}`}
          aria-label={`View details of ${p.title}`}
          className={`block overflow-hidden ${large ? "aspect-[16/10]" : "aspect-[16/10]"}`}
        >
          <Image
            src={large ? p.previewImage : p.thumbnailImage}
            alt={`${p.title} — ${p.category} concept preview`}
            width={large ? 1600 : 800}
            height={large ? 1000 : 500}
            priority={priority}
            loading={priority ? undefined : "lazy"}
            sizes={large ? "(max-width: 768px) 100vw, 50vw" : "(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 30vw"}
            className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.045]"
          />
        </Link>

        {/* Badges */}
        <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap items-center gap-1.5">
          <span className="rounded-full border border-slate-900/15 bg-black/60 px-2.5 py-1 font-mono text-[9.5px] uppercase tracking-wider text-white/90 backdrop-blur-md">
            Concept
          </span>
          {p.kind !== "website" && (
            <span className="hidden rounded-full border border-blue-600/30 bg-black/65 px-2.5 py-1 font-mono text-[9.5px] uppercase tracking-wider text-gold backdrop-blur-md sm:inline">
              {p.kind === "3d" ? "3D" : p.kind}
            </span>
          )}
        </div>

        {/* Save button */}
        <button
          type="button"
          onClick={() => toggleSaved(p.slug)}
          aria-label={saved ? `Remove ${p.title} from saved` : `Save ${p.title}`}
          aria-pressed={saved}
          title={saved ? "Saved — click to remove" : "Save to your collection"}
          className={`absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur-md transition-all ${
            saved
              ? "border-gold bg-gold text-white"
              : "border-slate-900/20 bg-black/45 text-white hover:border-blue-600/60 hover:text-gold"
          }`}
        >
          <Bookmark className="h-4 w-4" fill={saved ? "currentColor" : "none"} />
        </button>

        {/* Hover / action bar */}
        <div className="pointer-events-none absolute inset-x-3 bottom-3 flex items-center justify-between gap-2">
          <div className="pointer-events-auto flex items-center gap-2 opacity-100 transition-all duration-300 sm:translate-y-2 sm:opacity-0 sm:group-hover:translate-y-0 sm:group-hover:opacity-100 sm:group-focus-within:translate-y-0 sm:group-focus-within:opacity-100">
            <button
              type="button"
              onClick={() => openQuickView(p.slug)}
              className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-2 text-xs font-bold text-slate-950 shadow-lg transition hover:bg-blue-50 hover:text-blue-700"
            >
              <Eye className="h-3.5 w-3.5" /> Preview
            </button>
            <Link
              href={`/experience/${p.slug}`}
              className="inline-flex items-center gap-1 rounded-full border border-slate-900/25 bg-black/60 px-3 py-2 text-xs font-medium text-white backdrop-blur-md transition hover:border-gold"
            >
              Details
            </Link>
          </div>

          {(p.demoRoute || p.kind === "background") && (
            <Link
              href={p.demoRoute || `/experience/${p.slug}`}
              className="pointer-events-auto ml-auto inline-flex items-center gap-1 rounded-full border border-blue-600/40 bg-black/70 px-2.5 py-2 text-[11px] font-semibold text-gold backdrop-blur-md transition hover:bg-gold hover:text-white"
              title={p.demoRoute ? "Launch live motion demo" : "Open interactive live background"}
            >
              <Play className="h-3 w-3" /> {p.demoRoute ? "Live demo" : "Live"}
            </Link>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2 text-xs">
          <Link href={`/category/${catSlug}`} className="font-medium text-cream-muted transition hover:text-gold">
            {p.category}
          </Link>
          <span className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-cream-muted/80">
            {p.theme === "light" ? <Sun className="h-3 w-3 text-gold" /> : <Moon className="h-3 w-3 text-gold" />}
            {p.theme}
          </span>
        </div>

        <Link href={`/experience/${p.slug}`} className="mt-2 flex items-start justify-between gap-2">
          <h3 className={`font-display font-semibold tracking-[-0.015em] text-cream transition group-hover:text-gold ${large ? "text-xl sm:text-2xl" : "text-lg sm:text-[19px]"}`}>
            {p.title}
          </h3>
          <ArrowUpRight className="mt-1 h-4 w-4 shrink-0 text-cream-muted/60 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-gold" />
        </Link>

        <div className="mt-3.5 flex flex-wrap items-center gap-1.5">
          {p.animationTypes.filter((t) => t !== "Light" && t !== "Dark").slice(0, 3).map((tag) => (
            <Link
              key={tag}
              href={`/explore?motion=${encodeURIComponent(tag)}`}
              className="rounded-md border border-slate-900/[0.08] bg-slate-900/[0.025] px-2 py-1 text-[11px] text-cream-muted transition hover:border-blue-600/40 hover:text-gold"
            >
              {tag}
            </Link>
          ))}
        </div>
      </div>
    </motion.article>
  );
}
