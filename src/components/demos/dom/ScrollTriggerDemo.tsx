"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowDown } from "lucide-react";
import { useApp } from "@/components/providers/AppProviders";
import { DemoToolbar } from "../shared";

gsap.registerPlugin(ScrollTrigger);

const PANELS = [
  { title: "01 · Intro", sub: "Scroll inside the viewport", bg: "#161920", fg: "#F3F0E8" },
  { title: "02 · Pin & Scrub", sub: "Cards glide horizontally while pinned", bg: "#CBAD6B", fg: "#14120C" },
  { title: "03 · Reveal", sub: "Images & typography lock into place", bg: "#1D2027", fg: "#F3F0E8" },
];

export default function ScrollTriggerDemo() {
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const progressRef = useRef<HTMLDivElement | null>(null);
  const [progress, setProgress] = useState(0);
  const [replayToken, setReplayToken] = useState(0);
  const tweenRef = useRef<gsap.core.Tween | null>(null);
  const { reduceMotion } = useApp();

  useEffect(() => {
    const scroller = scrollerRef.current;
    const content = contentRef.current;
    if (!scroller || !content) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: content.querySelector("[data-progress-track]"),
        scroller,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.4,
        onUpdate: (self) => setProgress(Math.round(self.progress * 100)),
      });

      // Reveal cards in chapter 1
      gsap.utils.toArray<HTMLElement>("[data-reveal-card]", content).forEach((card, i) => {
        gsap.fromTo(
          card,
          { y: 80, opacity: 0, rotate: i % 2 ? 6 : -6 },
          {
            y: 0,
            opacity: 1,
            rotate: 0,
            duration: 0.8,
            ease: "power3.out",
            scrollTrigger: {
              trigger: card,
              scroller,
              start: "top 92%",
              end: "top 52%",
              scrub: reduceMotion ? false : 1,
            },
          }
        );
      });

      // Pinned horizontal scrub section
      const track = content.querySelector<HTMLElement>("[data-h-track]");
      if (track) {
        const getDistance = () => Math.max(0, track.scrollWidth - content.clientWidth + 48);
        gsap.to(track, {
          x: () => -getDistance(),
          ease: "none",
          scrollTrigger: {
            trigger: content.querySelector("[data-pin-section]"),
            scroller,
            start: "top top",
            end: () => `+=${getDistance() + 260}`,
            pin: true,
            scrub: 0.6,
            invalidateOnRefresh: true,
          },
        });
      }
    }, content);

    const t = setTimeout(() => ScrollTrigger.refresh(), 120);
    return () => {
      clearTimeout(t);
      tweenRef.current?.kill();
      ctx.revert();
    };
  }, [replayToken, reduceMotion]);

  const replayScrollTour = () => {
    const el = scrollerRef.current;
    if (!el) return;
    tweenRef.current?.kill();
    if (reduceMotion) { el.scrollTop = el.scrollHeight * 0.65; return; }
    const maxScroll = el.scrollHeight - el.clientHeight;
    const proxy = { y: 0 };
    tweenRef.current = gsap.to(proxy, {
      y: maxScroll,
      duration: 5.2,
      ease: "power1.inOut",
      onUpdate: () => { el.scrollTop = proxy.y; },
    });
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-white/12 bg-[#101216]">
      <div className="relative h-[440px] border-b border-white/10 sm:h-[500px]">
        {/* Progress HUD */}
        <div className="pointer-events-none absolute left-0 right-0 top-0 z-30 h-1 bg-white/10">
          <div ref={progressRef} className="h-full bg-gold transition-[width] duration-100" style={{ width: `${progress}%` }} />
        </div>
        <div className="pointer-events-none absolute right-4 top-4 z-30 rounded-full bg-black/70 px-3 py-1 font-mono text-xs text-gold backdrop-blur">
          Scroll {progress}%
        </div>

        <div
          ref={scrollerRef}
          className="h-full overflow-y-auto overscroll-contain bg-[#101216]"
          data-lenis-prevent
          tabIndex={0}
          aria-label="Scroll-triggered animation viewport — scroll inside this area"
        >
          <div ref={contentRef} data-progress-track>
            <div className="flex min-h-[420px] flex-col items-center justify-center px-6 text-center">
              <p className="font-mono text-xs uppercase tracking-[0.25em] text-gold">Chapter 01</p>
              <h3 className="mt-3 font-display text-3xl font-bold tracking-tight text-cream sm:text-5xl">Motion follows your scroll.</h3>
              <p className="mt-3 max-w-md text-sm text-cream-muted">Keep scrolling inside this frame — sections pin, glide and reveal in sequence.</p>
              <ArrowDown className="mt-8 h-6 w-6 animate-bounce text-gold" />
            </div>

            <div className="grid-cols-1 grid gap-4 px-6 py-10 sm:grid-cols-3">
              {PANELS.map((p, i) => (
                <div
                  key={p.title}
                  data-reveal-card
                  className="flex h-56 flex-col justify-between rounded-2xl p-5"
                  style={{ background: p.bg, color: p.fg }}
                >
                  <span className="font-mono text-xs opacity-75">0{i + 1}</span>
                  <div>
                    <p className="font-display text-xl font-bold">{p.title}</p>
                    <p className="mt-1 text-xs opacity-80">{p.sub}</p>
                  </div>
                </div>
              ))}
            </div>

            <section data-pin-section className="overflow-hidden bg-[#0D0E10] py-16">
              <div className="px-6">
                <p className="font-mono text-xs uppercase tracking-widest text-gold">Chapter 02 · Horizontal scrub</p>
              </div>
              <div data-h-track className="mt-8 flex w-max gap-6 px-6 will-change-transform">
                {["Momentum", "Precision", "Rhythm", "Balance", "Flow", "Finish"].map((word, i) => (
                  <div
                    key={word}
                    className={`flex h-60 w-72 shrink-0 flex-col justify-between rounded-2xl p-6 sm:w-80 ${
                      i % 2 === 0 ? "bg-cream text-black" : "border border-gold/40 bg-[#191C22] text-cream"
                    }`}
                  >
                    <span className="font-mono text-xs opacity-60">0{i + 1} / 06</span>
                    <p className="font-display text-3xl font-bold tracking-tight">{word}</p>
                  </div>
                ))}
              </div>
            </section>

            <div className="flex min-h-[300px] flex-col items-center justify-center bg-gold px-6 text-center text-black">
              <p className="font-mono text-xs uppercase tracking-widest">Chapter 03 · Finale</p>
              <h4 className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-4xl">You reached the end.</h4>
              <button
                type="button"
                onClick={() => {
                  tweenRef.current?.kill();
                  scrollerRef.current?.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
                }}
                className="mt-5 rounded-full bg-black px-5 py-2.5 text-xs font-bold text-cream"
              >
                Scroll back to start
              </button>
            </div>
          </div>
        </div>
      </div>

      <DemoToolbar onReplay={replayScrollTour} onReset={() => { tweenRef.current?.kill(); if (scrollerRef.current) scrollerRef.current.scrollTop = 0; setReplayToken((t) => t + 1); }}>
        <span>Scroll inside the framed stage or press Replay for an automatic tour.</span>
      </DemoToolbar>
    </div>
  );
}
