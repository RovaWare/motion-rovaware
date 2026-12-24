"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useApp } from "@/components/providers/AppProviders";
import { DEMO_PILL, DEMO_PILL_ACTIVE, DemoToolbar, useInViewActive } from "../shared";

interface Drip {
  x: number;
  y: number;
  r: number;
  speed: number;
  wait: number;
}

interface Extra {
  x: number;
  y: number;
  vy: number;
  active: boolean;
}

const FLAVORS = [
  { name: "Berry", bg: "#ffe4ec", goo: "#d81b60", ink: "#5a0b2a" },
  { name: "Caramel", bg: "#fbeeda", goo: "#c7772c", ink: "#4a2a0c" },
  { name: "Mint", bg: "#e3f7ef", goo: "#1fa37f", ink: "#0b3d30" },
];

const VB_W = 1000;
const VB_H = 470;
const DRIP_X = [70, 170, 275, 380, 480, 585, 690, 790, 900];
const EXTRAS = 4;

function makeDrips(staggered: boolean): Drip[] {
  return DRIP_X.map((x, i) => ({
    x,
    y: staggered ? 60 : 60 + ((i * 137) % 300),
    r: 20 + ((i * 7) % 16),
    speed: 0.55 + ((i * 5) % 9) / 10,
    wait: staggered ? i * 14 : 0,
  }));
}

