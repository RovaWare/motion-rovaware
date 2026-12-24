"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Clock, Search, Sparkles, X } from "lucide-react";
import { CATEGORIES, MOTION_FILTERS } from "@/data/config";
import { filterProjects, projects } from "@/data/projects";
import { useApp, useBodyScrollLock } from "@/components/providers/AppProviders";

const RECENT_KEY = "rw_motion_recent_searches";

export default function SearchPalette() {
  const router = useRouter();
  const { searchOpen, searchInitialQuery, closeSearch } = useApp();
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [recent, setRecent] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useBodyScrollLock(searchOpen);

  useEffect(() => {
    if (searchOpen) {
      setQuery(searchInitialQuery);
      setActiveIndex(0);
      try { setRecent(JSON.parse(localStorage.getItem(RECENT_KEY) || "[]")); } catch { setRecent([]); }
      const t = setTimeout(() => inputRef.current?.focus(), 60);
      return () => clearTimeout(t);
    }
  }, [searchOpen, searchInitialQuery]);

  const results = useMemo(() => {
    return filterProjects(projects, { q: query }).slice(0, 8);
  }, [query]);

  const totalMatches = useMemo(() => filterProjects(projects, { q: query }).length, [query]);

  useEffect(() => { setActiveIndex(0); }, [query]);

  const goTo = (href: string, rememberQuery = false) => {
    const trimmed = query.trim();
    if (rememberQuery && trimmed) {
      const next = [trimmed, ...recent.filter((r) => r !== trimmed)].slice(0, 6);
      setRecent(next);
      try { localStorage.setItem(RECENT_KEY, JSON.stringify(next)); } catch {}
    }
    closeSearch();
    router.push(href);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") closeSearch();
    else if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => (results.length ? (i + 1) % results.length : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => (results.length ? (i - 1 + results.length) % results.length : 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (results[activeIndex]) {
        goTo(`/experience/${results[activeIndex].slug}`, true);
      } else {
        goTo(`/explore?q=${encodeURIComponent(query)}`, true);
      }
    }
  };

  return (
    <AnimatePresence>
      {searchOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-start justify-center bg-black/75 px-3 pt-[8vh] backdrop-blur-md sm:px-6 sm:pt-[11vh]"
          onClick={closeSearch}
          role="dialog"
          aria-modal="true"
          aria-label="Search RovaWare Motion"
        >
          <motion.div
            initial={{ opacity: 0, y: -16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            onKeyDown={onKeyDown}
            className="w-full max-w-3xl overflow-hidden rounded-3xl border border-slate-900/15 bg-[#13151A] shadow-2xl"
          >
            <div className="flex items-center gap-3 border-b border-slate-900/10 px-5 py-4 sm:px-6">
              <Search className="h-5 w-5 shrink-0 text-gold" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by name, category, animation type, style..."
                aria-label="Search query"
                className="w-full bg-transparent text-base text-cream placeholder:text-cream-muted/60 focus:outline-none sm:text-lg"
              />
              {query && (
                <button type="button" onClick={() => setQuery("")} aria-label="Clear search input" className="text-cream-muted hover:text-cream">
                  <X className="h-4 w-4" />
                </button>
              )}
              <button
                type="button"
                onClick={closeSearch}
                className="rounded-md border border-slate-900/12 px-2 py-1 font-mono text-[10px] text-cream-muted hover:text-cream"
              >
                ESC
              </button>
            </div>

            <div className="max-h-[62vh] overflow-y-auto" data-lenis-prevent>
              {query.trim() === "" ? (
                <div className="p-5 sm:p-6">
                  {recent.length > 0 && (
                    <div className="mb-6">
                      <p className="eyebrow mb-3 flex items-center gap-1.5 text-cream-muted"><Clock className="h-3 w-3" /> Recent searches</p>
                      <div className="flex flex-wrap gap-2">
                        {recent.map((r) => (
                          <button
                            key={r}
                            type="button"
                            onClick={() => setQuery(r)}
                            className="rounded-full border border-slate-900/12 px-3 py-1.5 text-xs text-cream hover:border-blue-600/50 hover:text-gold"
                          >
                            {r}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <p className="eyebrow mb-3 text-cream-muted">Search by category</p>
                  <div className="mb-6 flex flex-wrap gap-2">
                    {CATEGORIES.map((c) => (
                      <button
                        key={c.slug}
                        type="button"
                        onClick={() => goTo(`/category/${c.slug}`)}
                        className="rounded-lg bg-slate-900/[0.04] px-3 py-1.5 text-xs text-cream-muted transition hover:bg-slate-900/[0.09] hover:text-cream"
                      >
                        {c.name}
                      </button>
                    ))}
                  </div>

                  <p className="eyebrow mb-3 text-cream-muted">Search by motion filter</p>
                  <div className="mb-7 flex flex-wrap gap-2">
                    {MOTION_FILTERS.map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => goTo(`/explore?motion=${encodeURIComponent(m)}`)}
                        className="rounded-full border border-slate-900/10 px-3 py-1.5 text-xs text-cream-muted transition hover:border-blue-600/50 hover:text-gold"
                      >
                        {m}
                      </button>
                    ))}
                  </div>

                  <p className="eyebrow mb-3 flex items-center gap-1.5 text-cream-muted"><Sparkles className="h-3 w-3 text-gold" /> Suggested concepts</p>
                  <div className="space-y-1.5">
                    {filterProjects(projects, {}).filter((p) => p.featured).slice(0, 4).map((p) => (
                      <ResultRow key={p.slug} slug={p.slug} onClick={() => goTo(`/experience/${p.slug}`, true)} />
                    ))}
                  </div>
                </div>
              ) : results.length > 0 ? (
                <div className="p-3 sm:p-4">
                  <p className="px-3 pb-2 pt-1 text-xs text-cream-muted">
                    {totalMatches} matching concept {totalMatches === 1 ? "experience" : "experiences"} — press Enter to open
                  </p>
                  {results.map((p, i) => (
                    <ResultRow
                      key={p.slug}
                      slug={p.slug}
                      active={i === activeIndex}
                      onClick={() => goTo(`/experience/${p.slug}`, true)}
                    />
                  ))}
                </div>
              ) : (
                <div className="px-6 py-12 text-center">
                  <p className="font-display text-xl font-semibold text-cream">No matches for &ldquo;{query}&rdquo;</p>
                  <p className="mx-auto mt-2 max-w-md text-sm text-cream-muted">
                    Try an animation type like &ldquo;Parallax&rdquo; or &ldquo;3D&rdquo;, a category like &ldquo;Fashion&rdquo;, or a theme like &ldquo;Light&rdquo;.
                  </p>
                  <div className="mt-5 flex flex-wrap justify-center gap-2">
                    {["3D", "Minimal", "Typography", "Dark", "Retro"].map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setQuery(s)}
                        className="rounded-full border border-slate-900/15 px-3 py-1.5 text-xs text-cream hover:border-blue-600/50"
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between border-t border-slate-900/10 bg-slate-900/[0.02] px-5 py-3 text-xs sm:px-6">
              <div className="hidden items-center gap-4 text-cream-muted sm:flex">
                <span className="flex items-center gap-1"><kbd className="rounded border border-slate-900/15 px-1 font-mono text-[10px]">↑↓</kbd> navigate</span>
                <span className="flex items-center gap-1"><kbd className="rounded border border-slate-900/15 px-1 font-mono text-[10px]">↵</kbd> open</span>
              </div>
              <button
                type="button"
                onClick={() => goTo(`/explore${query.trim() ? `?q=${encodeURIComponent(query.trim())}` : ""}`, true)}
                className="inline-flex items-center gap-1.5 font-semibold text-gold hover:underline"
              >
                {query.trim() ? `Open all ${totalMatches} results in Explore` : "Browse full gallery"} <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function ResultRow({ slug, onClick, active = false }: { slug: string; onClick: () => void; active?: boolean }) {
  const p = projects.find((item) => item.slug === slug);
  if (!p) return null;
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex w-full items-center gap-4 rounded-xl p-2.5 text-left transition ${active ? "bg-slate-900/[0.09]" : "hover:bg-slate-900/[0.05]"}`}
    >
      <div className="relative h-14 w-24 shrink-0 overflow-hidden rounded-lg bg-black">
        <Image src={p.thumbnailImage} alt="" fill sizes="96px" className="object-cover" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate font-display text-sm font-semibold text-cream sm:text-base">{p.title}</p>
        <p className="mt-0.5 truncate text-xs text-cream-muted">
          {p.category} · {p.animationTypes.filter((t) => t !== "Light" && t !== "Dark").slice(0, 2).join(" · ")}
        </p>
      </div>
      <ArrowRight className="h-4 w-4 shrink-0 text-cream-muted/60" />
    </button>
  );
}
