"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Maximize2, Pause, Play, RotateCcw, X } from "lucide-react";
import { useApp, useBodyScrollLock } from "@/components/providers/AppProviders";

interface Preset {
  name: string;
  bg: string;
  colors: string[];
}

const PRESETS: Record<string, Preset[]> = {
  silk: [
    { name: "Champagne", bg: "#0D0E12", colors: ["#C9A45C", "#F0D9A6", "#7E5E2B", "#DFC07B"] },
    { name: "Copper Glow", bg: "#120D0B", colors: ["#C87845", "#F3C190", "#6E3B1F", "#E3A066"] },
    { name: "Pearl Smoke", bg: "#101114", colors: ["#BFC3CC", "#F1F2F4", "#5E6470", "#D8DBE1"] },
  ],
  chrome: [
    { name: "Mercury", bg: "#0B0D11", colors: ["#9FA8B8", "#E8ECF2", "#3B4250", "#CFD5DF"] },
    { name: "Warm Brass", bg: "#100E0B", colors: ["#B7985A", "#F2D89A", "#544529", "#D4B571"] },
    { name: "Steel Blue", bg: "#0A0F15", colors: ["#7A96B8", "#DCE8F6", "#2D3F58", "#A8C1DF"] },
  ],
  prism: [
    { name: "Amber Glass", bg: "#0F1116", colors: ["#D9B675", "#F6E5BD", "#8F6B33"] },
    { name: "Rose Quartz", bg: "#140E12", colors: ["#D99CA8", "#F9DFE5", "#8C4F5F"] },
    { name: "Sage Lens", bg: "#0E1311", colors: ["#9DC2A8", "#E2F2E7", "#4E735B"] },
  ],
  contours: [
    { name: "Ochre Ink", bg: "#EFEADF", colors: ["#5E5648", "#B28947", "#3D372E"] },
    { name: "Sage Paper", bg: "#EBEFE7", colors: ["#4A6253", "#8FA892", "#314437"] },
    { name: "Slate Ice", bg: "#E9EEF3", colors: ["#42566D", "#8CA3BC", "#2C3B4C"] },
  ],
  retro: [
    { name: "Terracotta", bg: "#22130E", colors: ["#E06B3C", "#F3B05C", "#7A331F"] },
    { name: "Golden Dusk", bg: "#1C140D", colors: ["#DDA23C", "#F6D788", "#7D5B21"] },
    { name: "Ember Wine", bg: "#190D13", colors: ["#D9546B", "#F3A0A8", "#6E2334"] },
  ],
  mist: [
    { name: "Warm Oat", bg: "#EFE9DF", colors: ["#E6C690", "#C9D4C4", "#F7E5C8"] },
    { name: "Clay Rose", bg: "#F3EAE6", colors: ["#E6B8A2", "#D7C6DE", "#F5D6C5"] },
    { name: "Linen Sage", bg: "#ECEDE5", colors: ["#C4D4B5", "#E6D6AC", "#DCE4D2"] },
  ],
};

