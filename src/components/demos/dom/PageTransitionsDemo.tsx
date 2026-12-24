/* eslint-disable @next/next/no-img-element -- fluid preview templates use native responsive srcSet inside variable-aspect containers */
"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { useApp } from "@/components/providers/AppProviders";
import { DemoToolbar } from "../shared";

const PAGES = [
  { id: 0, name: "Studio", bg: "#14161B", fg: "#F3F0E8", accent: "#CBAD6B", img: "/images/media/portfolio-concrete-sm.webp" },
  { id: 1, name: "Collection", bg: "#F1ECE2", fg: "#1D1A15", accent: "#B0643B", img: "/images/media/ceram-1-sm.webp" },
  { id: 2, name: "Journal", bg: "#18201B", fg: "#EFF3EE", accent: "#B7CB9C", img: "/images/media/travel-3-sm.webp" },
];

export default function PageTransitionsDemo() {
  const [page, setPage] = useState(0);
  const [selectedArticle, setSelectedArticle] = useState(0);
  const [curtainKey, setCurtainKey] = useState(0);
  const [showCurtain, setShowCurtain] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pageRef = useRef(page);
  pageRef.current = page;
  const { reduceMotion } = useApp();

  useEffect(() => () => { if (timeoutRef.current) clearTimeout(timeoutRef.current); }, []);

  const goTo = (target: number) => {
    if (target === pageRef.current && !showCurtain) {
      // still allow replay of transition on same page
    }
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    if (reduceMotion) {
      setPage(target);
      return;
    }
    setCurtainKey((k) => k + 1);
    setShowCurtain(true);
    timeoutRef.current = setTimeout(() => {
      setPage(target);
      pageRef.current = target;
      timeoutRef.current = setTimeout(() => setShowCurtain(false), 620);
    }, 520);
  };

  const p = PAGES[page];

  return (
    <div className="overflow-hidden rounded-2xl border border-white/12 bg-[#101216]">
      <div className="relative h-[440px] overflow-hidden sm:h-[480px]" style={{ background: p.bg, color: p.fg, transition: "background-color 0.45s ease, color 0.45s ease" }}>
        {/* Mini-site navigation */}
        <div className="relative z-20 flex items-center justify-between border-b px-5 py-4 sm:px-8" style={{ borderColor: "rgba(150,150,150,0.16)" }}>
          <span className="font-display text-base font-bold tracking-tight">FORME™</span>
          <nav className="flex items-center gap-1.5 sm:gap-3">
            {PAGES.map((pg, i) => (
              <button
                key={pg.name}
                type="button"
                onClick={() => goTo(i)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${page === i ? "ring-1" : "opacity-65 hover:opacity-100"}`}
                style={page === i ? { background: p.accent, color: "#14120C" } : undefined}
              >
                {pg.name}
              </button>
            ))}
          </nav>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={page}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            transition={{ duration: reduceMotion ? 0 : 0.36, ease: [0.22, 1, 0.36, 1] }}
            className="h-[calc(100%-64px)] overflow-hidden p-6 sm:p-10"
          >
            {page === 0 && (
              <div className="grid-cols-1 grid h-full items-center gap-6 sm:grid-cols-2">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.22em]" style={{ color: p.accent }}>01 — The Studio</p>
                  <h3 className="mt-3 font-display text-3xl font-bold leading-tight tracking-tight sm:text-5xl">We choreograph digital spaces.</h3>
                  <p className="mt-4 text-sm opacity-70">Every route change is a scene change. Click Collection or Journal above to feel the curtain wipe.</p>
                  <button type="button" onClick={() => goTo(1)} className="mt-6 inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-xs font-bold" style={{ background: p.accent, color: "#14120C" }}>
                    Enter Collection <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                </div>
                <img src={p.img} alt="Architectural concrete gallery" className="h-48 w-full rounded-2xl object-cover sm:h-64" />
              </div>
            )}

            {page === 1 && (
              <div className="flex h-full flex-col justify-between">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.22em]" style={{ color: p.accent }}>02 — Selected Pieces</p>
                  <h3 className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-4xl">Objects of quiet character.</h3>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  {["/images/media/ceram-1-sm.webp", "/images/media/ceram-2-sm.webp", "/images/media/ceram-3-sm.webp"].map((src, i) => (
                    <div key={i} className="overflow-hidden rounded-xl">
                      <img src={src} alt="" className="aspect-[4/3] w-full object-cover" />
                      <p className="mt-2 text-xs font-semibold">Series 0{i + 1}</p>
                    </div>
                  ))}
                </div>
                <button type="button" onClick={() => goTo(2)} className="self-start inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-xs font-bold" style={{ background: p.accent, color: "#FFFFFF" }}>
                  Read the Journal <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            {page === 2 && (
              <div className="flex h-full flex-col">
                <p className="font-mono text-[11px] uppercase tracking-[0.22em]" style={{ color: p.accent }}>03 — Journal Notes</p>
                <h3 className="mt-1.5 font-display text-2xl font-bold tracking-tight sm:text-3xl">Notes on motion and craft</h3>
                <div className="mt-4 space-y-2.5 overflow-y-auto" data-lenis-prevent>
                  {[
                    { t: "Designing transitions that never block intent", d: "How timing under 600ms keeps orientation intact." },
                    { t: "Why warm graphite beats pure black", d: "Surface elevation without harsh contrast shocks." },
                    { t: "Choreographing stagger without chaos", d: "Using 40ms offsets to create rhythm." },
                  ].map((a, i) => (
                    <button
                      key={a.t}
                      type="button"
                      onClick={() => setSelectedArticle(i)}
                      className="block w-full rounded-xl border p-3 text-left transition"
                      style={{ borderColor: selectedArticle === i ? p.accent : "rgba(255,255,255,0.12)" }}
                    >
                      <p className="font-display text-sm font-semibold">{a.t}</p>
                      <p className="mt-0.5 text-xs opacity-70">{a.d}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Curtain wipe overlay */}
        {showCurtain && (
          <div key={curtainKey} className="pointer-events-none absolute inset-0 z-30 flex">
            {[0, 1, 2, 3, 4].map((i) => (
              <motion.div
                key={i}
                initial={{ clipPath: "inset(0 100% 0 0)" }}
                animate={{ clipPath: ["inset(0 100% 0 0)", "inset(0 0% 0 0)", "inset(0 0% 0 0)", "inset(0 0 0 100%)"] }}
                transition={{ duration: 1.15, delay: i * 0.045, times: [0, 0.38, 0.56, 1], ease: [0.65, 0, 0.35, 1] }}
                className="h-full flex-1"
                style={{ background: i % 2 === 0 ? "#CBAD6B" : "#1A1C22" }}
              />
            ))}
          </div>
        )}
      </div>

      <DemoToolbar onReplay={() => goTo((page + 1) % PAGES.length)} onReset={() => { if (timeoutRef.current) clearTimeout(timeoutRef.current); setShowCurtain(false); setPage(0); setSelectedArticle(0); }}>
        <span>Use the tabs above to travel between Studio, Collection and Journal.</span>
      </DemoToolbar>
    </div>
  );
}
