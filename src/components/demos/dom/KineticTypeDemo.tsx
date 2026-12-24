"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useApp } from "@/components/providers/AppProviders";
import { DEMO_PILL, DEMO_PILL_ACTIVE, DemoToolbar, useInViewActive } from "../shared";

const STYLES = [
  { id: "rise", label: "Cascade Rise" },
  { id: "flip", label: "Perspective Flip" },
  { id: "wave", label: "Wave Echo" },
] as const;

export default function KineticTypeDemo() {
  const [text, setText] = useState("MAKE IT MOVE.");
  const [styleIdx, setStyleIdx] = useState(0);
  const [speed, setSpeed] = useState(1);
  const [loop, setLoop] = useState(false);
  const [replayCount, setReplayCount] = useState(0);
  const { ref: wrapRef, inView } = useInViewActive<HTMLDivElement>();
  const scopeRef = useRef<HTMLDivElement | null>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const { reduceMotion } = useApp();

  useEffect(() => {
    const scope = scopeRef.current;
    if (!scope) return;
    const chars = scope.querySelectorAll<HTMLElement>("[data-char]");
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ repeat: loop ? -1 : 0, repeatDelay: 1.2, paused: reduceMotion });
      tl.timeScale(speed);
      const clean = text.slice(0, 32) || "MOTION";

      if (styleIdx === 0) {
        tl.fromTo(
          chars,
          { yPercent: 120, opacity: 0, rotateX: -40 },
          { yPercent: 0, opacity: 1, rotateX: 0, duration: 0.85, stagger: 0.045, ease: "power4.out" }
        ).fromTo(chars, { color: "#cbae6e" }, { color: "#f3f0e8", duration: 0.7, stagger: 0.03 }, "-=0.6");
      } else if (styleIdx === 1) {
        tl.fromTo(
          chars,
          { opacity: 0, rotateY: -95, z: -160 },
          { opacity: 1, rotateY: 0, z: 0, duration: 0.9, stagger: 0.05, ease: "back.out(1.7)" }
        ).to(chars, { x: 0, duration: 0.2 });
      } else {
        tl.fromTo(
          chars,
          { opacity: 0, y: 40, scale: 0.4 },
          { opacity: 1, y: 0, scale: 1, duration: 0.6, stagger: { each: 0.05, from: "center" }, ease: "back.out(2.2)" }
        ).to(chars, {
          y: -14,
          duration: 0.35,
          stagger: { each: 0.05, from: "start", repeat: 1, yoyo: true },
          ease: "sine.inOut",
        }, "+=0.15");
      }
      tlRef.current = tl;
      void clean;
    }, scope);

    return () => {
      tlRef.current = null;
      ctx.revert();
    };
  }, [text, styleIdx, speed, loop, replayCount, reduceMotion]);

  useEffect(() => {
    if (tlRef.current && !reduceMotion) tlRef.current.paused(!inView);
  }, [inView, reduceMotion]);

  return (
    <div ref={wrapRef} className="overflow-hidden rounded-2xl border border-white/12 bg-[#101216]">
      <div ref={scopeRef} className="relative flex min-h-[340px] flex-col justify-between overflow-hidden p-6 sm:min-h-[430px] sm:p-10">
        <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-widest text-cream-muted">
          <span>GSAP Timeline · Kinetic Type</span>
          <span>{STYLES[styleIdx].label}</span>
        </div>

        <div className="my-8 flex flex-wrap justify-center text-center font-display text-[clamp(2.3rem,7vw,5.6rem)] font-bold leading-none tracking-[-0.04em]" style={{ perspective: 900 }}>
          {(text || "MOTION").slice(0, 32).split("").map((ch, i) => (
            <span key={`${i}-${ch}`} className="inline-block overflow-hidden px-[0.012em] py-1">
              <span data-char className="inline-block will-change-transform">
                {ch === " " ? "\u00A0" : ch}
              </span>
            </span>
          ))}
        </div>

        <div className="mx-auto flex max-w-lg items-center gap-3 text-center font-mono text-[11px] text-cream-muted">
          <span className="h-px flex-1 bg-white/15" />
          <span>TYPE YOUR OWN HEADLINE BELOW</span>
          <span className="h-px flex-1 bg-white/15" />
        </div>
      </div>

      <DemoToolbar
        onReplay={() => setReplayCount((c) => c + 1)}
        onReset={() => { setText("MAKE IT MOVE."); setStyleIdx(0); setSpeed(1); setLoop(false); setReplayCount((c) => c + 1); }}
      >
        <input
          type="text"
          value={text}
          maxLength={32}
          onChange={(e) => setText(e.target.value.toUpperCase())}
          aria-label="Kinetic typography text"
          className="w-full min-w-[140px] max-w-[210px] rounded-lg border border-white/12 bg-graphite px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-cream focus:border-gold/50 focus:outline-none sm:w-auto"
        />
        <div className="flex flex-wrap gap-1.5">
          {STYLES.map((s, i) => (
            <button key={s.id} type="button" onClick={() => setStyleIdx(i)} className={styleIdx === i ? DEMO_PILL_ACTIVE : DEMO_PILL}>
              {s.label}
            </button>
          ))}
        </div>
        <label className="flex items-center gap-2">
          Speed
          <input type="range" min="0.5" max="2" step="0.1" value={speed} onChange={(e) => setSpeed(Number(e.target.value))} className="w-16 accent-[#cbae6e]" aria-label="Animation speed" />
        </label>
        <button type="button" onClick={() => setLoop((v) => !v)} className={loop ? DEMO_PILL_ACTIVE : DEMO_PILL} aria-pressed={loop}>
          Loop {loop ? "On" : "Off"}
        </button>
      </DemoToolbar>
    </div>
  );
}