export default function LiveBackgroundStage({
  backgroundStyle = "silk",
  className = "",
  poster: _poster,
}: {
  backgroundStyle?: string;
  poster?: string;
  className?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const inViewRef = useRef(true);
  const phaseRef = useRef(0);
  const pointerRef = useRef({ x: 0.5, y: 0.5 });
  const burstRef = useRef(0);

  const { reduceMotion } = useApp();
  const [paused, setPaused] = useState(reduceMotion);
  const [speed, setSpeed] = useState(1);
  const [presetIdx, setPresetIdx] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);

  void _poster;
  const presets = PRESETS[backgroundStyle] || PRESETS.silk;
  const preset = presets[presetIdx % presets.length];
  useBodyScrollLock(fullscreen);

  useEffect(() => {
    setPaused(reduceMotion);
  }, [reduceMotion]);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        inViewRef.current = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!fullscreen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setFullscreen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [fullscreen]);

  const drawFrame = useCallback((t: number, ctx: CanvasRenderingContext2D, w: number, h: number) => {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = preset.bg;
    ctx.fillRect(0, 0, w, h);
    const px = (pointerRef.current.x - 0.5) * 40;
    const py = (pointerRef.current.y - 0.5) * 30;

    if (backgroundStyle === "silk" || backgroundStyle === "chrome") {
      const ribbons = 9;
      for (let r = 0; r < ribbons; r++) {
        ctx.beginPath();
        const baseY = (h * (r + 1)) / (ribbons + 1);
        for (let x = -40; x <= w + 40; x += 16) {
          const nx = x / w;
          const y =
            baseY +
            Math.sin(nx * 5.2 + t * 0.9 + r * 0.7) * (h * 0.09) +
            Math.cos(nx * 9 + t * 0.55 - r * 0.4) * (h * 0.035) +
            (nx - 0.5) * (r - 4) * 22 +
            px * 0.5;
          if (x === -40) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        const g = ctx.createLinearGradient(0, baseY - h * 0.2, w, baseY + h * 0.2);
        g.addColorStop(0, preset.colors[2]);
        g.addColorStop(0.45, preset.colors[r % 2]);
        g.addColorStop(0.75, preset.colors[1]);
        g.addColorStop(1, preset.colors[2]);
        ctx.strokeStyle = g;
        ctx.lineWidth = backgroundStyle === "chrome" ? 26 - r * 1.6 : 34 - r * 1.5;
        ctx.lineCap = "round";
        ctx.globalAlpha = 0.72;
        ctx.shadowColor = preset.colors[0];
        ctx.shadowBlur = 26;
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      ctx.shadowBlur = 0;
      const fade = ctx.createRadialGradient(w / 2, h / 2, h * 0.2, w / 2, h / 2, w * 0.75);
      fade.addColorStop(0, "rgba(0,0,0,0)");
      fade.addColorStop(1, preset.bg);
      ctx.fillStyle = fade;
      ctx.fillRect(0, 0, w, h);
    } else if (backgroundStyle === "prism") {
      for (let i = 0; i < 7; i++) {
        const cx = w * (0.2 + (i % 4) * 0.2) + Math.sin(t * 0.4 + i) * w * 0.06 + px * (i + 1) * 0.3;
        const cy = h * (0.35 + Math.floor(i / 3) * 0.3) + Math.cos(t * 0.5 + i * 1.3) * h * 0.08 + py;
        const rad = Math.min(w, h) * (0.13 + (i % 3) * 0.035);
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(t * 0.18 * (i % 2 === 0 ? 1 : -1) + i);
        const g = ctx.createLinearGradient(-rad, -rad, rad, rad);
        g.addColorStop(0, preset.colors[1] + "44");
        g.addColorStop(0.5, preset.colors[0] + "18");
        g.addColorStop(1, preset.colors[2] + "55");
        ctx.fillStyle = g;
        ctx.strokeStyle = preset.colors[1] + "88";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(0, -rad);
        ctx.lineTo(rad * 0.86, -rad * 0.2);
        ctx.lineTo(rad * 0.6, rad * 0.85);
        ctx.lineTo(-rad * 0.7, rad * 0.7);
        ctx.lineTo(-rad * 0.85, -rad * 0.3);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
    } else if (backgroundStyle === "contours") {
      for (let i = 0; i < 26; i++) {
        ctx.beginPath();
        const isAccent = i % 5 === 0;
        ctx.strokeStyle = isAccent ? preset.colors[1] : preset.colors[0];
        ctx.globalAlpha = isAccent ? 0.75 : 0.32;
        ctx.lineWidth = isAccent ? 2 : 1.2;
        for (let x = -20; x <= w + 20; x += 12) {
          const nx = x / w;
          const y =
            (h / 24) * i +
            Math.sin(nx * 6 + t * 0.6 + i * 0.32) * (h * 0.055) +
            Math.cos(nx * 11 - t * 0.4 + i * 0.2) * (h * 0.025) +
            py * 0.4;
          if (x === -20) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    } else if (backgroundStyle === "retro") {
      const sunX = w * 0.58 + px * 0.5;
      const sunY = h * 0.42 + py * 0.4;
      const sunR = Math.min(w, h) * 0.28;
      ctx.save();
      ctx.beginPath();
      ctx.arc(sunX, sunY, sunR, 0, Math.PI * 2);
      ctx.clip();
      const sg = ctx.createLinearGradient(0, sunY - sunR, 0, sunY + sunR);
      sg.addColorStop(0, preset.colors[1]);
      sg.addColorStop(1, preset.colors[0]);
      ctx.fillStyle = sg;
      ctx.fillRect(sunX - sunR, sunY - sunR, sunR * 2, sunR * 2);
      ctx.fillStyle = preset.bg;
      for (let s = 0; s < 6; s++) {
        const yy = sunY + sunR * 0.08 + s * (sunR * 0.15) - ((t * 14) % (sunR * 0.15));
        ctx.fillRect(sunX - sunR, yy, sunR * 2, 4 + s * 1.6);
      }
      ctx.restore();

      const horizonY = h * 0.66;
      ctx.strokeStyle = preset.colors[0];
      ctx.globalAlpha = 0.5;
      ctx.lineWidth = 1.3;
      for (let i = -14; i <= 14; i++) {
        ctx.beginPath();
        ctx.moveTo(w / 2 + i * 34, horizonY);
        ctx.lineTo(w / 2 + i * (w * 0.22), h);
        ctx.stroke();
      }
      const offset = (t * 0.35) % 1;
      for (let i = 0; i < 12; i++) {
        const f = Math.pow((i + offset) / 12, 2.2);
        const yy = horizonY + f * (h - horizonY);
        ctx.beginPath();
        ctx.moveTo(0, yy);
        ctx.lineTo(w, yy);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    } else {
      // mist
      for (let i = 0; i < 4; i++) {
        const cx = w * (0.3 + i * 0.15) + Math.sin(t * 0.35 + i * 1.7) * w * 0.18 + px;
        const cy = h * (0.35 + (i % 2) * 0.3) + Math.cos(t * 0.3 + i * 2.1) * h * 0.16 + py;
        const r = Math.max(w, h) * 0.48;
        const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
        g.addColorStop(0, preset.colors[i % preset.colors.length]);
        g.addColorStop(1, preset.bg);
        ctx.globalAlpha = 0.65;
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
      }
      ctx.globalAlpha = 1;
    }
  }, [backgroundStyle, preset]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(parent.clientWidth * dpr);
      canvas.height = Math.floor(parent.clientHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawFrame(phaseRef.current, ctx, parent.clientWidth, parent.clientHeight);
    };
    resize();
    const ro = new ResizeObserver(resize);
    if (canvas.parentElement) ro.observe(canvas.parentElement);

    const loop = () => {
      if (!paused && !reduceMotion && inViewRef.current && canvas.parentElement) {
        const boost = burstRef.current > 0 ? 3 : 1;
        phaseRef.current += 0.014 * speed * boost;
        if (burstRef.current > 0) burstRef.current -= 1;
        drawFrame(phaseRef.current, ctx, canvas.parentElement.clientWidth, canvas.parentElement.clientHeight);
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [paused, speed, reduceMotion, drawFrame]);

  const controls = (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#131519] px-4 py-3 text-xs text-cream">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.05] px-3 py-1.5 font-medium hover:border-gold/40"
        >
          {paused ? <Play className="h-3.5 w-3.5 text-gold" /> : <Pause className="h-3.5 w-3.5 text-gold" />}
          {paused ? "Play" : "Pause"}
        </button>
        <button
          type="button"
          onClick={() => { setPaused(false); burstRef.current = 90; phaseRef.current = 0; }}
          className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.05] px-3 py-1.5 font-medium hover:border-gold/40"
        >
          <RotateCcw className="h-3.5 w-3.5 text-gold" /> Replay
        </button>
        <button
          type="button"
          onClick={() => { phaseRef.current = 0; burstRef.current = 0; setSpeed(1); setPresetIdx(0); }}
          className="rounded-full px-3 py-1.5 text-cream-muted transition hover:text-cream"
        >
          Reset
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-1.5" aria-label="Background color presets">
          {presets.map((pr, i) => (
            <button
              key={pr.name}
              type="button"
              title={pr.name}
              aria-label={`Use ${pr.name} palette`}
              aria-pressed={presetIdx === i}
              onClick={() => setPresetIdx(i)}
              className={`h-6 w-6 rounded-full border-2 transition ${presetIdx === i ? "border-gold scale-110" : "border-white/25"}`}
              style={{ background: `linear-gradient(135deg, ${pr.bg} 35%, ${pr.colors[0]} 100%)` }}
            />
          ))}
        </div>
        <label className="flex items-center gap-2 text-cream-muted">
          <span className="hidden sm:inline">Speed</span>
          <input
            type="range"
            min="0.2"
            max="2.5"
            step="0.1"
            value={speed}
            onChange={(e) => setSpeed(Number(e.target.value))}
            aria-label="Animation speed"
            className="h-1.5 w-20 accent-[#cbae6e]"
          />
        </label>
        <button
          type="button"
          onClick={() => setFullscreen(true)}
          className="inline-flex items-center gap-1.5 rounded-full bg-gold px-3 py-1.5 font-semibold text-black hover:bg-gold-soft"
        >
          <Maximize2 className="h-3.5 w-3.5" /> Fullscreen
        </button>
      </div>
    </div>
  );

  const stage = (
    <div
      ref={wrapRef}
      onPointerMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        pointerRef.current = { x: (e.clientX - rect.left) / rect.width, y: (e.clientY - rect.top) / rect.height };
      }}
      onPointerDown={() => { burstRef.current = 55; }}
      className={`relative w-full overflow-hidden bg-black ${className || "aspect-[16/10]"}`}
    >

      <canvas ref={canvasRef} className="block h-full w-full" aria-label="Live interactive background preview" />
      <div className="pointer-events-none absolute left-4 top-4 rounded-full bg-black/45 px-3 py-1 font-mono text-[10px] uppercase tracking-widest text-white/85 backdrop-blur">
        Live Canvas · {preset.name}
      </div>
    </div>
  );

  return (
    <div className="rw-dark-stage space-y-3">
      {stage}
      {controls}

      {fullscreen && (
        <div className="fixed inset-0 z-[95] flex flex-col bg-graphite p-3 sm:p-6" role="dialog" aria-modal="true" aria-label="Fullscreen background preview">
          <div className="mb-3 flex items-center justify-between">
            <p className="text-sm font-medium text-cream">Interactive Background <span className="ml-2 font-mono text-xs text-gold">{preset.name}</span></p>
            <button
              type="button"
              onClick={() => setFullscreen(false)}
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.05] px-4 py-2 text-xs font-semibold text-cream hover:border-gold/50"
            >
              Close Fullscreen <X className="h-4 w-4" />
            </button>
          </div>
          <div className="min-h-0 flex-1">
            <div
              onPointerMove={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                pointerRef.current = { x: (e.clientX - rect.left) / rect.width, y: (e.clientY - rect.top) / rect.height };
              }}
              className="relative h-full w-full overflow-hidden rounded-2xl border border-white/10 bg-black"
            >
              <FullscreenCanvas drawFrame={drawFrame} paused={paused} speed={speed} phaseRef={phaseRef} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Renders the exact same background drawing routine in fullscreen without unmounting the inline stage
function FullscreenCanvas({
  drawFrame,
  paused,
  speed,
  phaseRef,
}: {
  drawFrame: (t: number, ctx: CanvasRenderingContext2D, w: number, h: number) => void;
  paused: boolean;
  speed: number;
  phaseRef: React.MutableRefObject<number>;
}) {
  const ref = useRef<HTMLCanvasElement | null>(null);
  const { reduceMotion } = useApp();

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let raf = 0;
    let localT = phaseRef.current;

    const draw = () => {
      const parent = canvas.parentElement;
      if (parent) {
        const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        const cw = Math.floor(parent.clientWidth * dpr);
        const ch = Math.floor(parent.clientHeight * dpr);
        if (canvas.width !== cw || canvas.height !== ch) {
          canvas.width = cw;
          canvas.height = ch;
        }
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        drawFrame(localT, ctx, parent.clientWidth, parent.clientHeight);
      }
      if (!paused && !reduceMotion) localT += 0.014 * speed;
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [drawFrame, paused, speed, reduceMotion, phaseRef]);

  return <canvas ref={ref} className="block h-full w-full" aria-label="Fullscreen live background canvas" />;
}
