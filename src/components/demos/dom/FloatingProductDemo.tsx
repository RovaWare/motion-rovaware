"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Droplets } from "lucide-react";
import { useApp } from "@/components/providers/AppProviders";
import { DEMO_PILL, DEMO_PILL_ACTIVE, DemoToolbar, useInViewActive } from "../shared";

const FLAVORS = [
  { name: "Citrus", bg1: "#FFF1CC", bg2: "#FFB347", can: "#F28C28", canDark: "#C96A12", ink: "#4A2A08", bit: "#FFD23F", bit2: "#FF8C42", words: ["BRIGHT", "ZEST"] },
  { name: "Berry", bg1: "#FFE0E8", bg2: "#E5527A", can: "#C2255C", canDark: "#8E1741", ink: "#3D0A1E", bit: "#FF8FB1", bit2: "#7B1E4B", words: ["WILD", "BLOOM"] },
  { name: "Mint", bg1: "#E2FAEE", bg2: "#5CC8A1", can: "#1F9D7A", canDark: "#12735A", ink: "#06382B", bit: "#C5F5DD", bit2: "#2FBF91", words: ["COOL", "LEAF"] },
];

const BITS = 9;

export default function FloatingProductDemo() {
  const [flavorIdx, setFlavorIdx] = useState(0);
  const [speed, setSpeed] = useState(1);
  const [entryKey, setEntryKey] = useState(0);
  const [splashKey, setSplashKey] = useState(0);
  const { ref: wrapRef, inView } = useInViewActive<HTMLDivElement>();
  const stageRef = useRef<HTMLDivElement | null>(null);
  const tiltRef = useRef<HTMLDivElement | null>(null);
  const bitRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const tRef = useRef(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { reduceMotion } = useApp();
  const f = FLAVORS[flavorIdx];
  const active = inView && !reduceMotion;

  useEffect(
    () => () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    },
    []
  );

  // Orbiting ingredient pieces are positioned imperatively so React never re-renders per frame.
  useEffect(() => {
    let raf = 0;
    const loop = () => {
      if (inView) {
        if (!reduceMotion) tRef.current += 0.012 * speed;
        const t = tRef.current;
        const w = stageRef.current?.clientWidth ?? 640;
        bitRefs.current.forEach((el, i) => {
          if (!el) return;
          const a = t * (0.9 + (i % 3) * 0.18) + (i / BITS) * Math.PI * 2;
          const rx = w * (0.2 + (i % 3) * 0.05);
          const ry = 44 + (i % 4) * 15;
          const x = Math.cos(a) * rx;
          const y = Math.sin(a) * ry + ((i % 5) - 2) * 26;
          const depth = (Math.sin(a) + 1) / 2;
          el.style.transform = `translate(-50%, -50%) translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${(0.55 + depth * 0.65).toFixed(3)}) rotate(${(a * 40).toFixed(1)}deg)`;
          el.style.zIndex = depth > 0.5 ? "30" : "10";
          el.style.opacity = depth > 0.5 ? "1" : "0.75";
        });
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [inView, reduceMotion, speed]);

  const splash = () => setSplashKey((k) => k + 1);

  const replay = () => {
    setEntryKey((k) => k + 1);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(splash, reduceMotion ? 0 : 520);
  };

  return (
    <div ref={wrapRef} className="overflow-hidden rounded-2xl border border-white/12 bg-[#101216]">
      <div
        ref={stageRef}
        data-demo-stage
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          const nx = ((e.clientX - r.left) / r.width - 0.5) * 2;
          const ny = ((e.clientY - r.top) / r.height - 0.5) * 2;
          if (tiltRef.current) tiltRef.current.style.transform = `rotate(${(nx * 9).toFixed(2)}deg) translate(${(nx * 14).toFixed(1)}px, ${(ny * 8).toFixed(1)}px)`;
        }}
        onPointerLeave={() => {
          if (tiltRef.current) tiltRef.current.style.transform = "rotate(0deg)";
        }}
        className="relative h-[400px] select-none overflow-hidden sm:h-[470px]"
        style={{ background: `radial-gradient(circle at 50% 42%, ${f.bg1}, ${f.bg2})`, transition: "background 0.6s ease", color: f.ink }}
      >
        <p className="absolute left-5 top-5 z-40 font-mono text-[10px] uppercase tracking-[0.22em] opacity-70">Lumo Sparkling · fictional product study</p>

        {/* Headline word behind the product */}
        <p className="pointer-events-none absolute left-[5%] top-[14%] z-[5] font-display text-[clamp(3rem,13vw,8.5rem)] font-extrabold leading-none tracking-[-0.05em]">
          {f.words[0]}
        </p>
        {/* Headline word in front of the product */}
        <p className="pointer-events-none absolute bottom-[9%] right-[5%] z-[25] font-display text-[clamp(3rem,13vw,8.5rem)] font-extrabold leading-none tracking-[-0.05em]">
          {f.words[1]}
        </p>

        {/* Orbiting ingredient pieces */}
        {Array.from({ length: BITS }).map((_, i) => (
          <span
            key={i}
            ref={(el) => {
              bitRefs.current[i] = el;
            }}
            className="pointer-events-none absolute left-1/2 top-1/2 block"
            style={{ transition: "opacity 0.3s" }}
          >
            <svg width="46" height="46" viewBox="0 0 46 46" aria-hidden="true">
              {i % 3 === 0 && (
                <>
                  <circle cx="23" cy="23" r="20" fill={f.bit} />
                  <circle cx="23" cy="23" r="14" fill="none" stroke={f.bit2} strokeWidth="2" />
                  {[0, 60, 120].map((deg) => (
                    <line key={deg} x1="9" y1="23" x2="37" y2="23" stroke={f.bit2} strokeWidth="1.5" transform={`rotate(${deg} 23 23)`} />
                  ))}
                </>
              )}
              {i % 3 === 1 && (
                <>
                  <circle cx="23" cy="24" r="15" fill={f.bit2} />
                  <circle cx="18" cy="19" r="4" fill="#ffffff" opacity="0.45" />
                </>
              )}
              {i % 3 === 2 && <path d="M6 30 C10 8, 34 6, 40 12 C38 32, 20 42, 6 30 Z" fill={f.bit} stroke={f.bit2} strokeWidth="1.5" />}
            </svg>
          </span>
        ))}

        {/* Product */}
        <div className="absolute left-1/2 top-1/2 z-20 -translate-x-1/2 -translate-y-1/2">
          <div ref={tiltRef} style={{ transition: "transform 0.25s ease-out" }}>
            <motion.div
              key={entryKey}
              initial={entryKey === 0 || reduceMotion ? false : { y: -360, rotate: -14, opacity: 0 }}
              animate={{ y: 0, rotate: 0, opacity: 1 }}
              transition={{ type: "spring", stiffness: 120, damping: 13 }}
            >
              <motion.button
                type="button"
                onClick={splash}
                aria-label="Splash the product"
                animate={active ? { y: [0, -14, 0] } : { y: 0 }}
                transition={active ? { duration: 3.6, repeat: Infinity, ease: "easeInOut" } : { duration: 0.2 }}
                className="block cursor-pointer"
              >
                <svg viewBox="0 0 160 300" className="h-[250px] w-auto drop-shadow-[0_28px_30px_rgba(0,0,0,0.28)] sm:h-[300px]" aria-hidden="true">
                  <rect x="20" y="30" width="120" height="244" rx="24" fill={f.can} style={{ transition: "fill 0.5s" }} />
                  <rect x="104" y="30" width="36" height="244" rx="20" fill={f.canDark} opacity="0.5" />
                  <ellipse cx="80" cy="32" rx="58" ry="11" fill="#f4f4f2" />
                  <ellipse cx="80" cy="32" rx="44" ry="7" fill="#cfd2d6" />
                  <rect x="20" y="112" width="120" height="96" fill="#FFF8EC" />
                  <text x="80" y="160" textAnchor="middle" fontSize="30" fontWeight="800" fill={f.ink} style={{ fontFamily: "var(--font-manrope), sans-serif", letterSpacing: "-1px" }}>
                    LUMO
                  </text>
                  <text x="80" y="184" textAnchor="middle" fontSize="10" fontWeight="700" fill={f.can} style={{ fontFamily: "var(--font-jetbrains), monospace", letterSpacing: "3px" }}>
                    {f.name.toUpperCase()}
                  </text>
                  <rect x="33" y="46" width="13" height="212" rx="6.5" fill="#ffffff" opacity="0.35" />
                </svg>
              </motion.button>
            </motion.div>
          </div>
        </div>

        {/* Splash droplets */}
        {splashKey > 0 && (
          <div key={splashKey} className="pointer-events-none absolute left-1/2 top-1/2 z-40">
            {Array.from({ length: 16 }).map((_, i) => {
              const a = (i / 16) * Math.PI * 2;
              const d = 120 + (i % 4) * 34;
              return (
                <motion.span
                  key={i}
                  initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
                  animate={{ x: Math.cos(a) * d, y: Math.sin(a) * d * 0.8, opacity: 0, scale: 0.3 }}
                  transition={{ duration: reduceMotion ? 0.01 : 0.9, ease: "easeOut" }}
                  className="absolute h-3 w-3 rounded-full"
                  style={{ background: i % 2 ? f.bit : f.bit2 }}
                />
              );
            })}
          </div>
        )}

        <p className="absolute bottom-4 left-5 z-40 text-[11px] font-medium opacity-70">Move to tilt · click the can to splash</p>
      </div>

      <DemoToolbar
        onReplay={replay}
        onReset={() => {
          if (timerRef.current) clearTimeout(timerRef.current);
          setFlavorIdx(0);
          setSpeed(1);
          setSplashKey(0);
          tRef.current = 0;
        }}
      >
        {FLAVORS.map((fl, i) => (
          <button key={fl.name} type="button" onClick={() => setFlavorIdx(i)} className={flavorIdx === i ? DEMO_PILL_ACTIVE : DEMO_PILL}>
            {fl.name}
          </button>
        ))}
        <label className="flex items-center gap-2">
          Orbit
          <input type="range" min="0.3" max="2.5" step="0.1" value={speed} onChange={(e) => setSpeed(Number(e.target.value))} className="w-16 accent-[#cbae6e]" aria-label="Orbit speed" />
        </label>
        <button type="button" onClick={splash} className={DEMO_PILL}>
          <Droplets className="mr-1 inline h-3.5 w-3.5" /> Splash
        </button>
      </DemoToolbar>
    </div>
  );
}
