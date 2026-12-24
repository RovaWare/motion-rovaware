"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Moon, Sun } from "lucide-react";
import { useApp } from "@/components/providers/AppProviders";
import { DEMO_PILL, DEMO_PILL_ACTIVE, DemoToolbar, useInViewActive } from "../shared";

const DAY = {
  skyTop: "#bfe3ff", skyBottom: "#fff3d6", orb: "#ffcf5c", hillBack: "#9ccf9a", hillFront: "#6fb37a", ground: "#e9d8b4",
  kiosk: "#fff7ea", awningA: "#e4572e", awningB: "#fff7ea", trim: "#2b2a33", glass: "#bfe3ff", tree: "#3f8f5f", trunk: "#7a4f32", cloud: "#ffffff",
};
const NIGHT = {
  skyTop: "#141a3a", skyBottom: "#3a2f5e", orb: "#f4f1de", hillBack: "#27365c", hillFront: "#1c2a48", ground: "#2a2a45",
  kiosk: "#3b3a5c", awningA: "#c44b2b", awningB: "#4a4870", trim: "#f4f1de", glass: "#ffd97a", tree: "#1f4d45", trunk: "#3d2a22", cloud: "#5b5f8f",
};

const STARS = [
  [60, 60], [140, 110], [220, 50], [310, 90], [390, 40], [470, 120], [540, 60], [700, 50], [750, 130], [90, 170], [260, 150], [430, 180], [680, 190],
];
const LIGHTS = [258, 300, 342, 384, 426, 462];

