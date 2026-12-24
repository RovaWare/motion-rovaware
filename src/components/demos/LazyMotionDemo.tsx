"use client";

import React from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { getDemoBySlug } from "@/data/demos";

function DemoLoader() {
  return (
    <div className="flex h-[380px] w-full flex-col items-center justify-center rounded-2xl border border-white/10 bg-[#111319] text-center sm:h-[450px]">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-gold/25 border-t-gold" />
      <p className="mt-4 text-xs font-medium text-white/70">Preparing interactive stage…</p>
    </div>
  );
}

// Each dynamic import becomes its own async chunk so only the chosen demo loads.
const registry: Record<string, React.ComponentType> = {
  "orbital-sculpture": dynamic(() => import("./three/OrbitalSculptureDemo"), { ssr: false, loading: DemoLoader }),
  "kinetic-type": dynamic(() => import("./dom/KineticTypeDemo"), { ssr: false, loading: DemoLoader }),
  "scroll-trigger": dynamic(() => import("./dom/ScrollTriggerDemo"), { ssr: false, loading: DemoLoader }),
  "parallax-depth": dynamic(() => import("./dom/ParallaxDemo"), { ssr: false, loading: DemoLoader }),
  "hover-cards": dynamic(() => import("./dom/HoverCardsDemo"), { ssr: false, loading: DemoLoader }),
  "custom-cursor": dynamic(() => import("./dom/CustomCursorDemo"), { ssr: false, loading: DemoLoader }),
  "page-transitions": dynamic(() => import("./dom/PageTransitionsDemo"), { ssr: false, loading: DemoLoader }),
  "svg-drawing": dynamic(() => import("./dom/SvgDrawingDemo"), { ssr: false, loading: DemoLoader }),
  "liquid-ripple": dynamic(() => import("./three/LiquidRippleDemo"), { ssr: false, loading: DemoLoader }),
  "product-showcase": dynamic(() => import("./three/ProductShowcaseDemo"), { ssr: false, loading: DemoLoader }),
  "webgl-visual": dynamic(() => import("./three/WebglVisualDemo"), { ssr: false, loading: DemoLoader }),
  "micro-interactions": dynamic(() => import("./dom/MicroInteractionsDemo"), { ssr: false, loading: DemoLoader }),
  "gallery-flythrough": dynamic(() => import("./three/GalleryFlythroughDemo"), { ssr: false, loading: DemoLoader }),
  "floating-product": dynamic(() => import("./dom/FloatingProductDemo"), { ssr: false, loading: DemoLoader }),
  "petal-fall": dynamic(() => import("./dom/PetalFallDemo"), { ssr: false, loading: DemoLoader }),
  "masked-type": dynamic(() => import("./dom/MaskedTypeDemo"), { ssr: false, loading: DemoLoader }),
  "orbit-carousel": dynamic(() => import("./dom/OrbitCarouselDemo"), { ssr: false, loading: DemoLoader }),
  "soft-halo": dynamic(() => import("./dom/SoftHaloDemo"), { ssr: false, loading: DemoLoader }),
  "spiral-scrub": dynamic(() => import("./dom/SpiralScrubDemo"), { ssr: false, loading: DemoLoader }),
  "video-background": dynamic(() => import("./dom/VideoBackgroundDemo"), { ssr: false, loading: DemoLoader }),
  "illustrated-scene": dynamic(() => import("./dom/IllustratedSceneDemo"), { ssr: false, loading: DemoLoader }),
  "lantern-glow": dynamic(() => import("./dom/LanternGlowDemo"), { ssr: false, loading: DemoLoader }),
  "retro-marquee": dynamic(() => import("./dom/RetroMarqueeDemo"), { ssr: false, loading: DemoLoader }),
  "gooey-melt": dynamic(() => import("./dom/GooeyMeltDemo"), { ssr: false, loading: DemoLoader }),
};

class DemoErrorBoundary extends React.Component<
  { fallbackPoster: string; title: string; children: React.ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (this.state.failed) {
      return (
        <div className="relative h-[380px] w-full overflow-hidden rounded-2xl border border-white/10 bg-black sm:h-[450px]">
          <Image src={this.props.fallbackPoster} alt={this.props.title} fill className="object-cover opacity-80" />
          <div className="absolute inset-x-0 bottom-0 bg-black/80 p-4 text-xs text-cream">
            WebGL is unavailable in this browser or device context. Showing the concept artwork poster instead.
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function LazyMotionDemo({ slug }: { slug: string }) {
  const Component = registry[slug];
  const meta = getDemoBySlug(slug);
  if (!Component) {
    return <div className="rounded-2xl border border-white/10 p-8 text-center text-sm text-cream-muted">Demo not found.</div>;
  }
  return (
    <DemoErrorBoundary key={slug} fallbackPoster={meta?.poster || "/images/previews/orbital-objects-lab-thumb.webp"} title={meta?.title || "Motion demo"}>
      <div className="rw-dark-stage"><Component /></div>
    </DemoErrorBoundary>
  );
}
