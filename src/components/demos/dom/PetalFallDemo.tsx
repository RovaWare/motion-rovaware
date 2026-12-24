"use client";

import { useEffect, useRef, useState } from "react";
import { useApp } from "@/components/providers/AppProviders";
import { DEMO_PILL, DEMO_PILL_ACTIVE, DemoToolbar, useInViewActive } from "../shared";

interface Petal {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vr: number;
  size: number;
  phase: number;
  c: number;
}

const PALETTES = [
  { name: "Rose", bg: "linear-gradient(160deg,#6f1b30,#b83a56)", ink: "#ffe3ea", colors: ["#ffd1dc", "#ff9fb5", "#f76d8e", "#fff0f3"] },
  { name: "Blossom", bg: "linear-gradient(160deg,#fdf3f1,#f6cfd6)", ink: "#7a2f45", colors: ["#ffffff", "#ffc2d1", "#ff8fab", "#fb6f92"] },
  { name: "Autumn", bg: "linear-gradient(160deg,#2b1a10,#6a3a1c)", ink: "#ffe6c7", colors: ["#e9a23b", "#d9652b", "#b33f1e", "#f6d58a"] },
];

function makePetal(w: number, h: number, mode: "scatter" | "top" | "above"): Petal {
  const y = mode === "scatter" ? Math.random() * h : mode === "top" ? -20 - Math.random() * 60 : -Math.random() * h;
  return {
    x: Math.random() * w,
    y,
    vx: 0,
    vy: 0.6 + Math.random() * 1.3,
    rot: Math.random() * Math.PI * 2,
    vr: (Math.random() - 0.5) * 0.06,
    size: 6 + Math.random() * 9,
    phase: Math.random() * Math.PI * 2,
    c: Math.floor(Math.random() * 4),
  };
}

export default function PetalFallDemo() {
  const [paletteIdx, setPaletteIdx] = useState(0);
  const [wind, setWind] = useState(0.35);
  const [density, setDensity] = useState(130);
  const { ref: wrapRef, inView } = useInViewActive<HTMLDivElement>();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const petals = useRef<Petal[]>([]);
  const dims = useRef({ w: 0, h: 0 });
  const pointer = useRef({ x: -999, y: -999 });
  const cfg = useRef({ wind, density, paletteIdx });
  cfg.current = { wind, density, paletteIdx };
  const { reduceMotion } = useApp();
  const pal = PALETTES[paletteIdx];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let raf = 0;

    const resize = () => {
      const p = canvas.parentElement;
      if (!p) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      dims.current = { w: p.clientWidth, h: p.clientHeight };
      canvas.width = Math.floor(p.clientWidth * dpr);
      canvas.height = Math.floor(p.clientHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize);
    if (canvas.parentElement) ro.observe(canvas.parentElement);

    if (petals.current.length === 0) {
      petals.current = Array.from({ length: cfg.current.density }, () => makePetal(dims.current.w, dims.current.h, "scatter"));
    }

    const loop = () => {
      if (inView) {
        const { w, h } = dims.current;
        const { wind: wd, density: dn, paletteIdx: pi } = cfg.current;
        const colors = PALETTES[pi].colors;
        const list = petals.current;
        while (list.length < dn) list.push(makePetal(w, h, "top"));

        ctx.clearRect(0, 0, w, h);
        for (let i = list.length - 1; i >= 0; i--) {
          const p = list[i];
          if (!reduceMotion) {
            p.phase += 0.02;
            p.vx += (wd * 1.6 + Math.sin(p.phase) * 0.45 - p.vx) * 0.03;
            const dx = p.x - pointer.current.x;
            const dy = p.y - pointer.current.y;
            const dist = Math.hypot(dx, dy);
            if (dist < 110 && dist > 0.1) {
              const force = (1 - dist / 110) * 1.4;
              p.x += (dx / dist) * force * 3;
              p.y += (dy / dist) * force * 3;
            }
            p.x += p.vx;
            p.y += p.vy;
            p.rot += p.vr;
            if (p.x < -40) p.x = w + 40;
            if (p.x > w + 40) p.x = -40;
            if (p.y > h + 30) {
              if (list.length > dn) {
                list.splice(i, 1);
                continue;
              }
              Object.assign(p, makePetal(w, h, "top"));
            }
          }
          const s = p.size;
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.scale(1, 0.55 + 0.45 * Math.abs(Math.sin(p.phase * 1.7)));
          ctx.globalAlpha = 0.9;
          ctx.fillStyle = colors[p.c];
          ctx.beginPath();
          ctx.moveTo(0, -s);
          ctx.bezierCurveTo(s * 0.95, -s * 0.6, s * 0.7, s * 0.75, 0, s);
          ctx.bezierCurveTo(-s * 0.7, s * 0.75, -s * 0.95, -s * 0.6, 0, -s);
          ctx.fill();
          ctx.restore();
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
        onPointerDown={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          const { w, h } = dims.current;
          for (let i = 0; i < 26; i++) {
            const p = makePetal(w, h, "top");
            p.x = e.clientX - r.left + (Math.random() - 0.5) * 30;
            p.y = e.clientY - r.top + (Math.random() - 0.5) * 30;
            p.vx = (Math.random() - 0.5) * 7;
            p.vy = -2 + Math.random() * 3;
            petals.current.push(p);
          }
        }}
        className="relative h-[400px] cursor-crosshair overflow-hidden sm:h-[470px]"
        style={{ background: pal.bg, color: pal.ink }}
      >
        <p className="pointer-events-none absolute inset-x-0 top-[22%] text-center font-serif-display text-[clamp(4.5rem,20vw,13rem)] italic leading-none opacity-25">Bloom</p>
        <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 z-10 h-full w-full" aria-label="Falling petals particle animation" />
        <div className="pointer-events-none absolute bottom-5 left-5 z-20 max-w-xs">
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] opacity-80">Particle study · {pal.name}</p>
          <p className="mt-1 font-display text-2xl font-bold tracking-tight sm:text-3xl">Made to be kept in motion.</p>
          <p className="mt-1 text-xs opacity-75">Move through the petals to scatter them. Click to release a burst.</p>
        </div>
      </div>

      <DemoToolbar
        onReplay={() => {
          const { w, h } = dims.current;
          petals.current = Array.from({ length: density }, () => makePetal(w, h, reduceMotion ? "scatter" : "above"));
        }}
        onReset={() => {
          setPaletteIdx(0);
          setWind(0.35);
          setDensity(130);
          petals.current = Array.from({ length: 130 }, () => makePetal(dims.current.w, dims.current.h, "scatter"));
        }}
      >
        {PALETTES.map((p, i) => (
          <button key={p.name} type="button" onClick={() => setPaletteIdx(i)} className={paletteIdx === i ? DEMO_PILL_ACTIVE : DEMO_PILL}>
            {p.name}
          </button>
        ))}
        <label className="flex items-center gap-2">
          Wind
          <input type="range" min="-1" max="1" step="0.05" value={wind} onChange={(e) => setWind(Number(e.target.value))} className="w-16 accent-[#cbae6e]" aria-label="Wind direction and strength" />
        </label>
        <label className="flex items-center gap-2">
          Density
          <input type="range" min="40" max="260" step="10" value={density} onChange={(e) => setDensity(Number(e.target.value))} className="w-16 accent-[#cbae6e]" aria-label="Petal density" />
        </label>
      </DemoToolbar>
    </div>
  );
}
