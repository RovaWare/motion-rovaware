"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowDown } from "lucide-react";
import { useApp } from "@/components/providers/AppProviders";
import { DEMO_PILL, DEMO_PILL_ACTIVE, DemoToolbar, useInViewActive } from "../shared";

const PALETTES = [
  { name: "Espresso", bg: "#1a120d", ink: "#f6e9d6", a: [214, 170, 110], b: [120, 70, 40] },
  { name: "Matcha", bg: "#10190f", ink: "#eef6dc", a: [190, 220, 130], b: [70, 120, 60] },
  { name: "Berry", bg: "#1a0d14", ink: "#ffe6ee", a: [255, 150, 180], b: [150, 40, 90] },
];

const CHAPTERS = [
  { title: "01 · Gather", text: "Everything starts tightly wound at the centre." },
  { title: "02 · Unwind", text: "Scroll and the spiral opens, bead by bead." },
  { title: "03 · Serve", text: "Fully open — the sequence lands on its final frame." },
];

const BEADS = 72;
const TURNS = 3.4;

export default function SpiralScrubDemo() {
  const [paletteIdx, setPaletteIdx] = useState(0);
  const [progress, setProgress] = useState(0);
  const { ref: wrapRef, inView } = useInViewActive<HTMLDivElement>();
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const target = useRef(0);
  const tourRaf = useRef(0);
  const paletteRef = useRef(paletteIdx);
  paletteRef.current = paletteIdx;
  const { reduceMotion } = useApp();
  const pal = PALETTES[paletteIdx];

  useEffect(() => () => cancelAnimationFrame(tourRaf.current), []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let raf = 0;
    let w = 0;
    let h = 0;
    let cur = target.current;
    let idle = 0;

    const resize = () => {
      const p = canvas.parentElement;
      if (!p) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = p.clientWidth;
      h = p.clientHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize);
    if (canvas.parentElement) ro.observe(canvas.parentElement);

    const loop = () => {
      if (inView) {
        cur += (target.current - cur) * (reduceMotion ? 1 : 0.12);
        if (!reduceMotion) idle += 0.0025;
        const p = cur;
        const { a, b } = PALETTES[paletteRef.current];
        const cx = w * 0.56;
        const cy = h * 0.5;
        const maxR = Math.min(w, h) * 0.44;
        const pos = (i: number) => {
          const t = i / (BEADS - 1);
          const ang = t * TURNS * Math.PI * 2 + p * 5.2 + idle;
          const rad = (10 + t * maxR) * (0.22 + 0.78 * p);
          return { t, ang, x: cx + Math.cos(ang) * rad, y: cy + Math.sin(ang) * rad };
        };

        ctx.clearRect(0, 0, w, h);

        ctx.beginPath();
        for (let i = 0; i < BEADS; i++) {
          const q = pos(i);
          if (i === 0) ctx.moveTo(q.x, q.y);
          else ctx.lineTo(q.x, q.y);
        }
        ctx.strokeStyle = `rgba(${a[0]},${a[1]},${a[2]},0.22)`;
        ctx.lineWidth = 1.2;
        ctx.stroke();

        for (let i = 0; i < BEADS; i++) {
          const q = pos(i);
          const size = (2.5 + q.t * 8.5) * (0.55 + 0.45 * p);
          const r = Math.round(b[0] + (a[0] - b[0]) * q.t);
          const g = Math.round(b[1] + (a[1] - b[1]) * q.t);
          const bl = Math.round(b[2] + (a[2] - b[2]) * q.t);
          ctx.save();
          ctx.translate(q.x, q.y);
          ctx.rotate(q.ang + Math.PI / 2);
          ctx.fillStyle = `rgb(${r},${g},${bl})`;
          ctx.beginPath();
          ctx.ellipse(0, 0, size, size * 0.62, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = "rgba(0,0,0,0.35)";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(-size * 0.6, 0);
          ctx.lineTo(size * 0.6, 0);
          ctx.stroke();
          ctx.restore();
        }

        ctx.fillStyle = `rgb(${a[0]},${a[1]},${a[2]})`;
        ctx.beginPath();
        ctx.arc(cx, cy, 14 + p * 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = `rgb(${a[0]},${a[1]},${a[2]})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(cx, cy, 28 + p * 10, -Math.PI / 2, -Math.PI / 2 + p * Math.PI * 2);
        ctx.stroke();
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [inView, reduceMotion]);

  const onScroll = () => {
    const el = scrollerRef.current;
    if (!el) return;
    const max = Math.max(1, el.scrollHeight - el.clientHeight);
    const p = Math.min(1, Math.max(0, el.scrollTop / max));
    target.current = p;
    setProgress(Math.round(p * 100) / 100);
  };

  const tour = () => {
    const el = scrollerRef.current;
    if (!el) return;
    cancelAnimationFrame(tourRaf.current);
    const max = el.scrollHeight - el.clientHeight;
    if (reduceMotion) {
      el.scrollTop = max;
      return;
    }
    el.scrollTop = 0;
    const start = performance.now();
    const step = (now: number) => {
      const t = Math.max(0, Math.min(1, (now - start) / 4200));
      const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      el.scrollTop = eased * max;
      if (t < 1) tourRaf.current = requestAnimationFrame(step);
    };
    tourRaf.current = requestAnimationFrame(step);
  };

  const chapter = CHAPTERS[progress < 0.34 ? 0 : progress < 0.72 ? 1 : 2];

  return (
    <div ref={wrapRef} className="overflow-hidden rounded-2xl border border-white/12 bg-[#101216]">
      <div data-demo-stage className="relative h-[400px] sm:h-[470px]" style={{ background: pal.bg, color: pal.ink, transition: "background 0.5s ease" }}>
        <div
          ref={scrollerRef}
          onScroll={onScroll}
          onWheel={() => cancelAnimationFrame(tourRaf.current)}
          onTouchStart={() => cancelAnimationFrame(tourRaf.current)}
          data-lenis-prevent
          tabIndex={0}
          aria-label="Scroll inside this area to scrub the spiral sequence"
          className="h-full overflow-y-auto overscroll-contain"
        >
          <div style={{ height: "340%" }}>
            <div className="sticky top-0 h-[400px] w-full overflow-hidden sm:h-[470px]">
              <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" aria-hidden="true" />

              <div className="pointer-events-none absolute left-5 top-5 font-mono text-[10px] uppercase tracking-[0.22em] opacity-70">Scroll-scrubbed sequence · {pal.name}</div>
              <div className="pointer-events-none absolute right-5 top-5 rounded-full bg-black/40 px-3 py-1 font-mono text-xs backdrop-blur">{Math.round(progress * 100)}%</div>

              <div className="pointer-events-none absolute bottom-5 left-5 max-w-[240px]">
                <p className="font-mono text-[10px] uppercase tracking-widest opacity-70">{chapter.title}</p>
                <p className="mt-1.5 font-display text-xl font-bold leading-tight tracking-tight sm:text-2xl">{chapter.text}</p>
              </div>

              {progress < 0.04 && (
                <div className="pointer-events-none absolute bottom-5 right-5 flex items-center gap-1.5 text-xs opacity-80">
                  Scroll here <ArrowDown className="h-3.5 w-3.5" />
                </div>
              )}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1 bg-white/10">
                <div className="h-full" style={{ width: `${progress * 100}%`, background: `rgb(${pal.a.join(",")})` }} />
              </div>
            </div>
          </div>
        </div>
      </div>

      <DemoToolbar
        onReplay={tour}
        onReset={() => {
          cancelAnimationFrame(tourRaf.current);
          if (scrollerRef.current) scrollerRef.current.scrollTop = 0;
          target.current = 0;
          setProgress(0);
          setPaletteIdx(0);
        }}
      >
        {PALETTES.map((p, i) => (
          <button key={p.name} type="button" onClick={() => setPaletteIdx(i)} className={paletteIdx === i ? DEMO_PILL_ACTIVE : DEMO_PILL}>
            {p.name}
          </button>
        ))}
        <span>Scroll inside the frame; every frame is drawn from scroll position.</span>
      </DemoToolbar>
    </div>
  );
}
