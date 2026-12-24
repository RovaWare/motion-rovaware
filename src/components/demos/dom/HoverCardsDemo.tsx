"use client";

import { useState } from "react";
import Image from "next/image";
import { motion, useMotionTemplate, useMotionValue, useSpring, useTransform } from "framer-motion";
import { DEMO_PILL, DEMO_PILL_ACTIVE, DemoToolbar } from "../shared";

const ITEMS = [
  { title: "Aurelia Suite", tag: "Architecture", detail: "Travertine walls, coastal light and slow mornings.", img: "/images/media/re-3-sm.webp" },
  { title: "Ember Tasting", tag: "Gastronomy", detail: "Wood-fired seasonal plates in twelve courses.", img: "/images/media/food-1-sm.webp" },
  { title: "Nocturne Form", tag: "Photography", detail: "Monochrome portraits sculpted with hard light.", img: "/images/media/fash-3-sm.webp" },
  { title: "Silent Cabin", tag: "Travel", detail: "Nordic timber lodges beneath snow-covered peaks.", img: "/images/media/travel-3-sm.webp" },
];

const THEMES = [
  { name: "Graphite", bg: "#14161B", fg: "#F3F0E8", accent: "#CBAD6B" },
  { name: "Warm Paper", bg: "#F1ECE2", fg: "#1D1B17", accent: "#B0643B" },
  { name: "Forest", bg: "#14201B", fg: "#EDF3EE", accent: "#B5C58E" },
];

function TiltCard({ item, theme, pinned, onTogglePin, index }: {
  item: (typeof ITEMS)[number];
  theme: (typeof THEMES)[number];
  pinned: boolean;
  onTogglePin: () => void;
  index: number;
}) {
  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);
  const px = useMotionValue(120);
  const py = useMotionValue(120);

  const sx = useSpring(mx, { stiffness: 240, damping: 22 });
  const sy = useSpring(my, { stiffness: 240, damping: 22 });
  const rotateX = useTransform(sy, [0, 1], [11, -11]);
  const rotateY = useTransform(sx, [0, 1], [-11, 11]);
  const glare = useMotionTemplate`radial-gradient(circle at ${px}px ${py}px, rgba(255,255,255,0.22), rgba(255,255,255,0) 55%)`;

  return (
    <motion.button
      type="button"
      onClick={onTogglePin}
      initial={{ opacity: 0, y: 36 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      onMouseMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        const nx = (e.clientX - r.left) / r.width;
        const ny = (e.clientY - r.top) / r.height;
        mx.set(nx); my.set(ny);
        px.set(nx * r.width); py.set(ny * r.height);
      }}
      onMouseLeave={() => { mx.set(0.5); my.set(0.5); }}
      style={{ rotateX: pinned ? 0 : rotateX, rotateY: pinned ? 0 : rotateY, transformStyle: "preserve-3d", background: theme.bg, color: theme.fg, borderColor: pinned ? theme.accent : "rgba(255,255,255,0.12)" }}
      className="group relative flex flex-col overflow-hidden rounded-2xl border p-3 text-left shadow-xl"
      aria-pressed={pinned}
    >
      <motion.div style={{ background: glare }} className="pointer-events-none absolute inset-0 z-10 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl">
        <Image src={item.img} alt={item.title} fill sizes="(max-width: 768px) 45vw, 260px" className="object-cover transition-transform duration-500 group-hover:scale-108" />
      </div>
      <div className="mt-3 px-1 pb-1">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[10px] uppercase tracking-wider" style={{ color: theme.accent }}>{item.tag}</span>
          <span className="text-[10px]" style={{ opacity: 0.55 }}>{pinned ? "Pinned" : "Click to pin"}</span>
        </div>
        <p className="mt-1.5 font-display text-lg font-bold">{item.title}</p>
        <p className="mt-1 text-xs leading-relaxed" style={{ opacity: 0.65 }}>{item.detail}</p>
      </div>
    </motion.button>
  );
}

export default function HoverCardsDemo() {
  const [themeIdx, setThemeIdx] = useState(0);
  const [pinned, setPinned] = useState<number | null>(null);
  const [animKey, setAnimKey] = useState(0);
  const theme = THEMES[themeIdx];

  return (
    <div className="overflow-hidden rounded-2xl border border-white/12 bg-[#101216]">
      <div className="min-h-[380px] px-5 py-8 sm:px-8" style={{ background: `linear-gradient(180deg, ${theme.bg}, #0E1013 160%)` }}>
        <div className="mb-6 flex items-center justify-between font-mono text-xs uppercase tracking-widest text-cream-muted">
          <span>3D Tilt + Spotlight</span>
          <span>Click any card to pin its state</span>
        </div>
        <div key={animKey} className="mx-auto grid max-w-5xl grid-cols-2 gap-4 sm:grid-cols-4" style={{ perspective: 1200 }}>
          {ITEMS.map((it, i) => (
            <TiltCard
              key={it.title}
              item={it}
              theme={theme}
              index={i}
              pinned={pinned === i}
              onTogglePin={() => setPinned(pinned === i ? null : i)}
            />
          ))}
        </div>
      </div>

      <DemoToolbar onReplay={() => { setPinned(null); setAnimKey((k) => k + 1); }} onReset={() => { setThemeIdx(0); setPinned(null); setAnimKey((k) => k + 1); }}>
        {THEMES.map((t, i) => (
          <button key={t.name} type="button" onClick={() => setThemeIdx(i)} className={themeIdx === i ? DEMO_PILL_ACTIVE : DEMO_PILL}>
            {t.name}
          </button>
        ))}
      </DemoToolbar>
    </div>
  );
}
