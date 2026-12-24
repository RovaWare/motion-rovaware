"use client";

import { useEffect, useRef, useState } from "react";
import { useApp } from "@/components/providers/AppProviders";
import { DEMO_PILL, DEMO_PILL_ACTIVE, DemoToolbar, useInViewActive } from "../shared";

interface Dot {
  a: number;
  off: number;
  s: number;
  sp: number;
  bucket: number;
}

const BUCKETS = 8;

const PALETTES = [
  { name: "Peach", bg: "radial-gradient(circle at 50% 45%, #fff6ee, #ffdcca 70%, #ffc9ba)", ink: "#5a2415", from: [255, 150, 60], to: [240, 90, 140] },
  { name: "Lilac", bg: "radial-gradient(circle at 50% 45%, #f7f3ff, #ddd2ff 70%, #cdbfff)", ink: "#2c1b5e", from: [120, 110, 255], to: [230, 110, 220] },
  { name: "Mint", bg: "radial-gradient(circle at 50% 45%, #f1fff9, #cbf3e1 70%, #b6e9d2)", ink: "#0d4030", from: [30, 180, 140], to: [235, 190, 60] },
];

function makeDots(count: number): Dot[] {
  const dots: Dot[] = Array.from({ length: count }, () => {
    const a = Math.random() * Math.PI * 2;
    const off = (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;
    return {
      a,
      off,
      s: 1 + Math.random() * 2.2,
      sp: 0.05 + Math.random() * 0.12,
      bucket: Math.min(BUCKETS - 1, Math.floor(((Math.sin(a) + 1) / 2) * BUCKETS)),
    };
  });
  return dots.sort((p, q) => p.bucket - q.bucket);
}

export default function SoftHaloDemo() {
  const [paletteIdx, setPaletteIdx] = useState(0);
  const [level, setLevel] = useState(0.35);
  const [pulse, setPulse] = useState(true);
  const { ref: wrapRef, inView } = useInViewActive<HTMLDivElement>();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const dots = useRef<Dot[]>([]);
  const pointer = useRef({ x: -999, y: -999 });
  const kick = useRef(0);
  const time = useRef(0);
  const cfg = useRef({ paletteIdx, level, pulse });
  cfg.current = { paletteIdx, level, pulse };
  const { reduceMotion } = useApp();
  const pal = PALETTES[paletteIdx];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let raf = 0;
    let w = 0;
    let h = 0;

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

    if (dots.current.length === 0) dots.current = makeDots(window.innerWidth < 768 ? 1500 : 2600);

    const loop = () => {
      if (inView) {
        const { paletteIdx: pi, level: baseLevel, pulse: beating } = cfg.current;
        const p = PALETTES[pi];
        if (!reduceMotion) time.current += 0.016;
        const t = time.current;
        const beat = beating && !reduceMotion ? Math.exp(-((t % 0.9) / 0.9) * 5) * 0.6 : 0;
        const lvl = baseLevel + beat;
        kick.current *= 0.93;

        const cx = w / 2;
        const cy = h / 2;
        const r0 = Math.min(w, h) * 0.27;
        const px = pointer.current.x;
        const py = pointer.current.y;

        ctx.clearRect(0, 0, w, h);
        let lastBucket = -1;
        for (const d of dots.current) {
          if (d.bucket !== lastBucket) {
            lastBucket = d.bucket;
            const m = d.bucket / (BUCKETS - 1);
            const r = Math.round(p.from[0] + (p.to[0] - p.from[0]) * m);
            const g = Math.round(p.from[1] + (p.to[1] - p.from[1]) * m);
            const b = Math.round(p.from[2] + (p.to[2] - p.from[2]) * m);
            ctx.fillStyle = `rgba(${r},${g},${b},0.5)`;
          }
          const ang = d.a + t * d.sp;
          const wobble = Math.sin(ang * 3 + t * 1.6) * 0.08 * (0.4 + lvl);
          const radius = r0 * (1 + wobble + kick.current * 0.5) + d.off * r0 * (0.2 + lvl * 0.3);
          let x = cx + Math.cos(ang) * radius;
          let y = cy + Math.sin(ang) * radius * 0.86;
          const dx = x - px;
          const dy = y - py;
          const dist = Math.hypot(dx, dy);
          if (dist < 90 && dist > 0.1) {
            const force = (1 - dist / 90) * 34;
            x += (dx / dist) * force;
            y += (dy / dist) * force;
          }
          ctx.fillRect(x, y, d.s, d.s);
        }
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [inView, reduceMotion]);

  return (
    <div ref={wrapRef} className="overflow-hidden rounded-2xl border border-white/12 bg-[#101216]">
      <div
        data-demo-stage
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          pointer.current = { x: e.clientX - r.left, y: e.clientY - r.top };
        }}
        onPointerLeave={() => {
          pointer.current = { x: -999, y: -999 };
        }}
        onPointerDown={() => {
          kick.current = 1;
        }}
        className="relative h-[400px] cursor-pointer overflow-hidden sm:h-[470px]"
        style={{ background: pal.bg, color: pal.ink }}
      >
        <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 h-full w-full" aria-label="Soft particle halo that reacts to pointer and pulse level" />
        <p className="pointer-events-none absolute left-5 top-5 font-mono text-[10px] uppercase tracking-[0.22em] opacity-70">Soft particle halo · {pal.name}</p>
        <div className="pointer-events-none absolute bottom-5 left-5 max-w-xs">
          <p className="font-display text-3xl font-extrabold leading-[0.95] tracking-[-0.04em] sm:text-4xl">
            Texture you
            <br />
            can feel.
          </p>
          <p className="mt-2 text-xs opacity-75">Thousands of points form one soft ring. Move to push it, click to pulse it.</p>
        </div>
        <p className="pointer-events-none absolute bottom-5 right-5 font-mono text-[10px] uppercase tracking-widest opacity-60">Level {Math.round(level * 100)}%</p>
      </div>

      <DemoToolbar
        onReplay={() => {
          time.current = 0;
          kick.current = 1.4;
        }}
        onReset={() => {
          setPaletteIdx(0);
          setLevel(0.35);
          setPulse(true);
          time.current = 0;
          kick.current = 0;
        }}
      >
        {PALETTES.map((p, i) => (
          <button key={p.name} type="button" onClick={() => setPaletteIdx(i)} className={paletteIdx === i ? DEMO_PILL_ACTIVE : DEMO_PILL}>
            {p.name}
          </button>
        ))}
        <label className="flex items-center gap-2">
          Level
          <input type="range" min="0" max="1" step="0.05" value={level} onChange={(e) => setLevel(Number(e.target.value))} className="w-16 accent-[#cbae6e]" aria-label="Halo energy level" />
        </label>
        <button type="button" onClick={() => setPulse((v) => !v)} aria-pressed={pulse} className={pulse ? DEMO_PILL_ACTIVE : DEMO_PILL}>
          Beat {pulse ? "On" : "Off"}
        </button>
      </DemoToolbar>
    </div>
  );
}
