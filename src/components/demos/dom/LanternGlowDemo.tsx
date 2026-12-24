"use client";

import { useEffect, useRef, useState } from "react";
import { useApp } from "@/components/providers/AppProviders";
import { DEMO_PILL, DEMO_PILL_ACTIVE, DemoToolbar, useInViewActive } from "../shared";

interface Lantern {
  x: number;
  len: number;
  angle: number;
  vel: number;
  lit: boolean;
  glow: number;
  bx: number;
  by: number;
}

const GLOWS = [
  { name: "Amber", rgb: "255,176,82" },
  { name: "Rose", rgb: "255,120,140" },
  { name: "Jade", rgb: "110,230,180" },
];

const LAYOUT = [
  { x: 0.1, len: 0.34 },
  { x: 0.23, len: 0.5 },
  { x: 0.37, len: 0.3 },
  { x: 0.5, len: 0.56 },
  { x: 0.63, len: 0.36 },
  { x: 0.77, len: 0.48 },
  { x: 0.9, len: 0.32 },
];

const DEFAULT_LIT = 3;

function makeLanterns(): Lantern[] {
  return LAYOUT.map((l, i) => ({ ...l, angle: 0, vel: 0, lit: i === DEFAULT_LIT, glow: 0, bx: 0, by: 0 }));
}

