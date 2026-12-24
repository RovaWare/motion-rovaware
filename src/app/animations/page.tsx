import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import AnimationsGallery from "@/components/demos/AnimationsGallery";
import DiscoveryPageHeader from "@/components/discovery/PageHeader";
import { MOTION_DEMOS } from "@/data/demos";

const DEMO_COUNT = MOTION_DEMOS.length;
const NEW_COUNT = MOTION_DEMOS.filter((d) => d.isNew).length;

export const metadata: Metadata = {
  title: `Live Motion Lab — ${DEMO_COUNT} Interactive Motion Experiences`,
  description: `Try ${DEMO_COUNT} working motion demos live: 3D objects, kinetic and masked typography, scroll-scrubbed sequences, video backgrounds, particles, liquid shaders, custom cursors and micro-interactions.`,
};

const LINKED_FILTERS = [
  { label: "Scroll Animation", desc: "Scroll-driven stories & pinned reveals" },
  { label: "Typography", desc: "Kinetic headlines & editorial type" },
  { label: "3D", desc: "WebGL & spatial concepts" },
  { label: "Parallax", desc: "Depth-layered journeys" },
  { label: "Cinematic", desc: "Filmic hero compositions" },
  { label: "Minimal", desc: "Calm, restrained interfaces" },
];

export default function AnimationsPage() {
  return (
    <>
      <DiscoveryPageHeader
        eyebrow="Live Motion Lab"
        title="Don't just watch motion."
        accentItalic="Play with it."
        description={`${DEMO_COUNT} original, fully working interactive motion demos built with GSAP, ScrollTrigger, Three.js, React Three Fiber, Framer Motion, Canvas, SVG and custom shaders. Each one has independent Replay and Reset controls.`}
        chips={[`${DEMO_COUNT} live interactive demos`, `${NEW_COUNT} new in this release`, "Replay & Reset on every demo"]}
      />

      <div className="pt-10" />
      <AnimationsGallery />

      <section className="border-t border-slate-900/[0.07] bg-white py-20">
        <div className="container-rw">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow text-gold">From Lab to Layout</p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-cream sm:text-4xl">See these motions inside real concepts</h2>
            </div>
            <Link href="/explore" className="inline-flex items-center gap-1.5 text-sm font-semibold text-gold hover:underline">
              Explore all concepts <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid-cols-1 mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {LINKED_FILTERS.map((f) => (
              <Link
                key={f.label}
                href={`/explore?motion=${encodeURIComponent(f.label)}`}
                className="group flex items-center justify-between rounded-2xl border border-slate-900/10 bg-graphite p-6 transition hover:border-blue-600/40"
              >
                <div>
                  <p className="font-display text-lg font-semibold text-cream group-hover:text-gold">{f.label}</p>
                  <p className="mt-1 text-xs text-cream-muted">{f.desc}</p>
                </div>
                <ArrowUpRight className="h-5 w-5 text-cream-muted transition group-hover:text-gold" />
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
