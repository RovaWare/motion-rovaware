"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { useApp } from "@/components/providers/AppProviders";

const BAND_ITEMS = [
  {
    num: "01",
    slug: "fuzzhollow",
    title: "Fuzzhollow",
    tag: "WEBGL2 · 190K STRANDS",
    color: "#1f4bff",
    ink: "#ffffff",
    blurb: "Frosted-glass split with real-time GPU hair simulation and spring brushing.",
  },
  {
    num: "02",
    slug: "mindai",
    title: "MindAI",
    tag: "24FPS · MOUSE SCRUB",
    color: "#ff5a1f",
    ink: "#ffffff",
    blurb: "Seek-gated video dial turned directly by horizontal pointer travel.",
  },
  {
    num: "03",
    slug: "vibrant-wellness",
    title: "Vibrant Wellness",
    tag: "LIQUID GLASS · VIDEO",
    color: "#0b0d14",
    ink: "#f8f5ef",
    blurb: "Atmospheric looping video with gradient mask-composite liquid glass.",
  },
  {
    num: "04",
    slug: "aurai",
    title: "Aurai",
    tag: "ASKAN LIGHT · AI HERO",
    color: "#f4ede1",
    ink: "#111318",
    blurb: "Daylight minimalist companion hero with frosted glass pills & waitlist.",
  },
] as const;

export default function SuperlocalBand() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const { reduceMotion } = useApp();
  const [active, setActive] = useState(0);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  const marqueeX1 = useTransform(scrollYProgress, [0, 1], ["-6%", "6%"]);
  const marqueeX2 = useTransform(scrollYProgress, [0, 1], ["6%", "-6%"]);

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden border-y border-slate-900/10 bg-[#1f4bff] text-white"
    >
      {/* Kinetic scroll-linked oversized festival wordmark ribbons */}
      <div className="pointer-events-none select-none overflow-hidden border-b border-white/15 py-4 sm:py-5">
        <motion.div
          style={reduceMotion ? undefined : { x: marqueeX1 }}
          className="flex w-max items-center gap-8 font-display text-3xl font-extrabold uppercase tracking-[-0.04em] text-white/95 sm:text-5xl lg:text-6xl"
        >
          {Array.from({ length: 6 }).map((_, i) => (
            <span key={i} className="inline-flex items-center gap-8">
              <span>ROVA</span>
              <span className="h-3.5 w-3.5 rotate-45 rounded-[2px] bg-[#ff5a1f]" />
              <span className="font-serif-display font-normal italic lowercase text-[#f8f5ef]">
                motion
              </span>
              <span className="h-3.5 w-3.5 rounded-full bg-[#f8f5ef]" />
            </span>
          ))}
        </motion.div>
      </div>

      {/* Superlocal-inspired bold color-blocked interactive accordion */}
      <div className="grid min-h-[340px] grid-cols-1 lg:min-h-[360px] lg:flex lg:flex-row">
        {BAND_ITEMS.map((item, idx) => {
          const isOpen = active === idx;
          return (
            <motion.div
              key={item.slug}
              onMouseEnter={() => setActive(idx)}
              onClick={() => setActive(idx)}
              layout
              transition={{ type: "spring", stiffness: 260, damping: 28 }}
              style={{
                backgroundColor: item.color,
                color: item.ink,
                flex: isOpen ? 2.4 : 1,
              }}
              className="group relative flex cursor-pointer flex-col justify-between border-b border-white/10 p-6 sm:p-8 lg:border-b-0 lg:border-r lg:border-white/10"
            >
              <div className="flex items-start justify-between gap-4">
                <span className="font-mono text-xs font-bold tracking-[0.2em] opacity-75">
                  {item.num}
                </span>
                <span className="rounded-full border border-current/25 px-2.5 py-0.5 font-mono text-[9.5px] font-semibold uppercase tracking-wider opacity-85">
                  {item.tag}
                </span>
              </div>

              <div className="mt-10">
                <h3 className="font-display text-3xl font-bold tracking-[-0.035em] sm:text-4xl">
                  {item.title}
                </h3>

                <motion.div
                  initial={false}
                  animate={{
                    opacity: isOpen ? 1 : 0.72,
                    y: isOpen ? 0 : 4,
                  }}
                  transition={{ duration: 0.25 }}
                  className="mt-3"
                >
                  <p className="max-w-sm text-sm leading-relaxed opacity-85">
                    {item.blurb}
                  </p>
                  <Link
                    href={`/experience/${item.slug}`}
                    data-cursor="OPEN"
                    onClick={(e) => e.stopPropagation()}
                    className="mt-5 inline-flex items-center gap-1.5 rounded-full border border-current px-4 py-2 text-xs font-bold uppercase tracking-wider transition hover:opacity-75"
                  >
                    Open Live &amp; Prompt <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </motion.div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Bottom counter-scrolling ribbon */}
      <div className="pointer-events-none select-none overflow-hidden border-t border-white/15 bg-[#0b0d14] py-3">
        <motion.div
          style={reduceMotion ? undefined : { x: marqueeX2 }}
          className="flex w-max items-center gap-8 font-mono text-[11px] font-semibold uppercase tracking-[0.24em] text-[#f8f5ef]/85"
        >
          {Array.from({ length: 8 }).map((_, i) => (
            <span key={i} className="inline-flex items-center gap-8">
              <span>Live Interactive Demos</span>
              <span className="text-[#ff5a1f]">✦</span>
              <span>Copy-Ready Prompts</span>
              <span className="text-[#1f4bff]">✦</span>
            </span>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
