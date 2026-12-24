"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { useApp } from "@/components/providers/AppProviders";
import { DEMO_PILL, DEMO_PILL_ACTIVE, DemoToolbar, useInViewActive } from "../shared";

const PALETTES = [
  { name: "Terracotta", bg: "#f2e3c6", ray: "#e7cf9f", ink: "#2a190f", a: "#c8502c", b: "#d89b3d" },
  { name: "Teal", bg: "#e8f0e6", ray: "#cde2d4", ink: "#10302c", a: "#1f7a6d", b: "#e0a030" },
  { name: "Plum", bg: "#f6e4dc", ray: "#eecbbc", ink: "#3a1326", a: "#8b2c4f", b: "#e2783b" },
];

const DEFAULT_TEXT = "GOOD THINGS ROLL";

function Ribbon({
  text,
  bg,
  fg,
  duration,
  reverse,
  running,
  className,
  from,
  replayKey,
  instant,
}: {
  text: string;
  bg: string;
  fg: string;
  duration: number;
  reverse: boolean;
  running: boolean;
  className: string;
  from: number;
  replayKey: number;
  instant: boolean;
}) {
  return (
    <motion.div
      key={replayKey}
      initial={replayKey === 0 || instant ? false : { x: `${from}%`, opacity: 0 }}
      animate={{ x: "0%", opacity: 1 }}
      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      className={`absolute left-[-12%] w-[124%] overflow-hidden py-2.5 shadow-[0_10px_24px_-12px_rgba(0,0,0,0.4)] sm:py-3.5 ${className}`}
      style={{ background: bg, color: fg }}
    >
      <div
        className="flex w-max"
        style={{
          animation: `marquee-x ${duration}s linear infinite`,
          animationDirection: reverse ? "reverse" : "normal",
          animationPlayState: running ? "running" : "paused",
        }}
      >
        {[0, 1].map((dup) => (
          <div key={dup} className="flex shrink-0 items-center" aria-hidden={dup === 1}>
            {Array.from({ length: 6 }).map((_, i) => (
              <span key={i} className="flex items-center whitespace-nowrap font-display text-2xl font-extrabold uppercase tracking-[-0.02em] sm:text-4xl">
                <span className="px-5">{text}</span>
                <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 1 L14.6 9.4 L23 12 L14.6 14.6 L12 23 L9.4 14.6 L1 12 L9.4 9.4 Z" fill="currentColor" />
                </svg>
              </span>
            ))}
          </div>
        ))}
      </div>
    </motion.div>
  );
}

