"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronDown, Compass, LayoutGrid, LayoutPanelTop, Moon, Search, SlidersHorizontal, Sun, X } from "lucide-react";
import { CATEGORIES, FORMATS, MOTION_FILTERS, SORT_OPTIONS, STYLES, type FormatKind, type SortOption } from "@/data/config";
import { filterProjects, projects, sortProjects, type Project } from "@/data/projects";
import ProjectCard from "@/components/gallery/ProjectCard";
import { useBodyScrollLock } from "@/components/providers/AppProviders";

interface DiscoveryViewProps {
  defaultKind?: FormatKind;
  defaultMotion?: string;
  fixedCategory?: string;
}

function splitList(val: string | null): string[] {
  return (val || "").split(",").map((s) => s.trim()).filter(Boolean);
}

export default function DiscoveryView({ defaultKind, defaultMotion, fixedCategory }: DiscoveryViewProps) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  const urlKey = params.toString();
  const [qInput, setQInput] = useState(params.get("q") || "");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [largeView, setLargeView] = useState(false);
  const [visibleCount, setVisibleCount] = useState(12);
  useBodyScrollLock(drawerOpen);

  // Sync input box when URL changes via browser back/forward or external links
  useEffect(() => {
    setQInput(params.get("q") || "");
    setVisibleCount(12);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [urlKey]);

  const q = params.get("q") || "";
  const sort = (params.get("sort") || "featured") as SortOption;
  const theme = params.get("theme") || "";
  const tag = params.get("tag") || "";

  const rawKind = params.get("kind");
  const effectiveKinds = rawKind !== null
    ? (rawKind === "all" ? [] : splitList(rawKind))
    : (defaultKind ? [defaultKind] : []);

  const rawMotion = params.get("motion");
  const effectiveMotions = rawMotion !== null
    ? (rawMotion === "all" ? [] : splitList(rawMotion))
    : (defaultMotion ? [defaultMotion] : []);

  const effectiveStyles = splitList(params.get("style"));
  const effectiveCategories = fixedCategory ? [fixedCategory] : splitList(params.get("category"));

  const navigateParams = (mutate: (sp: URLSearchParams) => void) => {
    const sp = new URLSearchParams(params.toString());
    mutate(sp);
    const qs = sp.toString();
    router.replace(`${pathname}${qs ? `?${qs}` : ""}`, { scroll: false });
  };

  // Debounced search input -> URL q param
  const firstRender = useRef(true);
  useEffect(() => {
    if (firstRender.current) { firstRender.current = false; return; }
    if (qInput === q) return;
    const t = setTimeout(() => {
      navigateParams((sp) => {
        if (qInput.trim()) sp.set("q", qInput.trim());
        else sp.delete("q");
      });
    }, 220);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [qInput]);

  const toggleInList = (key: "motion" | "style" | "category" | "kind", value: string) => {
    const currentMap: Record<string, string[]> = {
      motion: effectiveMotions,
      style: effectiveStyles,
      category: effectiveCategories,
      kind: effectiveKinds,
    };
    const cur = currentMap[key] || [];
    const next = cur.includes(value) ? cur.filter((v) => v !== value) : [...cur, value];
    navigateParams((sp) => {
      if (!next.length) {
        if (key === "motion" && defaultMotion) sp.set("motion", "all");
        else if (key === "kind" && defaultKind) sp.set("kind", "all");
        else sp.delete(key);
      } else {
        sp.set(key, next.join(","));
      }
    });
  };

  const clearAll = () => {
    router.replace(pathname, { scroll: false });
    setQInput("");
    setVisibleCount(12);
  };

  const scopedProjects = useMemo(() => {
    return fixedCategory ? projects.filter((p) => p.category === fixedCategory) : projects;
  }, [fixedCategory]);

  const results: Project[] = useMemo(() => {
    const filtered = filterProjects(scopedProjects, {
      q,
      categories: effectiveCategories,
      kind: effectiveKinds.join(","),
      motions: effectiveMotions,
      styles: effectiveStyles,
      theme: theme || undefined,
      tag: tag || undefined,
    });
    return sortProjects(filtered, sort);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scopedProjects, q, urlKey, fixedCategory]);

  const hasFilters = Boolean(
    q || theme || tag || effectiveCategories.length || effectiveMotions.length || effectiveStyles.length ||
    (defaultKind ? (rawKind !== null && rawKind !== defaultKind) : effectiveKinds.length)
  );

  const activeChips: { key: string; label: string; onRemove: () => void }[] = [];
  if (q) activeChips.push({ key: "q", label: `"${q}"`, onRemove: () => { setQInput(""); navigateParams((sp) => sp.delete("q")); } });
  if (theme) activeChips.push({ key: "theme", label: `${theme === "light" ? "Light" : "Dark"} theme`, onRemove: () => navigateParams((sp) => sp.delete("theme")) });
  if (tag) activeChips.push({ key: "tag", label: `Tag: ${tag}`, onRemove: () => navigateParams((sp) => sp.delete("tag")) });
  if (!fixedCategory) {
    effectiveCategories.forEach((c) => activeChips.push({ key: `c-${c}`, label: c, onRemove: () => toggleInList("category", c) }));
  }
  effectiveKinds.forEach((k) => {
    if (!defaultKind || rawKind !== null) {
      const label = FORMATS.find((f) => f.value === k)?.label || k;
      activeChips.push({ key: `k-${k}`, label: `Format: ${label}`, onRemove: () => toggleInList("kind", k) });
    }
  });
  effectiveMotions.forEach((m) => activeChips.push({ key: `m-${m}`, label: m, onRemove: () => toggleInList("motion", m) }));
  effectiveStyles.forEach((s) => activeChips.push({ key: `s-${s}`, label: `Style: ${s}`, onRemove: () => toggleInList("style", s) }));

  const topTags = useMemo(() => {
    const counts: Record<string, number> = {};
    scopedProjects.forEach((p) => p.tags.forEach((t) => { counts[t] = (counts[t] || 0) + 1; }));
    return Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 12).map(([t]) => t);
  }, [scopedProjects]);

  const filterContent = (closeOnPick?: boolean) => (
    <div className="space-y-6">
      {/* Theme filter */}
      <FilterSection title="Theme" defaultOpen>
        <div className="grid grid-cols-3 gap-1.5 rounded-xl border border-slate-900/10 bg-black/25 p-1">
          {[
            { v: "", label: "All", icon: null },
            { v: "light", label: "Light", icon: Sun },
            { v: "dark", label: "Dark", icon: Moon },
          ].map((t) => (
            <button
              key={t.v || "all"}
              type="button"
              onClick={() => {
                navigateParams((sp) => { if (t.v) sp.set("theme", t.v); else sp.delete("theme"); });
                if (closeOnPick) onMobileApplyClose();
              }}
              aria-pressed={theme === t.v}
              className={`flex items-center justify-center gap-1 rounded-lg py-2 text-xs font-semibold transition ${
                theme === t.v ? "bg-gold text-white" : "text-cream-muted hover:bg-slate-900/[0.05] hover:text-cream"
              }`}
            >
              {t.icon && <t.icon className="h-3 w-3" />} {t.label}
            </button>
          ))}
        </div>
      </FilterSection>

      {/* Motion filters */}
      <FilterSection title="Motion Filters" count={effectiveMotions.length} defaultOpen>
        <div className="space-y-1">
          {MOTION_FILTERS.map((m) => (
            <CheckRow
              key={m}
              label={m}
              checked={effectiveMotions.includes(m)}
              count={scopedProjects.filter((p) => p.animationTypes.includes(m)).length}
              onChange={() => toggleInList("motion", m)}
            />
          ))}
        </div>
      </FilterSection>

      {/* Style filter */}
      <FilterSection title="Filter by Style" count={effectiveStyles.length} defaultOpen>
        <div className="flex flex-wrap gap-1.5">
          {STYLES.map((s) => {
            const on = effectiveStyles.includes(s);
            return (
              <button
                key={s}
                type="button"
                aria-pressed={on}
                onClick={() => toggleInList("style", s)}
                className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
                  on ? "border-gold bg-blue-600/15 text-gold" : "border-slate-900/10 bg-slate-900/[0.02] text-cream-muted hover:border-slate-900/25 hover:text-cream"
                }`}
              >
                {s}
              </button>
            );
          })}
        </div>
      </FilterSection>

      {/* Format filter */}
      <FilterSection title="Format" defaultOpen>
        <div className="space-y-1">
          {FORMATS.map((f) => (
            <CheckRow
              key={f.value}
              label={f.label}
              checked={effectiveKinds.includes(f.value as FormatKind)}
              count={scopedProjects.filter((p) => p.kind === f.value).length}
              onChange={() => toggleInList("kind", f.value)}
            />
          ))}
        </div>
      </FilterSection>

      {/* Category filter */}
      {!fixedCategory && (
        <FilterSection title="Category" count={effectiveCategories.length} defaultOpen>
          <div className="max-h-[310px] space-y-1 overflow-y-auto pr-1" data-lenis-prevent>
            {CATEGORIES.map((c) => (
              <CheckRow
                key={c.slug}
                label={c.name}
                checked={effectiveCategories.includes(c.name)}
                count={scopedProjects.filter((p) => p.category === c.name).length}
                onChange={() => toggleInList("category", c.name)}
              />
            ))}
          </div>
        </FilterSection>
      )}

      {/* Popular tags */}
      <FilterSection title="Popular Tags" defaultOpen={false}>
        <div className="flex flex-wrap gap-1.5">
          {topTags.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => navigateParams((sp) => { if (tag === t) sp.delete("tag"); else sp.set("tag", t); })}
              className={`rounded-md px-2 py-1 text-[11px] transition ${
                tag === t ? "bg-gold text-white font-semibold" : "bg-slate-900/[0.04] text-cream-muted hover:text-cream"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </FilterSection>
    </div>
  );

  const onMobileApplyClose = () => {};

  return (
    <div className="container-rw pb-24">
      {/* Category quick pills (only on non-fixed category views) */}
      {!fixedCategory && (
        <div className="no-scrollbar mb-6 flex gap-2 overflow-x-auto pb-2">
          <button
            type="button"
            onClick={() => navigateParams((sp) => sp.delete("category"))}
            className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
              !effectiveCategories.length ? "border-gold bg-gold text-white" : "border-slate-900/12 text-cream-muted hover:text-cream"
            }`}
          >
            All Categories
          </button>
          {CATEGORIES.map((c) => (
            <Link
              key={c.slug}
              href={`/category/${c.slug}`}
              className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
                effectiveCategories.includes(c.name) ? "border-blue-600/60 text-gold" : "border-slate-900/12 text-cream-muted hover:border-slate-900/25 hover:text-cream"
              }`}
            >
              {c.name}
            </Link>
          ))}
        </div>
      )}

      {/* Toolbar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-900/10 bg-white p-3 sm:flex-row sm:items-center sm:justify-between sm:p-4">
        <div className="flex flex-1 items-center gap-2">
          <label className="relative flex flex-1 items-center">
            <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-gold" />
            <input
              type="search"
              value={qInput}
              onChange={(e) => setQInput(e.target.value)}
              placeholder="Search by name, category, animation type or technology..."
              aria-label="Filter experiences by search text"
              className="w-full rounded-xl border border-slate-900/10 bg-graphite py-2.5 pl-10 pr-9 text-sm text-cream placeholder:text-cream-muted/55 focus:border-blue-600/50 focus:outline-none"
            />
            {qInput && (
              <button
                type="button"
                onClick={() => { setQInput(""); navigateParams((sp) => sp.delete("q")); }}
                aria-label="Clear search text"
                className="absolute right-2.5 rounded-full p-1 text-cream-muted hover:text-cream"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </label>

          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-slate-900/15 bg-slate-900/[0.04] px-3.5 py-2.5 text-xs font-semibold text-cream lg:hidden"
          >
            <SlidersHorizontal className="h-3.5 w-3.5 text-gold" /> Filters
            {activeChips.length > 0 && (
              <span className="rounded-full bg-gold px-1.5 py-0.5 font-mono text-[10px] font-bold text-white">{activeChips.length}</span>
            )}
          </button>
        </div>

        <div className="flex items-center justify-between gap-2 sm:justify-end">
          <div className="flex items-center gap-2">
            <label htmlFor="rw-sort" className="text-xs text-cream-muted">Sort by</label>
            <div className="relative">
              <select
                id="rw-sort"
                value={sort}
                onChange={(e) => navigateParams((sp) => {
                  if (e.target.value === "featured") sp.delete("sort");
                  else sp.set("sort", e.target.value);
                })}
                className="appearance-none rounded-xl border border-slate-900/12 bg-graphite py-2.5 pl-3.5 pr-9 text-xs font-semibold text-cream focus:border-blue-600/50 focus:outline-none"
              >
                {SORT_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-cream-muted" />
            </div>
          </div>

          <div className="hidden items-center gap-1 rounded-xl border border-slate-900/10 bg-graphite p-1 md:flex">
            <button
              type="button"
              onClick={() => setLargeView(false)}
              aria-label="Standard grid view"
              aria-pressed={!largeView}
              className={`rounded-lg p-2 transition ${!largeView ? "bg-slate-900/10 text-gold" : "text-cream-muted hover:text-cream"}`}
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setLargeView(true)}
              aria-label="Large editorial view"
              aria-pressed={largeView}
              className={`rounded-lg p-2 transition ${largeView ? "bg-slate-900/10 text-gold" : "text-cream-muted hover:text-cream"}`}
            >
              <LayoutPanelTop className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Active filter chips */}
      {activeChips.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {activeChips.map((chip) => (
            <button
              key={chip.key}
              type="button"
              onClick={chip.onRemove}
              className="inline-flex items-center gap-1.5 rounded-full border border-blue-600/30 bg-blue-600/10 px-3 py-1.5 text-xs text-gold transition hover:bg-blue-600/20"
            >
              {chip.label} <X className="h-3 w-3" />
            </button>
          ))}
          <button type="button" onClick={clearAll} className="ml-1 text-xs font-medium text-cream-muted underline-offset-4 hover:text-cream hover:underline">
            Clear filters
          </button>
        </div>
      )}

      {/* Main layout */}
      <div className="grid-cols-1 mt-8 grid gap-8 lg:grid-cols-12 lg:gap-9">
        <aside className="hidden lg:col-span-3 lg:block">
          <div className="sticky top-[96px] max-h-[calc(100vh-120px)] overflow-y-auto rounded-2xl border border-slate-900/[0.08] bg-white p-5 pr-4" data-lenis-prevent>
            <div className="mb-5 flex items-center justify-between border-b border-slate-900/[0.08] pb-4">
              <span className="font-display text-sm font-semibold text-cream">Filters</span>
              {hasFilters && (
                <button type="button" onClick={clearAll} className="text-[11px] font-medium text-gold hover:underline">
                  Clear all
                </button>
              )}
            </div>
            {filterContent(false)}
          </div>
        </aside>

        <div className="lg:col-span-9">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2 text-xs text-cream-muted">
            <p aria-live="polite">
              Showing <strong className="text-cream">{Math.min(visibleCount, results.length)}</strong> of{" "}
              <strong className="text-cream">{results.length}</strong> concept {results.length === 1 ? "experience" : "experiences"}
              {fixedCategory ? ` in ${fixedCategory}` : ""}
            </p>
            {(sort !== "featured" || defaultKind || defaultMotion) && (
              <p className="font-mono text-[10px] uppercase tracking-wider text-cream-muted/70">
                Curated RovaWare Motion concepts
              </p>
            )}
          </div>

          {results.length > 0 ? (
            <>
              <div className={`grid gap-6 ${largeView ? "grid-cols-1 xl:grid-cols-2" : "grid-cols-1 sm:grid-cols-2 xl:grid-cols-3"}`}>
                {results.slice(0, visibleCount).map((p, i) => (
                  <ProjectCard key={p.slug} project={p} large={largeView} priority={i < 3} index={i} />
                ))}
              </div>

              {visibleCount < results.length && (
                <div className="mt-12 flex flex-col items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setVisibleCount((c) => c + 12)}
                    className="btn-gold rounded-full px-8 py-3.5 text-sm font-bold"
                  >
                    Load more experiences
                  </button>
                  <p className="text-xs text-cream-muted">{results.length - visibleCount} more to explore</p>
                </div>
              )}
            </>
          ) : (
            <div className="flex flex-col items-center rounded-3xl border border-slate-900/10 bg-white px-6 py-20 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full border border-blue-600/25 bg-blue-600/10">
                <Compass className="h-7 w-7 text-gold" />
              </div>
              <h3 className="mt-6 font-display text-2xl font-bold tracking-tight text-cream">No experiences match those filters</h3>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-cream-muted">
                Try removing a style or theme filter, or search for a broader animation type like &ldquo;3D&rdquo;, &ldquo;Minimal&rdquo; or &ldquo;Typography&rdquo;.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-2.5">
                <button type="button" onClick={() => router.push(`${pathname}?motion=3D`)} className="btn-ghost rounded-full px-4 py-2 text-xs font-semibold">Try 3D</button>
                <button type="button" onClick={() => router.push(`${pathname}?theme=light&motion=Minimal`)} className="btn-ghost rounded-full px-4 py-2 text-xs font-semibold">Light &amp; Minimal</button>
                <button type="button" onClick={() => router.push(`${pathname}?motion=Cinematic`)} className="btn-ghost rounded-full px-4 py-2 text-xs font-semibold">Cinematic</button>
              </div>
              <button type="button" onClick={clearAll} className="btn-gold mt-7 rounded-full px-6 py-3 text-xs font-bold">
                Clear all filters
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Mobile filter drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[85] bg-black/70 backdrop-blur-sm lg:hidden"
            onClick={() => setDrawerOpen(false)}
          >
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-label="Mobile filters"
              className="ml-auto flex h-full w-full max-w-sm flex-col bg-white shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-slate-900/10 px-5 py-4">
                <span className="font-display text-lg font-semibold text-cream">Filters &amp; Style</span>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Close filters drawer"
                  className="rounded-full border border-slate-900/15 p-2 text-cream"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-5" data-lenis-prevent>
                {filterContent(true)}
              </div>
              <div className="flex items-center gap-3 border-t border-slate-900/10 bg-white p-4">
                <button type="button" onClick={clearAll} className="btn-ghost flex-1 rounded-full py-3 text-xs font-semibold">
                  Clear filters
                </button>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  className="btn-gold flex-[1.6] rounded-full py-3 text-xs font-bold"
                >
                  Show {results.length} {results.length === 1 ? "result" : "results"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function FilterSection({
  title,
  count = 0,
  defaultOpen = true,
  children,
}: {
  title: string;
  count?: number;
  defaultOpen?: boolean;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-slate-900/[0.07] pb-5 last:border-b-0 last:pb-0">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full items-center justify-between text-left text-[13px] font-semibold text-cream"
      >
        <span className="flex items-center gap-2">
          {title}
          {count > 0 && <span className="rounded-full bg-blue-600/20 px-1.5 py-0.5 font-mono text-[9px] text-gold">{count}</span>}
        </span>
        <ChevronDown className={`h-4 w-4 text-cream-muted transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && <div className="mt-3.5">{children}</div>}
    </div>
  );
}

function CheckRow({ label, checked, count, onChange }: { label: string; checked: boolean; count: number; onChange: () => void }) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      onClick={onChange}
      className="group flex w-full items-center justify-between rounded-lg px-1.5 py-1.5 text-left text-xs transition hover:bg-slate-900/[0.03]"
    >
      <span className="flex items-center gap-2.5">
        <span className={`flex h-4 w-4 items-center justify-center rounded border transition ${checked ? "border-gold bg-gold text-white" : "border-slate-900/25 bg-transparent group-hover:border-slate-900/45"}`}>
          {checked && <Check className="h-3 w-3 stroke-[3]" />}
        </span>
        <span className={checked ? "font-medium text-cream" : "text-cream-muted group-hover:text-cream"}>{label}</span>
      </span>
      <span className="font-mono text-[10px] text-cream-muted/50">{count}</span>
    </button>
  );
}
