"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useApp } from "@/components/providers/AppProviders";
import { DEMO_PILL, DEMO_PILL_ACTIVE, DemoToolbar, useInViewActive } from "../shared";

const IMAGES = [
  { name: "Gold Silk", src: "/images/media/abstract-gold-silk.webp" },
  { name: "Coastline", src: "/images/media/travel-2.webp" },
  { name: "Concrete", src: "/images/media/portfolio-concrete.webp" },
];

const MODES = [
  { name: "Dark fill", bg: "#0d0e11", ink: "#f3f0e8" },
  { name: "Paper fill", bg: "#f1ece2", ink: "#1d1b17" },
  { name: "Outline", bg: "#0d0e11", ink: "#f3f0e8" },
];

const VB_W = 1000;
const VB_H = 420;

export default function MaskedTypeDemo() {
  const [word, setWord] = useState("MOTION");
  const [imgIdx, setImgIdx] = useState(0);
  const [modeIdx, setModeIdx] = useState(0);
  const [zoom, setZoom] = useState(1.5);
  const [replayKey, setReplayKey] = useState(0);
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const clipId = `mt-clip-${uid}`;
  const maskId = `mt-mask-${uid}`;
  const { ref: wrapRef, inView } = useInViewActive<HTMLDivElement>();
  const imgRef = useRef<SVGImageElement | null>(null);
  const ghostRef = useRef<SVGImageElement | null>(null);
  const revealRef = useRef<SVGRectElement | null>(null);
  const pointer = useRef({ x: 0, y: 0, hover: false });
  const zoomRef = useRef(zoom);
  zoomRef.current = zoom;
  const { reduceMotion } = useApp();

  const text = (word || "MOTION").slice(0, 9);
  const fontSize = Math.min(280, 1340 / Math.max(text.length, 3));
  const baseline = VB_H / 2 + fontSize * 0.36;
  const mode = MODES[modeIdx];
  const outline = modeIdx === 2;

  // The image drifts on its own and follows the pointer; attributes are written directly for smoothness.
  useEffect(() => {
    let raf = 0;
    let t = 0;
    const cur = { x: 0, y: 0 };
    const loop = () => {
      if (inView) {
        if (!reduceMotion) t += 0.008;
        const tx = pointer.current.hover ? pointer.current.x : reduceMotion ? 0 : Math.sin(t) * 0.7;
        const ty = pointer.current.hover ? pointer.current.y : reduceMotion ? 0 : Math.cos(t * 0.8) * 0.5;
        cur.x += (tx - cur.x) * 0.08;
        cur.y += (ty - cur.y) * 0.08;
        const w = VB_W * zoomRef.current;
        const h = VB_H * zoomRef.current * 1.3;
        const x = (VB_W - w) / 2 - (cur.x * (w - VB_W)) / 2;
        const y = (VB_H - h) / 2 - (cur.y * (h - VB_H)) / 2;
        for (const el of [imgRef.current, ghostRef.current]) {
          if (!el) continue;
          el.setAttribute("x", x.toFixed(1));
          el.setAttribute("y", y.toFixed(1));
          el.setAttribute("width", w.toFixed(1));
          el.setAttribute("height", h.toFixed(1));
        }
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [inView, reduceMotion]);

  // Left-to-right reveal wipe, restarted by Replay.
  useEffect(() => {
    const rect = revealRef.current;
    if (!rect) return;
    if (reduceMotion) {
      rect.setAttribute("width", String(VB_W));
      return;
    }
    let raf = 0;
    const start = performance.now();
    const step = (now: number) => {
      const t = Math.max(0, Math.min(1, (now - start) / 1400)); // rAF timestamps can precede performance.now()
      const eased = 1 - Math.pow(1 - t, 4);
      rect.setAttribute("width", String(VB_W * eased));
      if (t < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [replayKey, reduceMotion]);

  const textProps = {
    x: VB_W / 2,
    y: baseline,
    textAnchor: "middle" as const,
    fontSize,
    fontWeight: 800,
    style: { fontFamily: "var(--font-manrope), sans-serif", letterSpacing: `${-fontSize * 0.045}px` },
  };

  return (
    <div ref={wrapRef} className="overflow-hidden rounded-2xl border border-white/12 bg-[#101216]">
      <div
        data-demo-stage
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          pointer.current = { x: ((e.clientX - r.left) / r.width - 0.5) * 2, y: ((e.clientY - r.top) / r.height - 0.5) * 2, hover: true };
        }}
        onPointerLeave={() => {
          pointer.current.hover = false;
        }}
        className="relative flex h-[400px] flex-col justify-between overflow-hidden p-5 sm:h-[470px] sm:p-8"
        style={{ background: mode.bg, color: mode.ink, transition: "background 0.5s ease, color 0.5s ease" }}
      >
        <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.22em] opacity-70">
          <span>Image-masked typography</span>
          <span>{IMAGES[imgIdx].name} · {mode.name}</span>
        </div>

        <svg viewBox={`0 0 ${VB_W} ${VB_H}`} className="h-auto w-full" role="img" aria-label={`The word ${text} filled with a moving image`}>
          <defs>
            <clipPath id={clipId}>
              <text {...textProps}>{text}</text>
            </clipPath>
            <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width={VB_W} height={VB_H}>
              <rect ref={revealRef} x="0" y="0" width={VB_W} height={VB_H} fill="#fff" />
            </mask>
          </defs>
          <g mask={`url(#${maskId})`}>
            {outline && <image ref={ghostRef} href={IMAGES[imgIdx].src} preserveAspectRatio="xMidYMid slice" opacity="0.22" />}
            <g clipPath={`url(#${clipId})`} opacity={outline ? 0 : 1}>
              <image ref={imgRef} href={IMAGES[imgIdx].src} preserveAspectRatio="xMidYMid slice" />
            </g>
            {outline && (
              <text {...textProps} fill="none" stroke={mode.ink} strokeWidth="2.5">
                {text}
              </text>
            )}
          </g>
        </svg>

        <div className="flex items-end justify-between gap-4 text-xs">
          <p className="max-w-xs opacity-75">Letters act as a window onto a moving photograph. Move your pointer to steer the image.</p>
          <p className="hidden font-mono text-[10px] uppercase tracking-widest opacity-60 sm:block">SVG clipPath · no raster text</p>
        </div>
      </div>

      <DemoToolbar
        onReplay={() => setReplayKey((k) => k + 1)}
        onReset={() => {
          setWord("MOTION");
          setImgIdx(0);
          setModeIdx(0);
          setZoom(1.5);
          setReplayKey((k) => k + 1);
        }}
      >
        <input
          type="text"
          value={word}
          maxLength={9}
          onChange={(e) => setWord(e.target.value.toUpperCase())}
          aria-label="Masked headline text"
          className="w-28 rounded-lg border border-white/12 bg-graphite px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-cream focus:border-gold/50 focus:outline-none"
        />
        <div className="flex flex-wrap gap-1.5">
          {IMAGES.map((im, i) => (
            <button key={im.name} type="button" onClick={() => setImgIdx(i)} className={imgIdx === i ? DEMO_PILL_ACTIVE : DEMO_PILL}>
              {im.name}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-1.5">
          {MODES.map((m, i) => (
            <button key={m.name} type="button" onClick={() => setModeIdx(i)} className={modeIdx === i ? DEMO_PILL_ACTIVE : DEMO_PILL}>
              {m.name}
            </button>
          ))}
        </div>
        <label className="flex items-center gap-2">
          Zoom
          <input type="range" min="1.15" max="2.4" step="0.05" value={zoom} onChange={(e) => setZoom(Number(e.target.value))} className="w-16 accent-[#cbae6e]" aria-label="Image zoom" />
        </label>
      </DemoToolbar>
    </div>
  );
}