export default function IllustratedSceneDemo() {
  const [night, setNight] = useState(false);
  const [wind, setWind] = useState(1);
  const [replayKey, setReplayKey] = useState(0);
  const { ref: wrapRef, inView } = useInViewActive<HTMLDivElement>();
  const { reduceMotion } = useApp();
  const c = night ? NIGHT : DAY;

  const time = useRef(0);
  const nightRef = useRef(night);
  nightRef.current = night;
  const pointer = useRef({ x: 0, y: 0 });
  const cloudRefs = useRef<(SVGGElement | null)[]>([]);
  const layerRefs = useRef<(SVGGElement | null)[]>([]);
  const steamRefs = useRef<(SVGPathElement | null)[]>([]);
  const spokeRefs = useRef<(SVGGElement | null)[]>([]);
  const lightRefs = useRef<(SVGCircleElement | null)[]>([]);
  const canopyRef = useRef<SVGGElement | null>(null);
  const birdsRef = useRef<SVGGElement | null>(null);

  useEffect(() => {
    let raf = 0;
    const cur = { x: 0, y: 0 };
    const loop = () => {
      if (inView) {
        if (!reduceMotion) time.current += 0.016 * wind;
        const t = time.current;

        cloudRefs.current.forEach((g, i) => {
          if (!g) return;
          const x = ((t * (12 + i * 6) + i * 330) % 1040) - 180;
          g.setAttribute("transform", `translate(${x.toFixed(1)} ${58 + i * 40})`);
        });
        canopyRef.current?.setAttribute("transform", `rotate(${(Math.sin(t * 1.4) * 3).toFixed(2)} 560 332)`);
        steamRefs.current.forEach((p, i) => {
          if (!p) return;
          const ph = (t * 0.55 + i * 0.5) % 1;
          p.setAttribute("transform", `translate(0 ${(-ph * 18).toFixed(1)})`);
          p.setAttribute("opacity", (1 - ph).toFixed(2));
        });
        spokeRefs.current.forEach((g, i) => {
          if (g) g.setAttribute("transform", `rotate(${((t * 40) % 360).toFixed(1)} ${i === 0 ? 130 : 196} 398)`);
        });
        lightRefs.current.forEach((l, i) => {
          if (l) l.setAttribute("opacity", nightRef.current ? (0.65 + 0.35 * Math.sin(t * 3 + i * 1.3)).toFixed(2) : "0.4");
        });
        if (birdsRef.current) {
          const bx = ((t * 34) % 1100) - 150;
          birdsRef.current.setAttribute("transform", `translate(${bx.toFixed(1)} ${(128 + Math.sin(t * 2) * 8).toFixed(1)})`);
        }

        cur.x += (pointer.current.x - cur.x) * 0.08;
        cur.y += (pointer.current.y - cur.y) * 0.08;
        layerRefs.current.forEach((g, i) => {
          if (g) g.setAttribute("transform", `translate(${(-cur.x * (i + 1) * 5).toFixed(1)} ${(-cur.y * (i + 1) * 2.5).toFixed(1)})`);
        });
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [inView, reduceMotion, wind]);

  const enter = (delay: number) => ({
    initial: replayKey === 0 || reduceMotion ? false : { opacity: 0, y: 26 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] },
  });

  return (
    <div ref={wrapRef} className="overflow-hidden rounded-2xl border border-white/12 bg-[#101216]">
      <div
        data-demo-stage
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          pointer.current = { x: ((e.clientX - r.left) / r.width - 0.5) * 2, y: ((e.clientY - r.top) / r.height - 0.5) * 2 };
        }}
        onPointerLeave={() => {
          pointer.current = { x: 0, y: 0 };
        }}
        className="relative h-[400px] overflow-hidden sm:h-[470px]"
        style={{ background: c.skyBottom }}
      >
        <svg
          key={replayKey}
          viewBox="0 0 800 480"
          preserveAspectRatio="xMidYMax slice"
          className="absolute inset-0 h-full w-full [&_*]:transition-[fill,stroke,stop-color] [&_*]:duration-700"
          role="img"
          aria-label="Animated flat illustration of a small hillside kiosk with clouds, a tree and a bicycle"
        >
          <defs>
            <linearGradient id="ill-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={c.skyTop} />
              <stop offset="100%" stopColor={c.skyBottom} />
            </linearGradient>
          </defs>
          <rect x="-40" y="-40" width="880" height="560" fill="url(#ill-sky)" />

          {/* Sky layer */}
          <g ref={(g) => { layerRefs.current[0] = g; }}>
            {STARS.map(([x, y], i) => (
              <circle key={i} cx={x} cy={y} r={i % 3 === 0 ? 2.2 : 1.4} fill="#fff8d6" style={{ opacity: night ? 0.9 : 0, transition: "opacity 0.7s" }} />
            ))}
            <g onClick={() => setNight((n) => !n)} className="cursor-pointer">
              <circle cx="640" cy="104" r="46" fill={c.orb} />
              <g style={{ opacity: night ? 1 : 0, transition: "opacity 0.7s" }}>
                <circle cx="626" cy="92" r="8" fill="#d9d5bd" />
                <circle cx="654" cy="118" r="11" fill="#d9d5bd" />
                <circle cx="652" cy="86" r="5" fill="#d9d5bd" />
              </g>
            </g>
            {[0, 1, 2].map((i) => (
              <g key={i} ref={(g) => { cloudRefs.current[i] = g; }}>
                <ellipse cx="0" cy="0" rx="46" ry="18" fill={c.cloud} />
                <ellipse cx="30" cy="-12" rx="30" ry="18" fill={c.cloud} />
                <ellipse cx="-28" cy="-8" rx="24" ry="14" fill={c.cloud} />
              </g>
            ))}
            <g ref={birdsRef} style={{ opacity: night ? 0 : 1, transition: "opacity 0.7s" }}>
              <path d="M0 0 q7 -9 14 0 q7 -9 14 0" fill="none" stroke={c.trim} strokeWidth="2.4" strokeLinecap="round" />
              <path d="M40 16 q5 -7 10 0 q5 -7 10 0" fill="none" stroke={c.trim} strokeWidth="2" strokeLinecap="round" />
            </g>
          </g>

          {/* Hills */}
          <motion.g {...enter(0)}>
            <g ref={(g) => { layerRefs.current[1] = g; }}>
              <path d="M-40 330 C120 250 260 270 400 310 C540 350 660 260 840 300 L840 520 L-40 520 Z" fill={c.hillBack} />
            </g>
          </motion.g>
          <motion.g {...enter(0.12)}>
            <g ref={(g) => { layerRefs.current[2] = g; }}>
              <path d="M-40 380 C160 320 300 360 460 372 C620 384 700 340 840 360 L840 520 L-40 520 Z" fill={c.hillFront} />
            </g>
          </motion.g>

          {/* Foreground */}
          <motion.g {...enter(0.26)}>
            <g ref={(g) => { layerRefs.current[3] = g; }}>
              <rect x="-40" y="414" width="880" height="110" fill={c.ground} />

              {/* Tree */}
              <rect x="552" y="332" width="16" height="86" rx="4" fill={c.trunk} />
              <g ref={canopyRef}>
                <circle cx="560" cy="290" r="46" fill={c.tree} />
                <circle cx="528" cy="318" r="34" fill={c.tree} />
                <circle cx="594" cy="316" r="36" fill={c.tree} />
              </g>

              {/* Kiosk */}
              <rect x="260" y="276" width="200" height="142" rx="6" fill={c.kiosk} stroke={c.trim} strokeWidth="3" />
              <rect x="282" y="306" width="92" height="62" rx="4" fill={c.glass} stroke={c.trim} strokeWidth="3" />
              <rect x="274" y="368" width="108" height="9" rx="3" fill={c.trim} />
              <rect x="396" y="320" width="46" height="98" rx="4" fill={c.awningA} stroke={c.trim} strokeWidth="3" />
              <circle cx="432" cy="372" r="3.5" fill={c.trim} />
              {Array.from({ length: 8 }).map((_, i) => (
                <g key={i}>
                  <rect x={246 + i * 28.5} y="248" width="28.5" height="30" fill={i % 2 === 0 ? c.awningA : c.awningB} />
                  <circle cx={246 + i * 28.5 + 14.25} cy="278" r="14.25" fill={i % 2 === 0 ? c.awningA : c.awningB} />
                </g>
              ))}
              <rect x="246" y="244" width="228" height="6" rx="2" fill={c.trim} />

              {/* Sign with steaming cup */}
              <circle cx="360" cy="214" r="24" fill={c.kiosk} stroke={c.trim} strokeWidth="3" />
              <path d="M348 212 h20 v8 a8 8 0 0 1 -8 8 h-4 a8 8 0 0 1 -8 -8 Z" fill={c.awningA} />
              <path d="M368 214 h3 a4 4 0 0 1 0 8 h-3" fill="none" stroke={c.awningA} strokeWidth="2.4" />
              {[354, 362].map((x, i) => (
                <path key={x} ref={(p) => { steamRefs.current[i] = p; }} d={`M${x} 208 q-4 -5 0 -9 q4 -4 0 -9`} fill="none" stroke={c.trim} strokeWidth="2" strokeLinecap="round" />
              ))}

              {/* String lights */}
              <path d="M246 244 Q360 232 474 244" fill="none" stroke={c.trim} strokeWidth="1.6" />
              {LIGHTS.map((x, i) => (
                <circle key={x} ref={(l) => { lightRefs.current[i] = l; }} cx={x} cy={241 - Math.sin(((x - 246) / 228) * Math.PI) * 6 + 5} r="4.5" fill="#ffd97a" />
              ))}

              {/* Bicycle */}
              {[130, 196].map((cx, i) => (
                <g key={cx}>
                  <circle cx={cx} cy="398" r="24" fill="none" stroke={c.trim} strokeWidth="4" />
                  <g ref={(g) => { spokeRefs.current[i] = g; }}>
                    <line x1={cx - 22} y1="398" x2={cx + 22} y2="398" stroke={c.trim} strokeWidth="1.4" />
                    <line x1={cx} y1="376" x2={cx} y2="420" stroke={c.trim} strokeWidth="1.4" />
                  </g>
                </g>
              ))}
              <path d="M130 398 L156 366 L186 366 L196 398 M156 366 L170 398 L130 398 M186 366 L180 352 L192 352 M152 366 L148 356 L160 356" fill="none" stroke={c.awningA} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
            </g>
          </motion.g>
        </svg>

        <div className="pointer-events-none absolute left-5 top-5 rounded-full bg-black/45 px-3 py-1 font-mono text-[10px] uppercase tracking-widest text-white backdrop-blur">
          Illustrated scene · {night ? "Night" : "Day"}
        </div>
        <p className="pointer-events-none absolute bottom-4 left-5 rounded-full bg-black/45 px-3 py-1 text-[11px] text-white backdrop-blur">Click the {night ? "moon" : "sun"} to change the time of day</p>
      </div>

      <DemoToolbar
        onReplay={() => {
          time.current = 0;
          setReplayKey((k) => k + 1);
        }}
        onReset={() => {
          time.current = 0;
          setNight(false);
          setWind(1);
          setReplayKey(0);
        }}
      >
        <button type="button" onClick={() => setNight(false)} className={!night ? DEMO_PILL_ACTIVE : DEMO_PILL}>
          <Sun className="mr-1 inline h-3.5 w-3.5" /> Day
        </button>
        <button type="button" onClick={() => setNight(true)} className={night ? DEMO_PILL_ACTIVE : DEMO_PILL}>
          <Moon className="mr-1 inline h-3.5 w-3.5" /> Night
        </button>
        <label className="flex items-center gap-2">
          Wind
          <input type="range" min="0.2" max="3" step="0.1" value={wind} onChange={(e) => setWind(Number(e.target.value))} className="w-16 accent-[#cbae6e]" aria-label="Wind speed" />
        </label>
      </DemoToolbar>
    </div>
  );
}
