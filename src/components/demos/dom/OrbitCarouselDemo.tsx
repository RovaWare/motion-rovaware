"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useApp } from "@/components/providers/AppProviders";
import { DEMO_PILL, DEMO_PILL_ACTIVE, DemoToolbar, useInViewActive } from "../shared";

const ITEMS = [
  { name: "Raw Clay Cup", family: "Clay", price: 48, img: "/images/media/ceram-2-sm.webp", note: "Unglazed stoneware, 240 ml" },
  { name: "Sand Platter", family: "Clay", price: 72, img: "/images/media/ceram-1-sm.webp", note: "Speckled hand finish" },
  { name: "Nest Bowls", family: "Clay", price: 96, img: "/images/media/ceram-3-sm.webp", note: "Set of three nesting vessels" },
  { name: "Field Watch", family: "Metal", price: 290, img: "/images/media/prod-1-sm.webp", note: "Brushed case, leather strap" },
  { name: "Studio Phones", family: "Metal", price: 340, img: "/images/media/prod-3-sm.webp", note: "Anodised aluminium cups" },
  { name: "Night Dial", family: "Metal", price: 410, img: "/images/media/prod-2-sm.webp", note: "Matte black edition" },
];

const FAMILIES = ["All", "Clay", "Metal"] as const;
type Family = (typeof FAMILIES)[number];

function usePriceTween(target: number, instant: boolean) {
  const [val, setVal] = useState(target);
  const fromRef = useRef(target);
  useEffect(() => {
    if (instant) {
      fromRef.current = target;
      setVal(target);
      return;
    }
    const from = fromRef.current;
    const start = performance.now();
    let raf = 0;
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / 450);
      const v = Math.round(from + (target - from) * (1 - Math.pow(1 - t, 3)));
      fromRef.current = v;
      setVal(v);
      if (t < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, instant]);
  return val;
}