export default function GooeyMeltDemo() {
  const [flavorIdx, setFlavorIdx] = useState(0);
  const [flow, setFlow] = useState(1);
  const fid = `goo-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const { ref: wrapRef, inView } = useInViewActive<HTMLDivElement>();
  const svgRef = useRef<SVGSVGElement | null>(null);
  const headRefs = useRef<(SVGCircleElement | null)[]>([]);
  const stemRefs = useRef<(SVGRectElement | null)[]>([]);
  const extraRefs = useRef<(SVGCircleElement | null)[]>([]);
  const blobRef = useRef<SVGCircleElement | null>(null);
  const drips = useRef<Drip[]>(makeDrips(false));
  const extras = useRef<Extra[]>(Array.from({ length: EXTRAS }, () => ({ x: 0, y: -200, vy: 0, active: false })));
  const pointer = useRef({ x: VB_W / 2, y: -120, hover: false });
  const flowRef = useRef(flow);
  flowRef.current = flow;
  const { reduceMotion } = useApp();
  const f = FLAVORS[flavorIdx];

  useEffect(() => {
    let raf = 0;
    const blob = { x: VB_W / 2, y: -120 };
    const loop = () => {
      if (inView) {
        const visc = flowRef.current;
        drips.current.forEach((d, i) => {
          if (!reduceMotion) {
            if (d.wait > 0) d.wait -= visc;
            else d.y += d.speed * visc * (d.y < 200 ? 0.6 : 1.6);
            if (d.y > VB_H + 10) {
              d.y = 60;
              d.wait = 40 + Math.random() * 160;
              d.speed = 0.5 + Math.random() * 0.9;
              d.r = 20 + Math.random() * 16;
            }
          }
          const head = headRefs.current[i];
          const stem = stemRefs.current[i];
          const radius = d.y < 200 ? d.r : d.r * Math.max(0.55, 1 - (d.y - 200) / 600);
          const stemLen = d.y < 230 ? d.y - 40 : Math.max(0, 190 * (1 - (d.y - 230) / 90));
          if (head) {
            head.setAttribute("cx", String(d.x));
            head.setAttribute("cy", d.y.toFixed(1));
            head.setAttribute("r", radius.toFixed(1));
          }
          if (stem) {
            stem.setAttribute("x", (d.x - d.r * 0.32).toFixed(1));
            stem.setAttribute("width", (d.r * 0.64).toFixed(1));
            stem.setAttribute("height", Math.max(0, stemLen).toFixed(1));
          }
        });

        extras.current.forEach((e, i) => {
          if (e.active && !reduceMotion) {
            e.vy += 0.28 * visc;
            e.y += e.vy;
            if (e.y > VB_H + 40) e.active = false;
          }
          const el = extraRefs.current[i];
          if (el) {
            el.setAttribute("cx", e.x.toFixed(1));
            el.setAttribute("cy", (e.active ? e.y : -200).toFixed(1));
          }
        });

        const tx = pointer.current.hover ? pointer.current.x : VB_W / 2;
        const ty = pointer.current.hover ? pointer.current.y : -120;
        blob.x += (tx - blob.x) * 0.15;
        blob.y += (ty - blob.y) * 0.15;
        if (blobRef.current) {
          blobRef.current.setAttribute("cx", blob.x.toFixed(1));
          blobRef.current.setAttribute("cy", blob.y.toFixed(1));
        }
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [inView, reduceMotion]);

  const toSvgPoint = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    const ctm = svg?.getScreenCTM();
    if (!svg || !ctm) return { x: VB_W / 2, y: 120 };
    const pt = svg.createSVGPoint();
    pt.x = clientX;
    pt.y = clientY;
    const p = pt.matrixTransform(ctm.inverse());
    return { x: p.x, y: p.y };
  };

  const drop = (x: number, y: number) => {
    const slot = extras.current.find((e) => !e.active) ?? extras.current[0];
    slot.x = x;
    slot.y = y;
    slot.vy = 1;
    slot.active = true;
  };

  return (
    <div ref={wrapRef} className="overflow-hidden rounded-2xl border border-white/12 bg-[#101216]">
      <div
        data-demo-stage
        onPointerMove={(e) => {
          const p = toSvgPoint(e.clientX, e.clientY);
          pointer.current = { x: p.x, y: p.y, hover: true };
        }}
        onPointerLeave={() => {
          pointer.current.hover = false;
        }}
        onPointerDown={(e) => {
          const p = toSvgPoint(e.clientX, e.clientY);
          drop(p.x, p.y);
        }}
        className="relative h-[400px] cursor-pointer overflow-hidden sm:h-[470px]"
        style={{ background: f.bg, color: f.ink, transition: "background 0.5s ease" }}
      >
        <p className="pointer-events-none absolute inset-x-0 top-[26%] text-center font-display text-[clamp(5rem,24vw,15rem)] font-extrabold leading-none tracking-[-0.06em] opacity-10">MELT</p>

        <svg ref={svgRef} viewBox={`0 0 ${VB_W} ${VB_H}`} preserveAspectRatio="xMidYMin slice" className="absolute inset-0 h-full w-full" role="img" aria-label="Gooey melting drips that merge with a blob following the pointer">
          <defs>
            <filter id={fid} x="-10%" y="-10%" width="120%" height="120%">
              <feGaussianBlur in="SourceGraphic" stdDeviation="12" result="blur" />
              <feColorMatrix in="blur" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -10" />
            </filter>
          </defs>
          <g filter={`url(#${fid})`} fill={f.goo} style={{ transition: "fill 0.5s ease" }}>
            <rect x="-30" y="-30" width={VB_W + 60} height="105" />
            <rect x="-30" y={VB_H - 42} width={VB_W + 60} height="90" />
            {DRIP_X.map((x, i) => (
              <g key={x}>
                <rect ref={(el) => { stemRefs.current[i] = el; }} x={x - 8} y="40" width="16" height="0" rx="6" />
                <circle ref={(el) => { headRefs.current[i] = el; }} cx={x} cy="60" r="22" />
              </g>
            ))}
            {Array.from({ length: EXTRAS }).map((_, i) => (
              <circle key={i} ref={(el) => { extraRefs.current[i] = el; }} cx="0" cy="-200" r="26" />
            ))}
            <circle ref={blobRef} cx={VB_W / 2} cy="-120" r="46" />
          </g>
          <ellipse cx="170" cy="30" rx="70" ry="8" fill="#ffffff" opacity="0.28" />
          <ellipse cx="640" cy="24" rx="110" ry="7" fill="#ffffff" opacity="0.2" />
        </svg>

        <div className="pointer-events-none absolute left-5 top-[38%] z-10 max-w-[230px]">
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] opacity-75">Gooey filter · {f.name}</p>
          <p className="mt-1.5 font-display text-2xl font-extrabold leading-tight tracking-[-0.03em] sm:text-3xl">Shapes that melt into each other.</p>
          <p className="mt-1.5 text-xs opacity-75">Move to drag a blob through the drips. Click to let a drop fall.</p>
        </div>
      </div>

      <DemoToolbar
        onReplay={() => {
          drips.current = makeDrips(true);
          extras.current.forEach((e) => {
            e.active = false;
          });
        }}
        onReset={() => {
          drips.current = makeDrips(false);
          extras.current.forEach((e) => {
            e.active = false;
          });
          setFlavorIdx(0);
          setFlow(1);
        }}
      >
        {FLAVORS.map((fl, i) => (
          <button key={fl.name} type="button" onClick={() => setFlavorIdx(i)} className={flavorIdx === i ? DEMO_PILL_ACTIVE : DEMO_PILL}>
            {fl.name}
          </button>
        ))}
        <label className="flex items-center gap-2">
          Flow
          <input type="range" min="0.4" max="2.2" step="0.1" value={flow} onChange={(e) => setFlow(Number(e.target.value))} className="w-16 accent-[#cbae6e]" aria-label="Drip flow speed" />
        </label>
        <button type="button" onClick={() => drop(120 + Math.random() * 760, 70)} className={DEMO_PILL}>
          Drop
        </button>
      </DemoToolbar>
    </div>
  );
}
