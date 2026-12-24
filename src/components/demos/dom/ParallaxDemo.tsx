"use client";

import { useEffect, useRef, useState } from "react";
import { useApp } from "@/components/providers/AppProviders";
import { DEMO_PILL, DEMO_PILL_ACTIVE, DemoToolbar } from "../shared";

const PALETTES = [
  { name: "Golden Hour", sky1: "#E8D7B5", sky2: "#C99D6E", far: "#B38359", mid: "#6E503B", near: "#2D241E", sun: "#F4EBD8" },
  { name: "Arctic Dawn", sky1: "#E6ECF0", sky2: "#A9BDCC", far: "#8DA4B8", mid: "#4A6478", near: "#1D2B38", sun: "#FDFBF4" },
  { name: "Terracotta", sky1: "#F1D2B8", sky2: "#C66B45", far: "#B55433", mid: "#5B2E20", near: "#231410", sun: "#FFE9D2" },
];

export default function ParallaxDemo() {
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number>(0);
  const [progress, setProgress] = useState(0);
  const [pointer, setPointer] = useState({ x: 0, y: 0 });
  const [paletteIdx, setPaletteIdx] = useState(0);
  const [enabled, setEnabled] = useState(true);
  const pal = PALETTES[paletteIdx];
  const { reduceMotion } = useApp();

  useEffect(() => () => cancelAnimationFrame(rafRef.current), []);

  const handleScroll = () => {
    const el = scrollerRef.current;
    if (!el) return;
    const max = Math.max(1, el.scrollHeight - el.clientHeight);
    setProgress(el.scrollTop / max);
  };

  const layerStyle = (depth: number) => {
    const factor = enabled ? 1 : 0;
    return {
      transform: `translate3d(${pointer.x * depth * 26 * factor}px, ${(progress * 240 * depth - 40 * depth) * factor + pointer.y * depth * 12 * factor}px, 0)`,
      transition: "transform 120ms ease-out",
    };
  };

  const animateTour = () => {
    cancelAnimationFrame(rafRef.current);
    const el = scrollerRef.current;
    if (!el) return;
    const max = el.scrollHeight - el.clientHeight;
    const start = performance.now();
    const dur = reduceMotion ? 1 : 2800;
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / dur);
      const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      el.scrollTop = eased * max;
      if (t < 1) rafRef.current = requestAnimationFrame(step);
    };
    rafRef.current = requestAnimationFrame(step);
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-white/12 bg-[#101216]">
      <div className="relative h-[440px] bg-[#E8D7B5] sm:h-[500px]">
        <div
          ref={scrollerRef}
          onScroll={handleScroll}
          onPointerMove={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            setPointer({ x: ((e.clientX - r.left) / r.width - 0.5) * 2, y: ((e.clientY - r.top) / r.height - 0.5) * 2 });
          }}
          onPointerLeave={() => setPointer({ x: 0, y: 0 })}
          className="relative h-full overflow-y-auto"
          data-lenis-prevent
          aria-label="Parallax scrolling landscape stage"
        >
          {/* Tall scroll spacer with sticky stage */}
          <div style={{ height: "230%" }}>
            <div className="sticky top-0 h-[440px] w-full overflow-hidden sm:h-[500px]" style={{ background: `linear-gradient(180deg, ${pal.sky1}, ${pal.sky2})` }}>
              {/* Sun — slowest */}
              <div className="absolute left-1/2 top-[16%] -ml-24 h-48 w-48 rounded-full" style={{ background: pal.sun, boxShadow: `0 0 90px ${pal.sun}88`, ...layerStyle(0.22) }} />

              {/* Far mountains */}
              <svg viewBox="0 0 1200 500" preserveAspectRatio="none" className="absolute -inset-x-16 bottom-0 h-[70%] w-[calc(100%+8rem)]" style={layerStyle(0.45)}>
                <path d="M0,500 L0,290 L180,170 L320,265 L510,120 L710,275 L890,160 L1080,260 L1250,190 L1250,500 Z" fill={pal.far} />
              </svg>

              {/* Mid ridge */}
              <svg viewBox="0 0 1200 500" preserveAspectRatio="none" className="absolute -inset-x-24 bottom-0 h-[56%] w-[calc(100%+12rem)]" style={layerStyle(0.75)}>
                <path d="M0,500 L0,330 L150,220 L340,320 L540,190 L760,330 L980,200 L1220,310 L1220,500 Z" fill={pal.mid} />
              </svg>

              {/* Floating editorial typography */}
              <div className="pointer-events-none absolute inset-x-0 top-[24%] text-center" style={layerStyle(0.58)}>
                <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-black/60">Depth study · {pal.name}</p>
                <p className="font-serif-display text-5xl italic text-black/85 sm:text-7xl">Beyond the horizon</p>
              </div>

              {/* Foreground architectural arches */}
              <div className="absolute -inset-x-16 bottom-0 flex h-[36%] items-end justify-around" style={layerStyle(1.35)}>
                {[0, 1, 2, 3, 4, 5].map((i) => (
                  <div key={i} className="relative h-full w-24 rounded-t-full sm:w-32" style={{ background: pal.near }}>
                    <div className="absolute left-1/2 top-8 h-[85%] w-14 -translate-x-1/2 rounded-t-full" style={{ background: `linear-gradient(180deg, ${pal.mid}, transparent)` }} />
                  </div>
                ))}
                <div className="absolute bottom-0 left-0 right-0 h-10" style={{ background: pal.near }} />
              </div>

              <div className="absolute bottom-5 left-6 rounded-full bg-black/60 px-3 py-1 font-mono text-[10px] text-white backdrop-blur">
                Depth {(progress * 100).toFixed(0)}% · Scroll inside frame
              </div>
            </div>
          </div>
        </div>
      </div>

      <DemoToolbar onReplay={animateTour} onReset={() => { cancelAnimationFrame(rafRef.current); if (scrollerRef.current) scrollerRef.current.scrollTop = 0; setProgress(0); setPointer({ x: 0, y: 0 }); setPaletteIdx(0); setEnabled(true); }}>
        {PALETTES.map((p, i) => (
          <button key={p.name} type="button" onClick={() => setPaletteIdx(i)} className={paletteIdx === i ? DEMO_PILL_ACTIVE : DEMO_PILL}>
            {p.name}
          </button>
        ))}
        <button type="button" onClick={() => setEnabled((e) => !e)} className={enabled ? DEMO_PILL_ACTIVE : DEMO_PILL} aria-pressed={enabled}>
          Depth Motion {enabled ? "On" : "Off"}
        </button>
      </DemoToolbar>
    </div>
  );
}
