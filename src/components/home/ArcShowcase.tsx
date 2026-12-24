"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { useApp } from "@/components/providers/AppProviders";

const ARC_CARDS = [
  {
    step: "01",
    label: "Concept & Direction",
    title: "Fuzzhollow",
    desc: "Real-time WebGL2 fur ring with frosted glass split & spring-physics cursor brushing.",
    slug: "fuzzhollow",
    image: "/images/previews/fuzzhollow.webp",
    accent: "#e23a5f",
  },
  {
    step: "02",
    label: "Interaction Dial",
    title: "MindAI",
    desc: "Seek-gated 24fps mouse-scrub video figure with exact 1594×987 rem unit framing.",
    slug: "mindai",
    image: "/images/previews/mindai.webp",
    accent: "#6d28d9",
  },
  {
    step: "03",
    label: "Liquid Surface",
    title: "Vibrant Wellness",
    desc: "Atmospheric looping video framed by mask-composite liquid-glass gradient borders.",
    slug: "vibrant-wellness",
    image: "/images/previews/vibrant-wellness.webp",
    accent: "#10b981",
  },
  {
    step: "04",
    label: "Calm Intelligence",
    title: "Aurai",
    desc: "Daylight luxury companion hero with Askan Light typography and frosted glass pills.",
    slug: "aurai",
    image: "/images/previews/aurai.webp",
    accent: "#d97706",
  },
] as const;

function ArcCard({
  card,
  index,
  total,
  scrollYProgress,
  reduceMotion,
}: {
  card: (typeof ARC_CARDS)[number];
  index: number;
  total: number;
  scrollYProgress: ReturnType<typeof useScroll>["scrollYProgress"];
  reduceMotion: boolean;
}) {
  const spread = index - (total - 1) / 2; // -1.5, -0.5, 0.5, 1.5
  const angleStart = spread * 22;
  const angleEnd = spread * 4;
  const xStart = spread * 290;
  const xEnd = spread * 195;
  const yStart = Math.abs(spread) * 65 + 40;
  const yEnd = Math.abs(spread) * 14;

  const rotate = useTransform(scrollYProgress, [0, 0.5, 1], [angleStart, spread * 11, angleEnd]);
  const x = useTransform(scrollYProgress, [0, 0.5, 1], [xStart, spread * 235, xEnd]);
  const y = useTransform(scrollYProgress, [0, 0.5, 1], [yStart, Math.abs(spread) * 28, yEnd]);
  const scale = useTransform(scrollYProgress, [0, 0.5, 1], [0.88, 1, 0.96]);
  const opacity = useTransform(scrollYProgress, [0, 0.2, 0.85, 1], [0.45, 1, 1, 0.92]);

  return (
    <motion.div
      style={
        reduceMotion
          ? undefined
          : { x, y, rotate, scale, opacity, zIndex: index + 1 }
      }
      whileHover={reduceMotion ? undefined : { y: -18, scale: 1.04, zIndex: 30 }}
      transition={{ type: "spring", stiffness: 260, damping: 22 }}
      className="group absolute w-[260px] origin-bottom sm:w-[290px]"
    >
      <Link
        href={`/experience/${card.slug}`}
        className="block overflow-hidden rounded-[24px] border border-white/15 bg-[#10141f] p-3 shadow-[0_32px_90px_-24px_rgba(0,0,0,0.75)] transition-colors hover:border-white/35"
      >
        <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl bg-black">
          <Image
            src={card.image}
            alt={card.title}
            fill
            sizes="300px"
            className="object-cover transition duration-500 group-hover:scale-110"
          />
          <span
            className="absolute left-2.5 top-2.5 rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-white backdrop-blur-md"
            style={{ backgroundColor: `${card.accent}cc` }}
          >
            {card.step}
          </span>
        </div>

        <div className="px-1.5 pb-1 pt-3.5 text-left">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-slate-400">
            {card.label}
          </p>
          <div className="mt-1 flex items-center justify-between gap-2">
            <h3 className="font-display text-lg font-semibold text-white">
              {card.title}
            </h3>
            <ArrowUpRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white" />
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
            {card.desc}
          </p>
        </div>
      </Link>
    </motion.div>
  );
}

export default function ArcShowcase() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const { reduceMotion } = useApp();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  const headingY = useTransform(scrollYProgress, [0, 0.5], [40, 0]);
  const ringRotate = useTransform(scrollYProgress, [0, 1], [-18, 18]);

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden bg-[#06080f] py-24 text-white md:min-h-[115vh] md:py-28"
    >
      {/* Subtle orbital arc background */}
      <motion.div
        style={reduceMotion ? undefined : { rotate: ringRotate }}
        className="pointer-events-none absolute left-1/2 top-[60%] h-[900px] w-[900px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/[0.06]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute left-1/2 top-1/2 h-[520px] w-[820px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue-600/15 blur-[130px]"
        aria-hidden="true"
      />

      <div className="container-rw relative z-10 text-center">
        <motion.div style={reduceMotion ? undefined : { y: headingY }}>
          <p className="font-mono text-[10.5px] uppercase tracking-[0.24em] text-blue-400">
            Interactive Fan &amp; Arc Motion
          </p>
          <h2 className="mx-auto mt-3 max-w-3xl font-display text-3xl font-semibold tracking-[-0.035em] text-white sm:text-5xl lg:text-6xl">
            Motion shaped on an{" "}
            <span className="font-serif-display font-normal italic text-blue-300">
              arc.
            </span>
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-sm text-slate-400 sm:text-base">
            Scroll down to fan the live studio cards across a rotating orbital arc. Hover any card to pull it forward, or click to launch its preview &amp; copy-ready prompt.
          </p>
        </motion.div>

        {/* Desktop rotating arc */}
        <div className="relative mx-auto mt-16 hidden h-[430px] max-w-[1200px] items-center justify-center md:flex">
          {ARC_CARDS.map((card, i) => (
            <ArcCard
              key={card.slug}
              card={card}
              index={i}
              total={ARC_CARDS.length}
              scrollYProgress={scrollYProgress}
              reduceMotion={reduceMotion}
            />
          ))}
        </div>

        {/* Mobile responsive grid fallback */}
        <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 md:hidden">
          {ARC_CARDS.map((card) => (
            <Link
              key={card.slug}
              href={`/experience/${card.slug}`}
              className="block overflow-hidden rounded-2xl border border-white/15 bg-[#10141f] p-3 text-left"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-black">
                <Image src={card.image} alt={card.title} fill sizes="100vw" className="object-cover" />
              </div>
              <p className="mt-3 font-mono text-[10px] uppercase tracking-wider text-blue-400">
                {card.step} · {card.label}
              </p>
              <h3 className="mt-1 font-display text-lg font-semibold text-white">{card.title}</h3>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
