"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, ArrowUpRight, Bookmark, Check, Play, Share2, X } from "lucide-react";
import { useEffect, useState } from "react";
import { getCategorySlug, projects } from "@/data/projects";
import { useApp, useBodyScrollLock } from "@/components/providers/AppProviders";
import InteractiveSiteFrame from "@/components/preview/InteractiveSiteFrame";

export default function QuickViewModal() {
  const { quickViewSlug, closeQuickView, isSaved, toggleSaved } = useApp();
  const [copied, setCopied] = useState(false);
  useBodyScrollLock(Boolean(quickViewSlug));


  useEffect(() => { setCopied(false); }, [quickViewSlug]);

  useEffect(() => {
    if (!quickViewSlug) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeQuickView();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [quickViewSlug, closeQuickView]);

  const [localSlug, setLocalSlug] = useState<string | null>(null);
  useEffect(() => { setLocalSlug(null); }, [quickViewSlug]);

  const activeSlug = localSlug || quickViewSlug;
  const activeIndex = activeSlug ? projects.findIndex((p) => p.slug === activeSlug) : -1;
  const activeProject = activeIndex >= 0 ? projects[activeIndex] : null;

  const doNavigate = (dir: number) => {
    if (activeIndex < 0) return;
    const next = projects[(activeIndex + dir + projects.length) % projects.length];
    setLocalSlug(next.slug);
  };

  const copyLink = async () => {
    if (!activeProject) return;
    const url = `${window.location.origin}/experience/${activeProject.slug}`;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = url;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  return (
    <AnimatePresence>
      {activeProject && (
        <motion.div
          key="quickview-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[90] flex items-center justify-center bg-black/80 p-3 backdrop-blur-md sm:p-6"
          onClick={closeQuickView}
          role="dialog"
          aria-modal="true"
          aria-label={`${activeProject.title} quick preview`}
        >
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.985 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[94vh] w-full max-w-7xl flex-col overflow-hidden rounded-3xl border border-slate-900/12 bg-white shadow-2xl"
          >
            {/* Modal header */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-900/10 px-5 py-4 sm:px-7">
              <div className="flex items-center gap-3">
                <span className="rounded-full bg-blue-600/15 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-gold">Concept Experience</span>
                <span className="hidden text-xs text-cream-muted sm:inline">
                  Quick Preview · {String(activeIndex + 1).padStart(2, "0")} / {projects.length}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => doNavigate(-1)}
                  aria-label="Previous project preview"
                  className="rounded-full border border-slate-900/12 p-2 text-cream-muted transition hover:border-blue-600/40 hover:text-cream"
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => doNavigate(1)}
                  aria-label="Next project preview"
                  className="rounded-full border border-slate-900/12 p-2 text-cream-muted transition hover:border-blue-600/40 hover:text-cream"
                >
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={closeQuickView}
                  aria-label="Close quick preview"
                  className="ml-2 rounded-full border border-slate-900/15 bg-slate-900/[0.05] p-2 text-cream transition hover:border-blue-600/50"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="grid-cols-1 grid flex-1 overflow-y-auto lg:grid-cols-12 lg:overflow-hidden" data-lenis-prevent>
              {/* Preview stage */}
              <div className="p-4 sm:p-6 lg:col-span-8 lg:overflow-y-auto" data-lenis-prevent>
                <InteractiveSiteFrame key={activeProject.slug} project={activeProject} inlineHeightClass="h-[340px] sm:h-[440px]" />
              </div>

              {/* Details sidebar */}
              <div className="flex flex-col justify-between border-t border-slate-900/10 p-5 sm:p-7 lg:col-span-4 lg:overflow-y-auto lg:border-l lg:border-t-0" data-lenis-prevent>
                <div>
                  <Link
                    href={`/category/${getCategorySlug(activeProject.category)}`}
                    onClick={closeQuickView}
                    className="text-xs font-medium text-gold hover:underline"
                  >
                    {activeProject.category} · {activeProject.theme} theme
                  </Link>
                  <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-cream sm:text-3xl">{activeProject.title}</h2>
                  <p className="mt-3 text-sm leading-relaxed text-cream-muted">{activeProject.description}</p>

                  <div className="mt-5">
                    <p className="eyebrow mb-2 text-cream-muted">Motion &amp; Animation</p>
                    <div className="flex flex-wrap gap-1.5">
                      {activeProject.animationTypes.map((m) => (
                        <Link
                          key={m}
                          href={`/explore?motion=${encodeURIComponent(m)}`}
                          onClick={closeQuickView}
                          className="rounded-md border border-slate-900/10 bg-slate-900/[0.04] px-2 py-1 text-[11px] text-cream transition hover:border-blue-600/50 hover:text-gold"
                        >
                          {m}
                        </Link>
                      ))}
                    </div>
                  </div>

                  <div className="mt-5">
                    <p className="eyebrow mb-2 text-cream-muted">Technologies</p>
                    <div className="flex flex-wrap gap-1.5">
                      {activeProject.technologies.map((t) => (
                        <span key={t} className="rounded-md bg-slate-900/[0.05] px-2 py-1 text-[11px] text-cream-muted">{t}</span>
                      ))}
                    </div>
                  </div>

                  {activeProject.liveUrl && (
                    <a
                      href={activeProject.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-ghost mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full px-5 py-3 text-xs font-semibold"
                    >
                      Visit live website <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>

                <div className="mt-7 space-y-2.5">
                  {activeProject.demoRoute && (
                    <Link
                      href={activeProject.demoRoute}
                      onClick={closeQuickView}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-blue-600/40 bg-blue-600/10 px-5 py-3 text-xs font-bold text-gold transition hover:bg-gold hover:text-white"
                    >
                      <Play className="h-3.5 w-3.5" /> Launch Live Motion Demo
                    </Link>
                  )}
                  <Link
                    href={`/experience/${activeProject.slug}`}
                    onClick={closeQuickView}
                    className="btn-gold flex w-full items-center justify-center gap-2 rounded-full px-5 py-3 text-xs font-bold"
                  >
                    Open Full Details <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                  <Link
                    href={`/start-a-project?reference=${activeProject.slug}`}
                    onClick={closeQuickView}
                    className="btn-ghost flex w-full items-center justify-center gap-2 rounded-full px-5 py-3 text-xs font-semibold"
                  >
                    Request a Similar Website
                  </Link>
                  <div className="grid grid-cols-2 gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={() => toggleSaved(activeProject.slug)}
                      className="inline-flex items-center justify-center gap-1.5 rounded-full border border-slate-900/12 py-2.5 text-xs text-cream-muted transition hover:text-cream"
                    >
                      <Bookmark className="h-3.5 w-3.5" fill={isSaved(activeProject.slug) ? "currentColor" : "none"} />
                      {isSaved(activeProject.slug) ? "Saved" : "Save"}
                    </button>
                    <button
                      type="button"
                      onClick={copyLink}
                      className="inline-flex items-center justify-center gap-1.5 rounded-full border border-slate-900/12 py-2.5 text-xs text-cream-muted transition hover:text-cream"
                    >
                      {copied ? <Check className="h-3.5 w-3.5 text-gold" /> : <Share2 className="h-3.5 w-3.5" />}
                      {copied ? "Copied!" : "Share"}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
