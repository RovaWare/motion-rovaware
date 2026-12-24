/* eslint-disable @next/next/no-img-element -- fluid preview templates use native responsive srcSet inside variable-aspect containers */
"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, ArrowUpRight, Check, ChevronRight, Menu, Search, Sparkles, X } from "lucide-react";
import type { Project } from "@/data/projects";
import { useApp } from "@/components/providers/AppProviders";

function lum(hex: string) {
  const h = hex.replace("#", "");
  const r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16);
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
}

export default function LiveConceptSite({
  project: p,
  narrow = false,
  altTheme = false,
}: {
  project: Project;
  narrow?: boolean;
  altTheme?: boolean;
}) {
  const { reduceMotion } = useApp();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const [activeNav, setActiveNav] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [selectedCard, setSelectedCard] = useState<number | null>(0);
  const [finish, setFinish] = useState(0);
  const [notice, setNotice] = useState<string | null>(null);
  const [range, setRange] = useState<"24H" | "7D" | "30D">("7D");
  const [dashSearch, setDashSearch] = useState("");
  const [annual, setAnnual] = useState(true);
  const [chosenPlan, setChosenPlan] = useState<string | null>(null);

  const bg = altTheme ? (lum(p.palette.bg) < 0.5 ? "#F1EDE3" : "#111419") : p.palette.bg;
  const darkBg = lum(bg) < 0.5;
  const surface = darkBg ? "rgba(255,255,255,0.055)" : "rgba(20,20,18,0.045)";
  const ink = darkBg ? "#F4F1EA" : "#1C1B18";
  const muted = darkBg ? "rgba(244,241,234,0.66)" : "rgba(28,27,24,0.64)";
  const line = darkBg ? "rgba(244,241,234,0.11)" : "rgba(28,27,24,0.11)";
  const accent = finish === 1 ? "#B68B52" : finish === 2 ? "#6D8474" : p.palette.accent;
  const btnInk = lum(accent) > 0.58 ? "#181510" : "#FFFFFF";

  const scrollToSection = (id: string) => {
    setMenuOpen(false);
    const root = rootRef.current;
    const target = root?.querySelector<HTMLElement>(`[data-section="${id}"]`);
    if (target) {
      target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    }
  };

  const handleNav = (i: number) => {
    setActiveNav(i);
    if (i === 0) scrollToSection("hero");
    else if (i === 1) scrollToSection("showcase");
    else if (i === p.nav.length - 1) scrollToSection("contact");
    else scrollToSection("story");
  };

  const imgSrc = (idx: number) => `/images/media/${p.mediaKeys[idx % p.mediaKeys.length]}.webp`;
  const imgSm = (idx: number) => `/images/media/${p.mediaKeys[idx % p.mediaKeys.length]}-sm.webp`;

  const isPricingView = p.layout === "pricing" || p.focusSection === "pricing";

  // Deterministic chart path per range & active nav tab
  const chartPath = useMemo(() => {
    const seed = range.charCodeAt(0) + activeNav * 7;
    const n = 14;
    const pts = Array.from({ length: n }, (_, i) => {
      const x = (i / (n - 1)) * 680;
      const y = 140 - (Math.sin(i * 0.55 + seed) * 26 + Math.cos(i * 0.23 + seed * 2) * 22 + i * 5.2);
      return [x, Math.max(14, Math.min(155, y))] as [number, number];
    });
    let d = `M ${pts[0][0]} ${pts[0][1]}`;
    for (let i = 1; i < pts.length; i++) {
      const [x0, y0] = pts[i - 1];
      const [x1, y1] = pts[i];
      const cx = (x0 + x1) / 2;
      d += ` C ${cx} ${y0}, ${cx} ${y1}, ${x1} ${y1}`;
    }
    return { line: d, area: `${d} L 680 170 L 0 170 Z` };
  }, [range, activeNav]);

  if (p.layout === "dashboard") {
    const filteredCards = p.cards.filter((c) => (c.title + c.subtitle + c.tag).toLowerCase().includes(dashSearch.toLowerCase()));
    const mult = range === "24H" ? 0.32 : range === "30D" ? 3.6 : 1;
    return (
      <div ref={rootRef} className="min-h-full select-none p-3 sm:p-5" style={{ background: bg, color: ink }}>
        {/* Mini dashboard chrome */}
        <div className="rounded-2xl border p-4 sm:p-6" style={{ borderColor: line, background: surface }}>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-4" style={{ borderColor: line }}>
            <div className="flex items-center gap-2.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg text-xs font-bold" style={{ background: accent, color: btnInk }}>{p.brand.slice(0, 1)}</span>
              <span className="font-display text-sm font-bold tracking-tight">{p.brand}</span>
              <span className="hidden rounded-full px-2 py-0.5 font-mono text-[9px] uppercase tracking-widest sm:inline" style={{ background: surface, color: muted }}>Concept</span>
            </div>
            <label className="flex min-w-[180px] flex-1 items-center gap-2 rounded-full border px-3 py-1.5 sm:max-w-xs" style={{ borderColor: line }}>
              <Search className="h-3.5 w-3.5" style={{ color: muted }} />
              <input
                value={dashSearch}
                onChange={(e) => setDashSearch(e.target.value)}
                placeholder="Filter streams..."
                aria-label="Filter dashboard activity streams"
                className="w-full bg-transparent text-xs outline-none"
                style={{ color: ink }}
              />
              {dashSearch && (
                <button type="button" onClick={() => setDashSearch("")} aria-label="Clear stream filter">
                  <X className="h-3 w-3" />
                </button>
              )}
            </label>
          </div>

          {/* Section tabs */}
          <div className="no-scrollbar mt-4 flex gap-1.5 overflow-x-auto pb-1">
            {p.nav.map((n, i) => (
              <button
                key={n}
                type="button"
                onClick={() => setActiveNav(i)}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${activeNav === i ? "text-black" : ""}`}
                style={activeNav === i ? { background: accent, color: btnInk } : { background: surface, color: muted }}
              >
                {n}
              </button>
            ))}
          </div>

          {/* KPIs */}
          <div className={`mt-4 grid gap-2.5 ${narrow ? "grid-cols-2" : "grid-cols-4"}`}>
            {p.stats.concat([{ value: "97.4%", label: "System health sample" }]).slice(0, 4).map((s, i) => (
              <div key={i} className="rounded-xl border p-3" style={{ borderColor: line }}>
                <p className="text-[11px]" style={{ color: muted }}>{s.label.replace(" sample", "")}</p>
                <p className="mt-1 font-display text-xl font-bold sm:text-2xl">{s.value}</p>
                <p className="mt-1 font-mono text-[10px]" style={{ color: accent }}>+{((i + 2) * mult).toFixed(1)}% sample</p>
              </div>
            ))}
          </div>

          {/* Chart */}
          <div className="mt-4 rounded-xl border p-4" style={{ borderColor: line }}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="font-display text-sm font-semibold">{p.nav[activeNav]} overview</p>
                <p className="text-[11px]" style={{ color: muted }}>Illustrative simulated dataset · {range} window</p>
              </div>
              <div className="flex gap-1 rounded-full p-1" style={{ background: surface }}>
                {(["24H", "7D", "30D"] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRange(r)}
                    className="rounded-full px-2.5 py-1 font-mono text-[10px] font-semibold"
                    style={range === r ? { background: accent, color: btnInk } : { color: muted }}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>
            <svg viewBox="0 0 680 180" className="mt-3 h-36 w-full overflow-visible">
              <defs>
                <linearGradient id="liveDashGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={accent} stopOpacity="0.35" />
                  <stop offset="100%" stopColor={accent} stopOpacity="0" />
                </linearGradient>
              </defs>
              {[40, 80, 120, 160].map((y) => <line key={y} x1="0" y1={y} x2="680" y2={y} stroke={line} strokeDasharray="4 4" />)}
              <path d={chartPath.area} fill="url(#liveDashGrad)" />
              <path d={chartPath.line} fill="none" stroke={accent} strokeWidth="3" strokeLinecap="round" />
            </svg>
          </div>

          {/* Streams */}
          <div className="grid-cols-1 mt-4 grid gap-2.5 sm:grid-cols-3">
            {(filteredCards.length ? filteredCards : [{ title: "No matching streams", subtitle: "Clear the filter to see all sample cards.", tag: "Empty" }]).map((c, i) => (
              <div key={i} className="rounded-xl border p-3" style={{ borderColor: line }}>
                <span className="font-mono text-[10px]" style={{ color: accent }}>{c.tag}</span>
                <p className="mt-1 font-display text-sm font-semibold">{c.title}</p>
                <p className="mt-0.5 text-xs" style={{ color: muted }}>{c.subtitle}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const heroOverPhoto = p.layout === "cinematic" || p.layout === "glass" || p.layout === "section-hero" && p.theme === "dark";

  return (
    <div
      ref={rootRef}
      className="min-h-full select-none"
      style={{ background: bg, color: ink }}
    >
      {/* Concept banner notice */}
      {notice && (
        <div className="flex items-center justify-between gap-3 px-4 py-2.5 text-xs font-medium" style={{ background: accent, color: btnInk }}>
          <span>{notice}</span>
          <button type="button" onClick={() => setNotice(null)} aria-label="Dismiss notice"><X className="h-3.5 w-3.5" /></button>
        </div>
      )}

      {/* Site header */}
      <div className="sticky top-0 z-20 border-b backdrop-blur-xl" style={{ background: darkBg ? "rgba(16,18,22,0.82)" : "rgba(246,243,236,0.86)", borderColor: line }}>
        <div className="flex items-center justify-between px-5 py-4 sm:px-8">
          <span className="font-display text-base font-bold tracking-tight sm:text-lg" style={{ color: ink }}>{p.brand}</span>
          {!narrow && (
            <nav className="flex items-center gap-5" aria-label={`${p.title} preview navigation`}>
              {p.nav.map((n, i) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => handleNav(i)}
                  className="text-xs font-medium transition"
                  style={{ color: activeNav === i ? accent : ink, opacity: activeNav === i ? 1 : 0.78 }}
                >
                  {n}
                </button>
              ))}
            </nav>
          )}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                scrollToSection("contact");
                setNotice(`${p.brand} is a fictional RovaWare Motion concept — request a real build inspired by it below.`);
              }}
              className="rounded-full px-3.5 py-2 text-xs font-bold transition hover:opacity-90"
              style={{ background: accent, color: btnInk }}
            >
              {p.ctaLabel}
            </button>
            {narrow && (
              <button type="button" onClick={() => setMenuOpen((v) => !v)} aria-label="Toggle concept site menu" className="rounded-full border p-2" style={{ borderColor: line }}>
                {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
              </button>
            )}
          </div>
        </div>
        {menuOpen && narrow && (
          <div className="grid gap-1 border-t px-5 py-3" style={{ borderColor: line }}>
            {p.nav.map((n, i) => (
              <button key={n} type="button" onClick={() => handleNav(i)} className="py-2 text-left text-sm font-medium" style={{ color: activeNav === i ? accent : ink }}>
                {n}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Hero */}
      <section data-section="hero" className="relative">
        {heroOverPhoto ? (
          <div className="relative overflow-hidden">
            <motion.img
              key={`hero-${p.slug}`}
              src={imgSrc(0)}
              srcSet={`${imgSm(0)} 640w, ${imgSrc(0)} 1280w`}
              sizes="(max-width: 768px) 100vw, 1100px"
              alt={p.title}
              initial={{ opacity: 0, scale: 1.07 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: reduceMotion ? 0 : 1.1, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-black/35" />
            <div className={`relative px-6 py-16 sm:px-10 ${narrow ? "py-14" : "sm:py-24"}`}>
              <p className="font-mono text-[10px] uppercase tracking-[0.22em]" style={{ color: accent }}>{p.category} · Concept</p>
              <h3 className={`mt-4 max-w-3xl font-display font-bold leading-[1.02] tracking-[-0.035em] text-white ${narrow ? "text-4xl" : "text-5xl sm:text-6xl"}`}>
                {p.headline}{" "}
                {p.headlineItalic && <span className="font-serif-display font-normal italic">{p.headlineItalic}</span>}
              </h3>
              <p className="mt-4 max-w-lg text-sm leading-relaxed text-white/80">{p.subline}</p>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => scrollToSection("showcase")}
                  className="inline-flex items-center gap-2 rounded-full px-5 py-3 text-xs font-bold"
                  style={{ background: accent, color: btnInk }}
                >
                  {p.ctaLabel} <ArrowRight className="h-3.5 w-3.5" />
                </button>
                {p.demoRoute && (
                  <Link
                    href={p.demoRoute}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/35 bg-black/25 px-4 py-3 text-xs font-semibold text-white backdrop-blur hover:bg-black/40"
                  >
                    Live Motion Demo <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                )}
              </div>
              <div className={`mt-12 grid gap-4 border-t border-white/15 pt-5 ${narrow ? "grid-cols-2" : "grid-cols-3"}`}>
                {p.stats.map((s, i) => (
                  <div key={i}>
                    <p className="font-display text-xl font-bold text-white sm:text-2xl">{s.value.replace(" concept", "")}</p>
                    <p className="text-[11px] text-white/60">{s.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className={`grid items-center gap-8 px-6 py-10 sm:px-10 sm:py-14 ${narrow ? "grid-cols-1" : "grid-cols-12"}`}>
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: reduceMotion ? 0 : 0.65, ease: [0.22, 1, 0.36, 1] }}
              className={narrow ? "" : "col-span-6"}
            >
              <p className="font-mono text-[10px] uppercase tracking-[0.2em]" style={{ color: accent }}>{p.category} · {p.styles[0]}</p>
              <h3 className={`mt-3 font-display font-bold leading-[1.05] tracking-[-0.035em] ${narrow ? "text-4xl" : "text-4xl sm:text-5xl"}`}>
                {p.headline}{" "}
                {p.headlineItalic && <span className="font-serif-display font-normal italic" style={{ color: accent }}>{p.headlineItalic}</span>}
              </h3>
              <p className="mt-4 text-sm leading-relaxed" style={{ color: muted }}>{p.subline}</p>

              {(p.kind === "3d" || p.layout === "product") && (
                <div className="mt-5 flex items-center gap-2.5">
                  <span className="text-xs" style={{ color: muted }}>Finish:</span>
                  {[p.palette.accent, "#B68B52", "#6D8474"].map((c, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setFinish(i)}
                      aria-label={`Select finish ${i + 1}`}
                      className={`h-5 w-5 rounded-full border-2 ${finish === i ? "border-current scale-110" : "border-transparent"}`}
                      style={{ background: c }}
                    />
                  ))}
                </div>
              )}

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => scrollToSection("showcase")}
                  className="inline-flex items-center gap-2 rounded-full px-5 py-3 text-xs font-bold transition hover:opacity-90"
                  style={{ background: accent, color: btnInk }}
                >
                  {p.ctaLabel} <ArrowRight className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => { setActiveNav(2); scrollToSection("story"); }}
                  className="rounded-full border px-4 py-3 text-xs font-semibold"
                  style={{ borderColor: line, color: ink }}
                >
                  Our story
                </button>
              </div>

              <div className="mt-9 flex flex-wrap gap-6 border-t pt-5" style={{ borderColor: line }}>
                {p.stats.map((s, i) => (
                  <div key={i}>
                    <p className="font-display text-lg font-bold">{s.value}</p>
                    <p className="text-[11px]" style={{ color: muted }}>{s.label}</p>
                  </div>
                ))}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: reduceMotion ? 0 : 0.8, delay: 0.1 }}
              className={`overflow-hidden rounded-3xl ${narrow ? "" : "col-span-6"}`}
            >
              <img
                src={imgSrc(0)}
                srcSet={`${imgSm(0)} 640w, ${imgSrc(0)} 1280w`}
                sizes="(max-width: 768px) 100vw, 720px"
                alt={p.title}
                className="aspect-[4/3] w-full object-cover transition-transform duration-700 hover:scale-105"
              />
            </motion.div>
          </div>
        )}
      </section>

      {/* Showcase or pricing */}
      <section data-section="showcase" className="px-6 py-12 sm:px-10">
        {isPricingView ? (
          <div>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h4 className="font-display text-2xl font-bold tracking-tight">Choose your edition</h4>
              <button
                type="button"
                onClick={() => setAnnual((a) => !a)}
                className="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold"
                style={{ background: surface, color: ink }}
              >
                <span>{annual ? "Annual" : "Monthly"}</span>
                <span className="font-mono text-[10px]" style={{ color: accent }}>{annual ? "SAVE 20%" : "MONTHLY"}</span>
              </button>
            </div>
            <div className={`mt-6 grid gap-4 ${narrow ? "grid-cols-1" : "grid-cols-3"}`}>
              {(p.cards.length >= 3 ? p.cards.slice(0, 3) : p.stats.slice(0, 3).map((s) => ({ title: s.label, subtitle: "Crafted tier", tag: s.value }))).map((c, i) => {
                const baseNum = i === 0 ? 0 : i === 1 ? 49 : 120;
                const priceStr = c.title.toLowerCase().includes("custom") || c.title.toLowerCase().includes("enterprise") ? "Custom" : `$${annual ? Math.round(baseNum * 0.8) : baseNum}`;
                const selected = chosenPlan === c.title;
                return (
                  <div
                    key={i}
                    className="rounded-2xl border p-5 transition-all"
                    style={{ borderColor: i === 1 || selected ? accent : line, background: i === 1 ? surface : "transparent" }}
                  >
                    <p className="font-display text-base font-bold">{c.title}</p>
                    <p className="mt-3 font-display text-3xl font-bold" style={{ color: i === 1 ? accent : ink }}>{priceStr}</p>
                    <p className="mt-2 text-xs leading-relaxed" style={{ color: muted }}>{c.subtitle}</p>
                    <ul className="mt-4 space-y-2 text-[11px]" style={{ color: muted }}>
                      {["Curated components", "Responsive layouts", "Motion presets"].map((f) => (
                        <li key={f} className="flex items-center gap-1.5"><Check className="h-3 w-3" style={{ color: accent }} /> {f}</li>
                      ))}
                    </ul>
                    <button
                      type="button"
                      onClick={() => setChosenPlan(selected ? null : c.title)}
                      className="mt-5 w-full rounded-full py-2.5 text-xs font-bold transition"
                      style={selected || i === 1 ? { background: accent, color: btnInk } : { background: surface, color: ink }}
                    >
                      {selected ? "Selected ✓" : "Select edition"}
                    </button>
                  </div>
                );
              })}
            </div>
            {chosenPlan && (
              <p className="mt-4 rounded-xl px-4 py-3 text-xs" style={{ background: surface, color: muted }}>
                You selected the <strong style={{ color: ink }}>{chosenPlan}</strong> concept tier ({annual ? "annual" : "monthly"} billing view). This is an interactive demonstration of the section UI.
              </p>
            )}
          </div>
        ) : (
          <div>
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.2em]" style={{ color: accent }}>Selected Showcase</p>
                <h4 className="mt-1.5 font-display text-2xl font-bold tracking-tight sm:text-3xl">{p.cards[0]?.tag || p.category} collection</h4>
              </div>
              <span className="text-xs" style={{ color: muted }}>Click any card to inspect</span>
            </div>

            <div className={`mt-6 grid gap-4 ${narrow ? "grid-cols-1" : "grid-cols-3"}`}>
              {p.cards.slice(0, 3).map((c, i) => {
                const isSel = selectedCard === i;
                return (
                  <button
                    key={`${c.title}-${i}`}
                    type="button"
                    onClick={() => setSelectedCard(isSel ? null : i)}
                    className="group overflow-hidden rounded-2xl border text-left transition-all hover:-translate-y-1"
                    style={{ borderColor: isSel ? accent : line, background: surface }}
                  >
                    <div className="aspect-[16/10] overflow-hidden">
                      <img
                        src={imgSm(i + 1)}
                        alt={c.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    </div>
                    <div className="p-4">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[10px] uppercase tracking-wider" style={{ color: accent }}>{c.tag}</span>
                        <ChevronRight className={`h-3.5 w-3.5 transition-transform ${isSel ? "rotate-90" : ""}`} />
                      </div>
                      <p className="mt-1.5 font-display text-base font-bold">{c.title}</p>
                      <p className="mt-1 text-xs" style={{ color: muted }}>{c.subtitle}</p>
                    </div>
                  </button>
                );
              })}
            </div>

            {selectedCard !== null && p.cards[selectedCard] && (
              <motion.div
                key={selectedCard}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`mt-5 flex flex-col items-center gap-5 rounded-2xl border p-4 sm:p-5 ${narrow ? "" : "sm:flex-row"}`}
                style={{ borderColor: line, background: surface }}
              >
                <img src={imgSrc(selectedCard + 1)} alt="" className={`rounded-xl object-cover ${narrow ? "h-44 w-full" : "h-36 w-56 shrink-0"}`} loading="lazy" />
                <div className="flex-1">
                  <p className="font-mono text-[10px] uppercase tracking-widest" style={{ color: accent }}>Inspecting · {p.cards[selectedCard].tag}</p>
                  <p className="mt-1 font-display text-xl font-bold">{p.cards[selectedCard].title}</p>
                  <p className="mt-1.5 text-xs leading-relaxed" style={{ color: muted }}>
                    {p.cards[selectedCard].subtitle}. Featured animation styles in this study: {p.animationTypes.slice(0, 3).join(", ")}.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedCard(null)}
                  className="rounded-full border p-2 text-xs"
                  style={{ borderColor: line }}
                  aria-label="Close selected item detail"
                >
                  <X className="h-4 w-4" />
                </button>
              </motion.div>
            )}
          </div>
        )}
      </section>

      {/* Story / motion notes */}
      <section data-section="story" className="border-t px-6 py-10 sm:px-10" style={{ borderColor: line }}>
        <div className={`grid items-center gap-8 ${narrow ? "grid-cols-1" : "grid-cols-2"}`}>
          <div>
            <p className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.2em]" style={{ color: accent }}>
              <Sparkles className="h-3 w-3" /> Motion Architecture
            </p>
            <h4 className="mt-2 font-display text-xl font-bold tracking-tight">Crafted with {p.animationTypes.slice(0, 2).join(" & ")}</h4>
            <ul className="mt-4 space-y-2 text-xs" style={{ color: muted }}>
              {p.techniques.map((t) => (
                <li key={t} className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full" style={{ background: accent }} /> {t}</li>
              ))}
            </ul>
          </div>
          <div className="flex flex-wrap gap-2">
            {p.technologies.map((t) => (
              <span key={t} className="rounded-full px-3 py-1.5 text-xs font-medium" style={{ background: surface, color: ink }}>{t}</span>
            ))}
          </div>
        </div>
      </section>

      {/* Contact / footer */}
      <section data-section="contact" className="px-6 py-10 sm:px-10" style={{ background: darkBg ? "#0C0D10" : "#E8E2D6", color: darkBg ? "#F4F1EA" : "#1C1B18" }}>
        <p className="font-display text-2xl font-bold tracking-tight sm:text-3xl">Build an experience like {p.brand}.</p>
        <p className="mt-2 text-xs opacity-70">Fictional concept interface rendered live by RovaWare Motion.</p>
        <Link
          href={`/start-a-project?reference=${p.slug}`}
          className="mt-5 inline-flex items-center gap-2 rounded-full px-5 py-3 text-xs font-bold"
          style={{ background: accent, color: btnInk }}
        >
          Request a similar website <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </section>
    </div>
  );
}