export default function RetroMarqueeDemo() {
  const [paletteIdx, setPaletteIdx] = useState(0);
  const [text, setText] = useState(DEFAULT_TEXT);
  const [speed, setSpeed] = useState(1);
  const [reverse, setReverse] = useState(false);
  const [paused, setPaused] = useState(false);
  const [replayKey, setReplayKey] = useState(0);
  const { ref: wrapRef, inView } = useInViewActive<HTMLDivElement>();
  const { reduceMotion } = useApp();
  const pal = PALETTES[paletteIdx];
  const running = inView && !reduceMotion && !paused;
  const label = (text.trim() || DEFAULT_TEXT).slice(0, 22);
  const playState = running ? "running" : "paused";

  return (
    <div ref={wrapRef} className="overflow-hidden rounded-2xl border border-white/12 bg-[#101216]">
      <div data-demo-stage className="relative h-[400px] overflow-hidden sm:h-[470px]" style={{ background: pal.bg, color: pal.ink, transition: "background 0.5s ease" }}>
        {/* Rotating sunburst */}
        <div className="pointer-events-none absolute inset-[-60%]">
          <div
            className="h-full w-full"
            style={{
              background: `repeating-conic-gradient(from 0deg, ${pal.ray} 0deg 10deg, ${pal.bg} 10deg 20deg)`,
              animation: `orbit-slow ${(140 / speed).toFixed(1)}s linear infinite`,
              animationDirection: reverse ? "reverse" : "normal",
              animationPlayState: playState,
            }}
          />
        </div>
        {/* Halftone dots */}
        <div className="pointer-events-none absolute inset-0 opacity-60" style={{ backgroundImage: `radial-gradient(${pal.ink}26 1.2px, transparent 1.4px)`, backgroundSize: "9px 9px" }} />

        <p className="absolute left-5 top-5 z-20 font-mono text-[10px] uppercase tracking-[0.22em] opacity-75">Retro marquee · {pal.name}</p>

        <Ribbon text={label} bg={pal.ink} fg={pal.bg} duration={26 / speed} reverse={reverse} running={running} className="top-[22%] -rotate-[4deg]" from={-110} replayKey={replayKey} instant={reduceMotion} />
        <Ribbon text={label} bg={pal.a} fg={pal.bg} duration={18 / speed} reverse={!reverse} running={running} className="top-[45%] rotate-[3deg]" from={110} replayKey={replayKey} instant={reduceMotion} />
        <Ribbon text={label} bg={pal.b} fg={pal.ink} duration={32 / speed} reverse={reverse} running={running} className="top-[68%] -rotate-[2deg]" from={-110} replayKey={replayKey} instant={reduceMotion} />

        {/* Rotating stamp */}
        <div className="pointer-events-none absolute bottom-4 right-4 z-20 h-[104px] w-[104px] sm:h-[124px] sm:w-[124px]">
          <div className="h-full w-full" style={{ animation: "orbit-slow 16s linear infinite", animationPlayState: playState }}>
            <svg viewBox="0 0 120 120" className="h-full w-full" aria-hidden="true">
              <circle cx="60" cy="60" r="58" fill={pal.bg} stroke={pal.ink} strokeWidth="2.5" />
              <defs>
                <path id="retro-ring" d="M60 60 m-43 0 a43 43 0 1 1 86 0 a43 43 0 1 1 -86 0" />
              </defs>
              <text fontSize="11.5" fontWeight="800" fill={pal.ink} style={{ fontFamily: "var(--font-jetbrains), monospace", letterSpacing: "2.6px" }}>
                <textPath href="#retro-ring">ORIGINAL MOTION · MADE IN STUDIO · </textPath>
              </text>
              <path d="M60 36 L65.6 54.4 L84 60 L65.6 65.6 L60 84 L54.4 65.6 L36 60 L54.4 54.4 Z" fill={pal.a} />
            </svg>
          </div>
        </div>
      </div>

      <DemoToolbar
        onReplay={() => {
          setPaused(false);
          setReplayKey((k) => k + 1);
        }}
        onReset={() => {
          setPaletteIdx(0);
          setText(DEFAULT_TEXT);
          setSpeed(1);
          setReverse(false);
          setPaused(false);
          setReplayKey(0);
        }}
      >
        <input
          type="text"
          value={text}
          maxLength={22}
          onChange={(e) => setText(e.target.value.toUpperCase())}
          aria-label="Ribbon text"
          className="w-40 rounded-lg border border-white/12 bg-graphite px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-cream focus:border-gold/50 focus:outline-none"
        />
        {PALETTES.map((p, i) => (
          <button key={p.name} type="button" onClick={() => setPaletteIdx(i)} className={paletteIdx === i ? DEMO_PILL_ACTIVE : DEMO_PILL}>
            {p.name}
          </button>
        ))}
        <label className="flex items-center gap-2">
          Speed
          <input type="range" min="0.4" max="3" step="0.1" value={speed} onChange={(e) => setSpeed(Number(e.target.value))} className="w-16 accent-[#cbae6e]" aria-label="Marquee speed" />
        </label>
        <button type="button" onClick={() => setReverse((v) => !v)} aria-pressed={reverse} className={reverse ? DEMO_PILL_ACTIVE : DEMO_PILL}>
          Reverse
        </button>
        <button type="button" onClick={() => setPaused((v) => !v)} aria-pressed={paused} className={paused ? DEMO_PILL_ACTIVE : DEMO_PILL}>
          {paused ? "Paused" : "Pause"}
        </button>
      </DemoToolbar>
    </div>
  );
}