export default function OrbitCarouselDemo() {
  const [family, setFamily] = useState<Family>("All");
  const [active, setActive] = useState(0);
  const [autoplay, setAutoplay] = useState(false);
  const [stageW, setStageW] = useState(800);
  const { ref: wrapRef, inView } = useInViewActive<HTMLDivElement>();
  const stageRef = useRef<HTMLDivElement | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const swipeX = useRef<number | null>(null);
  const { reduceMotion } = useApp();

  const list = useMemo(() => (family === "All" ? ITEMS : ITEMS.filter((i) => i.family === family)), [family]);
  const count = list.length;
  const countRef = useRef(count);
  countRef.current = count;
  const idx = Math.min(active, count - 1);
  const current = list[idx];
  const price = usePriceTween(current.price, reduceMotion);
  const spacing = Math.max(104, Math.min(210, stageW * 0.24));

  const clearTimers = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };
  useEffect(() => () => clearTimers(), []);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setStageW(el.clientWidth));
    ro.observe(el);
    setStageW(el.clientWidth);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (!autoplay || !inView || reduceMotion) return;
    const id = setInterval(() => setActive((a) => (Math.min(a, countRef.current - 1) + 1) % countRef.current), 2400);
    return () => clearInterval(id);
  }, [autoplay, inView, reduceMotion]);

  const go = (dir: number) => setActive((a) => (Math.min(a, countRef.current - 1) + dir + countRef.current) % countRef.current);

  const tour = () => {
    clearTimers();
    setFamily("All");
    setActive(0);
    const gap = reduceMotion ? 40 : 750;
    for (let i = 1; i < ITEMS.length; i++) {
      timers.current.push(setTimeout(() => setActive(i), i * gap));
    }
    timers.current.push(setTimeout(() => setActive(0), ITEMS.length * gap));
  };

  return (
    <div ref={wrapRef} className="overflow-hidden rounded-2xl border border-white/12 bg-[#101216]">
      <div
        ref={stageRef}
        data-demo-stage
        tabIndex={0}
        aria-label="Product carousel — use arrow keys to browse"
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") go(1);
          if (e.key === "ArrowLeft") go(-1);
        }}
        onPointerDown={(e) => {
          swipeX.current = e.clientX;
        }}
        onPointerUp={(e) => {
          if (swipeX.current === null) return;
          const dx = e.clientX - swipeX.current;
          swipeX.current = null;
          if (Math.abs(dx) > 44) go(dx < 0 ? 1 : -1);
        }}
        className="relative h-[430px] select-none overflow-hidden bg-[#f4efe6] text-[#1d1b17] outline-none sm:h-[480px]"
      >
        <div className="flex items-center justify-between px-5 pt-5 font-mono text-[10px] uppercase tracking-[0.22em] text-[#1d1b17]/60">
          <span>Atelier objects · fictional catalogue</span>
          <span>
            {String(idx + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
          </span>
        </div>

        {/* Arc of products */}
        {list.map((item, i) => {
          let d = i - idx;
          if (d > count / 2) d -= count;
          if (d < -count / 2) d += count;
          const hidden = Math.abs(d) > 2;
          return (
            <motion.button
              key={item.name}
              type="button"
              onClick={() => setActive(i)}
              aria-label={`Show ${item.name}`}
              aria-current={d === 0}
              initial={false}
              animate={{ x: d * spacing, y: Math.abs(d) * 26, scale: d === 0 ? 1 : 0.6, rotate: d * 7, opacity: hidden ? 0 : 1 }}
              transition={reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 210, damping: 24 }}
              style={{ zIndex: 10 - Math.abs(d), pointerEvents: hidden ? "none" : "auto" }}
              className="absolute left-1/2 top-[40%] -ml-[74px] -mt-[98px] h-[196px] w-[148px] overflow-hidden rounded-[50%] bg-[#e6ddcd] shadow-[0_24px_40px_-18px_rgba(40,30,15,0.45)]"
            >
              <Image src={item.img} alt={item.name} fill sizes="160px" className="object-cover" draggable={false} />
            </motion.button>
          );
        })}

        <button
          type="button"
          onClick={() => go(-1)}
          aria-label="Previous product"
          className="absolute left-4 top-[40%] z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-black/15 bg-white/80 text-[#1d1b17] backdrop-blur transition hover:bg-white"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => go(1)}
          aria-label="Next product"
          className="absolute right-4 top-[40%] z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-black/15 bg-white/80 text-[#1d1b17] backdrop-blur transition hover:bg-white"
        >
          <ArrowRight className="h-4 w-4" />
        </button>

        {/* Details */}
        <div className="absolute inset-x-0 bottom-5 flex flex-col items-center px-5 text-center">
          <p className="font-serif-display text-3xl italic leading-none sm:text-4xl">{current.name}</p>
          <p className="mt-1.5 text-xs text-[#1d1b17]/65">{current.note}</p>
          <p className="mt-2 font-display text-xl font-bold tabular-nums">${price}</p>
          <div className="mt-3 flex rounded-full bg-black/[0.06] p-1">
            {FAMILIES.map((fam) => (
              <button
                key={fam}
                type="button"
                aria-pressed={family === fam}
                onClick={() => {
                  setFamily(fam);
                  setActive(0);
                }}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${family === fam ? "bg-[#1d1b17] text-[#f4efe6]" : "text-[#1d1b17]/65 hover:text-[#1d1b17]"}`}
              >
                {fam}
              </button>
            ))}
          </div>
        </div>
      </div>

      <DemoToolbar
        onReplay={tour}
        onReset={() => {
          clearTimers();
          setFamily("All");
          setActive(0);
          setAutoplay(false);
        }}
      >
        <button type="button" onClick={() => setAutoplay((v) => !v)} aria-pressed={autoplay} className={autoplay ? DEMO_PILL_ACTIVE : DEMO_PILL}>
          Autoplay {autoplay ? "On" : "Off"}
        </button>
        <span>Click a product, swipe, or use ← → keys.</span>
      </DemoToolbar>
    </div>
  );
}
