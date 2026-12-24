"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Play, Sparkles, Eye, Magnet } from "lucide-react";
import { DEMO_PILL, DEMO_PILL_ACTIVE, DemoToolbar, useInViewActive } from "../shared";

interface Particle { x: number; y: number; vx: number; vy: number; life: number; color: string }
interface Ripple { x: number; y: number; r: number; alpha: number }

export default function CustomCursorDemo() {
  const { ref: arenaRef, inView } = useInViewActive<HTMLDivElement>();
  const cursorRef = useRef<HTMLDivElement | null>(null);
  const ringInnerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const posRef = useRef({ x: 200, y: 200 });
  const targetRef = useRef({ x: 200, y: 200 });
  const particlesRef = useRef<Particle[]>([]);
  const ripplesRef = useRef<Ripple[]>([]);
  const lastTrailRef = useRef(0);

  const [label, setLabel] = useState("");
  const [inside, setInside] = useState(false);
  const [trail, setTrail] = useState(true);
  const [clicks, setClicks] = useState(0);
  const [magnetOffset, setMagnetOffset] = useState({ x: 0, y: 0 });
  const trailRef = useRef(trail);
  trailRef.current = trail;

  const spawnBurst = useCallback((x: number, y: number, count = 26) => {
    for (let i = 0; i < count; i++) {
      const a = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const sp = 1.5 + Math.random() * 4;
      particlesRef.current.push({
        x, y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        life: 1,
        color: i % 3 === 0 ? "#f3f0e8" : "#cbae6e",
      });
    }
    ripplesRef.current.push({ x, y, r: 8, alpha: 0.9 });
  }, []);

  useEffect(() => {
    let raf = 0;
    const loop = () => {
      const arena = arenaRef.current;
      const cursor = cursorRef.current;
      const canvas = canvasRef.current;
      if (arena && cursor && inView) {
        posRef.current.x += (targetRef.current.x - posRef.current.x) * 0.22;
        posRef.current.y += (targetRef.current.y - posRef.current.y) * 0.22;
        cursor.style.transform = `translate3d(${posRef.current.x}px, ${posRef.current.y}px, 0)`;
      }
      if (canvas && inView) {
        const ctx = canvas.getContext("2d");
        if (ctx) {
          const dpr = Math.min(window.devicePixelRatio || 1, 2);
          const w = canvas.width / dpr, h = canvas.height / dpr;
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          ctx.clearRect(0, 0, w, h);

          particlesRef.current = particlesRef.current.filter((p) => p.life > 0.02);
          for (const p of particlesRef.current) {
            p.x += p.vx; p.y += p.vy; p.vx *= 0.97; p.vy *= 0.97; p.life *= 0.95;
            ctx.globalAlpha = Math.max(0, p.life);
            ctx.fillStyle = p.color;
            ctx.beginPath(); ctx.arc(p.x, p.y, 2.6 * p.life + 0.6, 0, Math.PI * 2); ctx.fill();
          }
          ripplesRef.current = ripplesRef.current.filter((r) => r.alpha > 0.02);
          for (const r of ripplesRef.current) {
            r.r += 3.5; r.alpha *= 0.92;
            ctx.globalAlpha = r.alpha;
            ctx.strokeStyle = "#cbae6e";
            ctx.lineWidth = 2;
            ctx.beginPath(); ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2); ctx.stroke();
          }
          ctx.globalAlpha = 1;
        }
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [arenaRef, inView]);

  useEffect(() => {
    const el = arenaRef.current;
    const canvas = canvasRef.current;
    if (!el || !canvas) return;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = el.clientWidth * dpr;
      canvas.height = el.clientHeight * dpr;
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    return () => ro.disconnect();
  }, [arenaRef]);

  const enterTarget = (l: string) => (e: React.PointerEvent) => {
    e.stopPropagation();
    setLabel(l);
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-white/12 bg-[#101216]">
      <div
        ref={arenaRef}
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          const x = e.clientX - r.left, y = e.clientY - r.top;
          targetRef.current = { x, y };
          const now = performance.now();
          if (trailRef.current && now - lastTrailRef.current > 38) {
            lastTrailRef.current = now;
            particlesRef.current.push({ x, y, vx: (Math.random() - 0.5) * 0.8, vy: (Math.random() - 0.5) * 0.8, life: 0.65, color: "#cbae6e" });
          }
        }}
        onPointerEnter={() => setInside(true)}
        onPointerLeave={() => { setInside(false); setLabel(""); setMagnetOffset({ x: 0, y: 0 }); }}
        onPointerDown={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          spawnBurst(e.clientX - r.left, e.clientY - r.top, 24);
          setClicks((c) => c + 1);
        }}
        className="relative h-[400px] w-full overflow-hidden bg-[radial-gradient(circle_at_50%_50%,#1C1F27,#0D0F13)] sm:h-[450px] sm:cursor-none"
        aria-label="Custom cursor playground"
      >
        <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 h-full w-full" />

        <div className="pointer-events-none absolute left-5 top-5 font-mono text-[11px] uppercase tracking-widest text-cream-muted">
          Custom cursor active inside this arena
        </div>
        <div className="pointer-events-none absolute right-5 top-5 rounded-full border border-white/15 bg-black/40 px-3 py-1 font-mono text-xs text-gold">
          Bursts: {clicks}
        </div>

        {/* Targets */}
        <div className="relative z-20 flex h-full flex-col items-center justify-center gap-6 px-6 sm:flex-row sm:gap-10">
          <button
            type="button"
            onPointerEnter={enterTarget("VIEW")}
            onPointerLeave={() => setLabel("")}
            onClick={(e) => { e.stopPropagation(); const r = e.currentTarget.getBoundingClientRect(); const ar = arenaRef.current!.getBoundingClientRect(); spawnBurst(r.left - ar.left + r.width / 2, r.top - ar.top + r.height / 2, 30); setClicks((c) => c + 1); }}
            className="flex h-32 w-32 flex-col items-center justify-center rounded-full border border-gold/45 bg-gold/10 text-gold backdrop-blur transition hover:bg-gold/20 sm:cursor-none"
          >
            <Eye className="h-6 w-6" />
            <span className="mt-1.5 text-xs font-bold">Look</span>
          </button>

          <button
            type="button"
            onPointerEnter={enterTarget("PLAY")}
            onPointerLeave={() => setLabel("")}
            onPointerMove={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              setMagnetOffset({ x: (e.clientX - (r.left + r.width / 2)) * 0.25, y: (e.clientY - (r.top + r.height / 2)) * 0.25 });
            }}
            style={{ transform: `translate(${magnetOffset.x}px, ${magnetOffset.y}px)` }}
            onClick={(e) => e.stopPropagation()}
            className="flex h-24 items-center gap-3 rounded-full bg-gold px-8 font-display text-xl font-bold text-black shadow-xl transition-transform duration-200 sm:cursor-none"
          >
            <Play className="h-5 w-5 fill-black" /> Magnetic
          </button>

          <button
            type="button"
            onPointerEnter={enterTarget("SPARK")}
            onPointerLeave={() => setLabel("")}
            onClick={(e) => e.stopPropagation()}
            className="flex h-32 w-32 flex-col items-center justify-center rounded-2xl border border-white/15 bg-white/[0.05] text-cream backdrop-blur transition hover:border-white/40 sm:cursor-none"
          >
            <Sparkles className="h-6 w-6 text-gold" />
            <span className="mt-1.5 text-xs font-semibold">Studio</span>
          </button>
        </div>

        <div className="pointer-events-none absolute bottom-5 left-5 flex items-center gap-2 text-xs text-cream-muted">
          <Magnet className="h-3.5 w-3.5 text-gold" /> Try hovering the gold pill — it pulls toward you.
        </div>

        {/* Custom cursor */}
        <div
          ref={cursorRef}
          className={`pointer-events-none absolute left-0 top-0 z-40 hidden sm:block ${inside ? "opacity-100" : "opacity-0"} transition-opacity duration-150`}
        >
          <div
            ref={ringInnerRef}
            className="flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-gold font-mono font-bold text-black transition-all duration-200"
            style={{
              width: label ? 74 : 34,
              height: label ? 74 : 34,
              background: label ? "rgba(203,174,110,0.92)" : "rgba(203,174,110,0.08)",
              fontSize: 10,
            }}
          >
            {label && <span>{label}</span>}
          </div>
        </div>
      </div>

      <DemoToolbar
        onReplay={() => spawnBurst(targetRef.current.x, targetRef.current.y, 60)}
        onReset={() => { particlesRef.current = []; ripplesRef.current = []; setClicks(0); setLabel(""); setTrail(true); setMagnetOffset({ x: 0, y: 0 }); }}
      >
        <button type="button" onClick={() => setTrail((t) => !t)} className={trail ? DEMO_PILL_ACTIVE : DEMO_PILL} aria-pressed={trail}>
          Cursor Trail {trail ? "On" : "Off"}
        </button>
        <span>Touch devices: tap anywhere to trigger bursts.</span>
      </DemoToolbar>
    </div>
  );
}