export default function LanternGlowDemo() {
  const [glowIdx, setGlowIdx] = useState(0);
  const [litCount, setLitCount] = useState(1);
  const { ref: wrapRef, inView } = useInViewActive<HTMLDivElement>();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const lanterns = useRef<Lantern[]>(makeLanterns());
  const pointer = useRef({ x: -999, y: -999, lastX: 0 });
  const wind = useRef(0);
  const glowRef = useRef(glowIdx);
  glowRef.current = glowIdx;
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const { reduceMotion } = useApp();

  const clearTimers = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };
  useEffect(() => () => clearTimers(), []);

  const syncCount = () => setLitCount(lanterns.current.filter((l) => l.lit).length);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let raf = 0;
    let w = 0;
    let h = 0;
    let t = 0;
    const motes = Array.from({ length: 36 }, () => ({ x: Math.random(), y: Math.random(), v: 0.0006 + Math.random() * 0.0012, s: 0.8 + Math.random() * 1.6 }));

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
        const rgb = GLOWS[glowRef.current].rgb;
        if (!reduceMotion) t += 0.016;
        wind.current *= 0.92;

        const bg = ctx.createLinearGradient(0, 0, 0, h);
        bg.addColorStop(0, "#0b0f1c");
        bg.addColorStop(1, "#05060b");
        ctx.globalCompositeOperation = "source-over";
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);

        ctx.strokeStyle = "rgba(255,255,255,0.28)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(0, 14);
        ctx.quadraticCurveTo(w / 2, 34, w, 14);
        ctx.stroke();

        lanterns.current.forEach((l, i) => {
          const ax = l.x * w;
          const ay = 14 + 40 * l.x * (1 - l.x);
          const len = l.len * h;
          if (!reduceMotion) {
            const acc = -0.012 * l.angle - 0.04 * l.vel + wind.current * 0.0016 * (0.6 + (i % 3) * 0.3) + Math.sin(t * 0.9 + i) * 0.0006;
            l.vel += acc;
            l.angle += l.vel;
          }
          l.bx = ax + Math.sin(l.angle) * len;
          l.by = ay + Math.cos(l.angle) * len;
          const cy = l.by + 26;
          const prox = Math.max(0, 1 - Math.hypot(l.bx - pointer.current.x, cy - pointer.current.y) / 170);
          const target = l.lit ? 1 : prox * 0.85;
          l.glow += (target - l.glow) * (reduceMotion ? 1 : 0.08);

          ctx.strokeStyle = "rgba(255,255,255,0.3)";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(ax, ay);
          ctx.lineTo(l.bx, l.by);
          ctx.stroke();

          if (l.glow > 0.02) {
            ctx.globalCompositeOperation = "lighter";
            const halo = ctx.createRadialGradient(l.bx, cy, 4, l.bx, cy, 150);
            halo.addColorStop(0, `rgba(${rgb},${(0.5 * l.glow).toFixed(3)})`);
            halo.addColorStop(1, `rgba(${rgb},0)`);
            ctx.fillStyle = halo;
            ctx.fillRect(l.bx - 150, cy - 150, 300, 300);
            ctx.globalCompositeOperation = "source-over";
          }

          ctx.save();
          ctx.translate(l.bx, l.by);
          ctx.rotate(-l.angle);
          ctx.fillStyle = "#2a2f3f";
          ctx.fillRect(-9, 0, 18, 6);
          ctx.beginPath();
          ctx.ellipse(0, 26, 17, 21, 0, 0, Math.PI * 2);
          ctx.fillStyle = "#1c2130";
          ctx.fill();
          ctx.fillStyle = `rgba(${rgb},${(0.15 + 0.85 * l.glow).toFixed(3)})`;
          ctx.fill();
          ctx.strokeStyle = "rgba(0,0,0,0.28)";
          ctx.lineWidth = 1;
          for (const rx of [6, 12]) {
            ctx.beginPath();
            ctx.ellipse(0, 26, rx, 21, 0, 0, Math.PI * 2);
            ctx.stroke();
          }
          ctx.fillStyle = "#2a2f3f";
          ctx.fillRect(-7, 46, 14, 5);
          ctx.strokeStyle = `rgba(${rgb},0.8)`;
          ctx.beginPath();
          ctx.moveTo(0, 51);
          ctx.lineTo(0, 64);
          ctx.stroke();
          ctx.restore();
        });

        ctx.fillStyle = `rgba(${rgb},0.4)`;
        for (const m of motes) {
          if (!reduceMotion) {
            m.y -= m.v;
            if (m.y < 0) m.y = 1;
          }
          ctx.fillRect(m.x * w + Math.sin(t + m.y * 20) * 6, m.y * h, m.s, m.s);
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

  const setAll = (lit: boolean) => {
    clearTimers();
    lanterns.current.forEach((l) => {
      l.lit = lit;
    });
    syncCount();
  };

  const replay = () => {
    setAll(false);
    lanterns.current.forEach((l, i) => {
      timers.current.push(
        setTimeout(() => {
          l.lit = true;
          l.vel += 0.01;
          syncCount();
        }, (reduceMotion ? 30 : 190) * (i + 1))
      );
    });
  };

  return (
    <div ref={wrapRef} className="overflow-hidden rounded-2xl border border-white/12 bg-[#101216]">
      <div
        data-demo-stage
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          const x = e.clientX - r.left;
          wind.current = Math.max(-40, Math.min(40, wind.current + (x - pointer.current.lastX) * 0.06));
          pointer.current = { x, y: e.clientY - r.top, lastX: x };
        }}
        onPointerLeave={() => {
          pointer.current.x = -999;
          pointer.current.y = -999;
        }}
        onPointerDown={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          const x = e.clientX - r.left;
          const y = e.clientY - r.top;
          const hit = lanterns.current.find((l) => Math.hypot(l.bx - x, l.by + 26 - y) < 46);
          if (hit) {
            hit.lit = !hit.lit;
            syncCount();
          } else {
            wind.current = x < r.width / 2 ? 34 : -34;
          }
        }}
        className="relative h-[400px] cursor-pointer overflow-hidden bg-[#05060b] sm:h-[470px]"
      >
        <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 h-full w-full" aria-label="Hanging lanterns that sway and glow near the pointer" />
        <p className="pointer-events-none absolute left-5 top-8 font-mono text-[10px] uppercase tracking-[0.22em] text-white/60">Glow study · {GLOWS[glowIdx].name}</p>
        <div className="pointer-events-none absolute bottom-5 left-5 max-w-xs text-white">
          <p className="font-serif-display text-4xl italic leading-none sm:text-5xl">After hours.</p>
          <p className="mt-2 text-xs text-white/65">Lanterns warm up as you come close. Click one to keep it lit; click empty space for a gust.</p>
        </div>
        <p className="pointer-events-none absolute bottom-5 right-5 font-mono text-[10px] uppercase tracking-widest text-white/60">
          {litCount} / {LAYOUT.length} lit
        </p>
      </div>

      <DemoToolbar
        onReplay={replay}
        onReset={() => {
          clearTimers();
          lanterns.current = makeLanterns();
          wind.current = 0;
          setGlowIdx(0);
          setLitCount(1);
        }}
      >
        {GLOWS.map((g, i) => (
          <button key={g.name} type="button" onClick={() => setGlowIdx(i)} className={glowIdx === i ? DEMO_PILL_ACTIVE : DEMO_PILL}>
            {g.name}
          </button>
        ))}
        <button type="button" onClick={() => setAll(true)} className={DEMO_PILL}>
          Light all
        </button>
        <button type="button" onClick={() => setAll(false)} className={DEMO_PILL}>
          Dim all
        </button>
      </DemoToolbar>
    </div>
  );
}
