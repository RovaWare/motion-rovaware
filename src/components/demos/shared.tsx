"use client";

import { useEffect, useRef, useState } from "react";
import { RotateCcw, Repeat } from "lucide-react";

export function useInViewActive<T extends HTMLElement = HTMLDivElement>(threshold = 0.05) {
  const ref = useRef<T | null>(null);
  const [inView, setInView] = useState(true);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => setInView(entries[0]?.isIntersecting ?? true),
      { threshold }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);

  return { ref, inView };
}

export function DemoToolbar({
  onReplay,
  onReset,
  children,
  note,
}: {
  onReplay: () => void;
  onReset: () => void;
  children?: React.ReactNode;
  note?: string;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 bg-[#121419] px-4 py-3.5">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={onReplay}
          className="inline-flex items-center gap-1.5 rounded-full bg-gold px-4 py-2 text-xs font-bold text-black transition hover:bg-gold-soft"
        >
          <Repeat className="h-3.5 w-3.5" /> Replay
        </button>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-4 py-2 text-xs font-semibold text-cream transition hover:border-gold/40"
        >
          <RotateCcw className="h-3.5 w-3.5 text-gold" /> Reset
        </button>
      </div>
      {children && <div className="flex flex-wrap items-center gap-2.5 text-xs text-cream-muted">{children}</div>}
      {note && !children && <span className="text-[11px] text-cream-muted">{note}</span>}
    </div>
  );
}

export const DEMO_PILL = "rounded-full border border-white/12 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-cream-muted transition hover:text-cream";
export const DEMO_PILL_ACTIVE = "rounded-full border border-gold bg-gold/15 px-3 py-1.5 text-xs font-semibold text-gold";
