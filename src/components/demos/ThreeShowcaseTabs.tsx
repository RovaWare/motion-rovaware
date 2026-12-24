"use client";

import Image from "next/image";
import { useState } from "react";
import { Play, Zap } from "lucide-react";
import LazyMotionDemo from "./LazyMotionDemo";

const SCENES = [
  { slug: "orbital-sculpture", label: "Chrome Sculpture", title: "Liquid Chrome Object Lab", poster: "/images/previews/orbital-objects-lab-thumb.webp", desc: "Drag to orbit, switch geometric forms and inspect four metallic PBR materials." },
  { slug: "product-showcase", label: "Exploded Watch", title: "Exploded Timepiece Studio", poster: "/images/previews/halcyon-audio-launch-thumb.webp", desc: "Separate crystal, bezel, dial, mechanical movement and case with a live slider." },
  { slug: "gallery-flythrough", label: "Gallery Flythrough", title: "Scroll-Driven Gallery Flythrough", poster: "/images/demos/gallery-flythrough.webp", desc: "Scroll to move a camera through a procedural hall of arches, panels and sculptures." },
  { slug: "liquid-ripple", label: "Liquid Shader", title: "Molten Gold GLSL Liquid", poster: "/images/previews/gold-thread-studio-reel-thumb.webp", desc: "Custom fragment shader fluid with pointer-driven ripple impulses." },
  { slug: "webgl-visual", label: "Particle Nebula", title: "12,000-Particle Nebula", poster: "/images/previews/nebula-pavilion-thumb.webp", desc: "GPU vertex-shader morphing between sphere, wave, helix and torus formations." },
];

export const THREE_SCENE_COUNT = SCENES.length;

export default function ThreeShowcaseTabs() {
  const [idx, setIdx] = useState(0);
  const [launched, setLaunched] = useState(false);
  const scene = SCENES[idx];

  return (
    <div className="rounded-3xl border border-slate-900/10 bg-white p-4 sm:p-7">
      <div className="flex flex-wrap gap-2">
        {SCENES.map((s, i) => (
          <button
            key={s.slug}
            type="button"
            onClick={() => setIdx(i)}
            aria-pressed={idx === i}
            className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
              idx === i ? "bg-gold text-white" : "border border-slate-900/12 text-cream-muted hover:text-cream"
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      <div className="mt-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-cream sm:text-3xl">{scene.title}</h2>
          <p className="mt-1 text-sm text-cream-muted">{scene.desc}</p>
        </div>
        <p className="font-mono text-[10px] uppercase tracking-wider text-cream-muted/70">Lazy-loaded Three.js · 1 scene at a time</p>
      </div>

      <div className="mt-6">
        {launched ? (
          <LazyMotionDemo key={scene.slug} slug={scene.slug} />
        ) : (
          <div className="relative aspect-[16/10] max-h-[520px] w-full overflow-hidden rounded-2xl border border-slate-900/10 bg-black">
            <Image src={scene.poster} alt={scene.title} fill priority sizes="(max-width: 1200px) 100vw, 1280px" className="object-cover opacity-85" />
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/40 p-6 text-center backdrop-blur-[2px]">
              <button type="button" onClick={() => setLaunched(true)} className="btn-gold inline-flex items-center gap-2.5 rounded-full px-7 py-4 text-sm font-bold shadow-2xl">
                <Zap className="h-4 w-4" /> Launch Interactive 3D Scene
              </button>
              <p className="mt-3 flex items-center gap-1.5 text-xs text-white/80">
                <Play className="h-3 w-3" /> Loaded on demand — zero heavy 3D bundles before you click
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
