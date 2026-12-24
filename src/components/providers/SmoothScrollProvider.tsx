"use client";

import { useEffect } from "react";
import Lenis from "lenis";

export default function SmoothScrollProvider({ children, disabled }: { children: React.ReactNode; disabled: boolean }) {
  useEffect(() => {
    if (disabled) return;

    const lenis = new Lenis({
      duration: 1.1,
      smoothWheel: true,
      touchMultiplier: 1.1,
      wheelMultiplier: 0.95,
    });

    let gsapModule: typeof import("gsap").default | null = null;
    let stModule: { ScrollTrigger: { update: () => void } } | null = null;
    let rafCb: ((time: number) => void) | null = null;
    let cancelled = false;

    Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(([gsapMod, stMod]) => {
      if (cancelled) return;
      gsapModule = gsapMod.default;
      stModule = stMod as unknown as { ScrollTrigger: { update: () => void } };
      gsapModule.registerPlugin(stModule.ScrollTrigger as never);
      lenis.on("scroll", stModule.ScrollTrigger.update);
      rafCb = (time: number) => lenis.raf(time * 1000);
      gsapModule.ticker.add(rafCb);
      gsapModule.ticker.lagSmoothing(0);
    });

    const onLock = (e: Event) => {
      const locked = Boolean((e as CustomEvent<boolean>).detail);
      if (locked) lenis.stop();
      else lenis.start();
    };
    window.addEventListener("rw-scroll-lock", onLock);

    return () => {
      cancelled = true;
      window.removeEventListener("rw-scroll-lock", onLock);
      if (gsapModule && rafCb) gsapModule.ticker.remove(rafCb);
      lenis.destroy();
    };
  }, [disabled]);

  return <>{children}</>;
}
