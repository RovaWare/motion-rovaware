"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { useApp } from "@/components/providers/AppProviders";
import { DEMO_PILL, DEMO_PILL_ACTIVE, DemoToolbar, useInViewActive } from "../shared";

function buildPaths(emblem: number): string[] {
  if (emblem === 0) {
    // Hypotrochoid rose + rings
    const paths: string[] = [];
    for (const [R, r, d, rot] of [[150, 60, 95, 0], [140, 55, 90, 0.35], [118, 44, 76, 0.7]]) {
      const pts: string[] = [];
      for (let i = 0; i <= 360; i += 3) {
        const t = (i * Math.PI) / 180;
        const x = (R - r) * Math.cos(t) + d * Math.cos(((R - r) / r) * t) + 210 + rot * 20;
        const y = (R - r) * Math.sin(t) - d * Math.sin(((R - r) / r) * t) + 200 + rot * 12;
        pts.push(`${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`);
      }
      paths.push(pts.join(" ") + " Z");
    }
    return paths;
  }
  if (emblem === 1) {
    // Orbital compass — rotated ellipses sampled as paths
    const paths: string[] = [];
    for (let k = 0; k < 7; k++) {
      const ang = (k * Math.PI) / 7;
      const pts: string[] = [];
      for (let i = 0; i <= 100; i++) {
        const t = (i / 100) * Math.PI * 2;
        const ex = 175 * Math.cos(t), ey = 64 * Math.sin(t);
        const x = ex * Math.cos(ang) - ey * Math.sin(ang) + 210;
        const y = ex * Math.sin(ang) + ey * Math.cos(ang) + 200;
        pts.push(`${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`);
      }
      paths.push(pts.join(" ") + " Z");
    }
    return paths;
  }
  // Botanical line stems & leaves
  const paths: string[] = [];
  paths.push("M210,380 C195,300 225,210 210,30");
  for (let i = 0; i < 7; i++) {
    const y = 340 - i * 42;
    const spread = 95 - i * 8;
    const left = `M210,${y} C${210 - spread * 0.4},${y - 45} ${210 - spread},${y - 40} ${210 - spread * 0.85},${y - 75} C${210 - spread * 0.3},${y - 75} 210,${y - 30} 210,${y}`;
    const right = `M210,${y} C${210 + spread * 0.4},${y - 45} ${210 + spread},${y - 40} ${210 + spread * 0.85},${y - 75} C${210 + spread * 0.3},${y - 75} 210,${y - 30} 210,${y}`;
    paths.push(left, right);
  }
  return paths;
}

const COLORS = [
  { label: "Burnt Terracotta", stroke: "#B85A38" },
  { label: "Bronze Ink", stroke: "#9C7738" },
  { label: "Deep Graphite", stroke: "#252524" },
];

export default function SvgDrawingDemo() {
  const [emblem, setEmblem] = useState(0);
  const [strokeWidth, setStrokeWidth] = useState(2);
  const [colorIdx, setColorIdx] = useState(0);
  const [guides, setGuides] = useState(true);
  const [loop, setLoop] = useState(false);
  const [replayToken, setReplayToken] = useState(0);
  const scopeRef = useRef<SVGSVGElement | null>(null);
  const { ref: wrapRef, inView } = useInViewActive<HTMLDivElement>();
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const { reduceMotion } = useApp();

  const paths = useMemo(() => buildPaths(emblem), [emblem]);

  useEffect(() => {
    const svg = scopeRef.current;
    if (!svg) return;
    const ctx = gsap.context(() => {
      const els = svg.querySelectorAll<SVGPathElement>(".draw-stroke");
      const tl = gsap.timeline({ repeat: loop ? -1 : 0, repeatDelay: 1.1, paused: reduceMotion });
      tl.fromTo(
        els,
        { strokeDashoffset: 1, opacity: 0.25 },
        { strokeDashoffset: 0, opacity: 1, duration: 1.5, stagger: 0.055, ease: "power2.inOut" }
      );
      tlRef.current = tl;
    }, svg);
    return () => { tlRef.current = null; ctx.revert(); };
  }, [paths, strokeWidth, replayToken, loop, reduceMotion]);

  useEffect(() => {
    if (tlRef.current) tlRef.current.paused(!inView || reduceMotion);
  }, [inView, reduceMotion]);

  return (
    <div ref={wrapRef} className="overflow-hidden rounded-2xl border border-white/12 bg-[#101216]">
      <div className="flex min-h-[380px] items-center justify-center bg-[#F3EFE5] p-4 sm:h-[450px]">
        <svg ref={scopeRef} viewBox="0 0 420 400" className="h-full max-h-[410px] w-auto max-w-full overflow-visible" aria-label="Animated SVG line artwork">
          {guides && (
            <g stroke="#9A927F" strokeWidth="0.7" strokeDasharray="3 6" opacity="0.55" fill="none">
              <circle cx="210" cy="200" r="176" />
              <circle cx="210" cy="200" r="120" />
              <line x1="20" y1="200" x2="400" y2="200" />
              <line x1="210" y1="10" x2="210" y2="390" />
            </g>
          )}
          {paths.map((d, i) => (
            <path
              key={i}
              className="draw-stroke"
              d={d}
              pathLength={1}
              stroke={COLORS[colorIdx].stroke}
              strokeWidth={strokeWidth}
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
              strokeDasharray={1}
              strokeDashoffset={0}
            />
          ))}
        </svg>
      </div>

      <DemoToolbar onReplay={() => setReplayToken((t) => t + 1)} onReset={() => { setEmblem(0); setStrokeWidth(2); setColorIdx(0); setGuides(true); setLoop(false); setReplayToken((t) => t + 1); }}>
        <div className="flex flex-wrap gap-1.5">
          {["Rose", "Compass", "Botanical"].map((label, i) => (
            <button key={label} type="button" onClick={() => setEmblem(i)} className={emblem === i ? DEMO_PILL_ACTIVE : DEMO_PILL}>
              {label}
            </button>
          ))}
        </div>
        <label className="flex items-center gap-2">
          Stroke
          <input type="range" min="1" max="4.5" step="0.5" value={strokeWidth} onChange={(e) => setStrokeWidth(Number(e.target.value))} className="w-16 accent-[#cbae6e]" aria-label="Stroke thickness" />
        </label>
        <div className="flex items-center gap-1.5">
          {COLORS.map((c, i) => (
            <button
              key={c.label}
              type="button"
              aria-label={c.label}
              onClick={() => setColorIdx(i)}
              className={`h-6 w-6 rounded-full border-2 ${colorIdx === i ? "border-gold scale-110" : "border-white/25"}`}
              style={{ background: c.stroke }}
            />
          ))}
        </div>
        <button type="button" onClick={() => setLoop((v) => !v)} className={loop ? DEMO_PILL_ACTIVE : DEMO_PILL}>
          Loop {loop ? "On" : "Off"}
        </button>
      </DemoToolbar>
    </div>
  );
}
