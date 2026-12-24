"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Bookmark, Check, ChevronDown, Loader2, Minus, Plus, Send } from "lucide-react";
import { useApp } from "@/components/providers/AppProviders";
import { DemoToolbar } from "../shared";

export default function MicroInteractionsDemo() {
  const { reduceMotion } = useApp();
  const [magPos, setMagPos] = useState({ x: 0, y: 0 });
  const [tab, setTab] = useState(0);
  const [liked, setLiked] = useState(false);
  const [burstKey, setBurstKey] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuLabel, setMenuLabel] = useState("Choose category");
  const [toggled, setToggled] = useState(true);
  const [submitState, setSubmitState] = useState<"idle" | "loading" | "done">("idle");
  const [count, setCount] = useState(12);

  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  const clearTimers = () => { timersRef.current.forEach(clearTimeout); timersRef.current = []; };
  useEffect(() => () => clearTimers(), []);

  const later = (ms: number, fn: () => void) => {
    timersRef.current.push(setTimeout(fn, ms));
  };

  const triggerLike = (next?: boolean) => {
    setLiked(next !== undefined ? next : !liked);
    setBurstKey((k) => k + 1);
  };

  const runSubmit = () => {
    setSubmitState("loading");
    later(1200, () => {
      setSubmitState("done");
      later(1800, () => setSubmitState("idle"));
    });
  };

  const replayTour = () => {
    clearTimers();
    setTab(0); setMenuLabel("Choose category"); setToggled(true); setCount(12); setLiked(false);
    const d = (ms: number) => (reduceMotion ? 20 : ms);
    later(d(150), () => setTab(1));
    later(d(700), () => { setLiked(true); setBurstKey((k) => k + 1); });
    later(d(1250), () => setToggled(false));
    later(d(1700), () => { setTab(2); setCount(15); });
    later(d(2300), () => { setMenuOpen(true); });
    later(d(2800), () => { setMenuOpen(false); setMenuLabel("Motion Systems"); });
    later(d(3400), () => runSubmit());
  };

  const resetAll = () => {
    clearTimers();
    setMagPos({ x: 0, y: 0 });
    setTab(0); setLiked(false); setMenuOpen(false); setMenuLabel("Choose category");
    setToggled(true); setSubmitState("idle"); setCount(12);
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-white/12 bg-[#101216]">
      <div className="bg-[#F3F0E8] p-5 text-[#1A1916] sm:p-8">
        <div className="mx-auto grid max-w-4xl grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {/* Magnetic button */}
          <div className="flex flex-col items-center justify-center rounded-2xl border border-black/8 bg-white p-6">
            <motion.button
              type="button"
              animate={magPos}
              transition={{ type: "spring", stiffness: 320, damping: 18, mass: 0.6 }}
              onMouseMove={(e) => {
                const r = e.currentTarget.getBoundingClientRect();
                setMagPos({ x: (e.clientX - (r.left + r.width / 2)) * 0.38, y: (e.clientY - (r.top + r.height / 2)) * 0.38 });
              }}
              onMouseLeave={() => setMagPos({ x: 0, y: 0 })}
              onClick={() => { setMagPos({ x: 0, y: -12 }); setTimeout(() => setMagPos({ x: 0, y: 0 }), 220); }}
              className="rounded-full bg-[#18171A] px-7 py-3.5 text-xs font-bold text-[#F3F0E8] shadow-lg"
            >
              Magnetic Button
            </motion.button>
            <p className="mt-4 text-[11px] text-black/50">Moves with your cursor</p>
          </div>

          {/* Shared layout tabs */}
          <div className="flex flex-col items-center justify-center rounded-2xl border border-black/8 bg-white p-6">
            <div className="flex rounded-full bg-[#EEECE6] p-1">
              {["Design", "Motion", "Code"].map((t, i) => (
                <button key={t} type="button" onClick={() => setTab(i)} className={`relative rounded-full px-3.5 py-2 text-xs font-semibold ${tab === i ? "text-black" : "text-black/55"}`}>
                  {tab === i && <motion.span layoutId="micro-pill" className="absolute inset-0 rounded-full bg-[#CBAD6B]" transition={{ type: "spring", stiffness: 420, damping: 30 }} />}
                  <span className="relative z-10">{t}</span>
                </button>
              ))}
            </div>
            <motion.p key={tab} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="mt-4 font-display text-sm font-bold">
              {["Form & proportion", "Timing & easing", "Clean systems"][tab]}
            </motion.p>
          </div>

          {/* Like burst */}
          <div className="flex flex-col items-center justify-center rounded-2xl border border-black/8 bg-white p-6">
            <div className="relative">
              <button
                type="button"
                onClick={() => triggerLike()}
                aria-pressed={liked}
                className={`flex items-center gap-2 rounded-full px-5 py-3 text-xs font-bold transition-colors ${liked ? "bg-[#CBAD6B] text-black" : "bg-[#EEECE6] text-black"}`}
              >
                <Bookmark className="h-4 w-4" fill={liked ? "currentColor" : "none"} /> {liked ? "Saved" : "Save this"} ({liked ? 1 : 0})
              </button>
              {burstKey > 0 && (
                <div key={burstKey} className="pointer-events-none absolute left-1/2 top-1/2">
                  {Array.from({ length: 10 }).map((_, i) => {
                    const angle = (i / 10) * Math.PI * 2;
                    return (
                      <motion.span
                        key={i}
                        initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
                        animate={{ x: Math.cos(angle) * 64, y: Math.sin(angle) * 64, opacity: 0, scale: 0.3 }}
                        transition={{ duration: 0.7, ease: "easeOut" }}
                        className="absolute h-2 w-2 rounded-full bg-[#B78E3C]"
                      />
                    );
                  })}
                </div>
              )}
            </div>
            <p className="mt-4 text-[11px] text-black/50">Particle burst feedback</p>
          </div>

          {/* Morph menu */}
          <div className="relative flex flex-col items-center justify-center rounded-2xl border border-black/8 bg-white p-6">
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-expanded={menuOpen}
              className="flex items-center gap-3 rounded-xl border border-black/12 bg-[#F7F5F0] px-4 py-2.5 text-xs font-semibold"
            >
              {menuLabel}
              <motion.span animate={{ rotate: menuOpen ? 180 : 0 }}><ChevronDown className="h-3.5 w-3.5" /></motion.span>
            </button>
            <AnimatePresence>
              {menuOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -8, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.96 }}
                  className="absolute top-[86px] z-30 w-48 rounded-xl border border-black/10 bg-[#1B1C20] p-1.5 text-cream shadow-xl"
                >
                  {["Motion Systems", "3D Experiences", "Brand Websites"].map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => { setMenuLabel(opt); setMenuOpen(false); }}
                      className="block w-full rounded-lg px-3 py-2 text-left text-xs transition hover:bg-white/10"
                    >
                      {opt}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
            <p className="mt-4 text-[11px] text-black/50">Stateful dropdown selector</p>
          </div>

          {/* Elastic switch */}
          <div className="flex flex-col items-center justify-center rounded-2xl border border-black/8 bg-white p-6">
            <button
              type="button"
              onClick={() => setToggled((t) => !t)}
              aria-pressed={toggled}
              className={`flex h-12 w-22 items-center rounded-full p-1.5 transition-colors ${toggled ? "bg-[#CBAD6B]" : "bg-[#DDDAD2]"}`}
              style={{ width: 84 }}
            >
              <motion.span
                layout
                transition={{ type: "spring", stiffness: 520, damping: 28 }}
                className={`block h-9 w-9 rounded-full bg-white shadow ${toggled ? "ml-auto" : "ml-0"}`}
              />
            </button>
            <p className="mt-4 text-xs font-semibold">{toggled ? "Motion enabled" : "Motion paused"}</p>
          </div>

          {/* Async button + stepper */}
          <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-black/8 bg-white p-5 sm:col-span-2 lg:col-span-1">
            <button
              type="button"
              disabled={submitState === "loading"}
              onClick={runSubmit}
              className={`flex min-w-[168px] items-center justify-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold transition ${
                submitState === "done" ? "bg-emerald-700 text-white" : "bg-[#CBAD6B] text-black"
              }`}
            >
              {submitState === "loading" ? (<><Loader2 className="h-3.5 w-3.5 animate-spin" /> Sending…</>) : submitState === "done" ? (<><Check className="h-3.5 w-3.5" /> Delivered</>) : (<><Send className="h-3.5 w-3.5" /> Send brief</>)}
            </button>
            <div className="flex items-center gap-3 rounded-full bg-[#F3F0E8] px-2 py-1">
              <button type="button" onClick={() => setCount((c) => Math.max(0, c - 1))} aria-label="Decrease counter" className="rounded-full p-1.5 hover:bg-black/8"><Minus className="h-3.5 w-3.5" /></button>
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span key={count} initial={{ y: 14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -14, opacity: 0 }} transition={{ duration: 0.2 }} className="w-7 text-center font-mono text-sm font-bold">
                  {count}
                </motion.span>
              </AnimatePresence>
              <button type="button" onClick={() => setCount((c) => c + 1)} aria-label="Increase counter" className="rounded-full p-1.5 hover:bg-black/8"><Plus className="h-3.5 w-3.5" /></button>
            </div>
          </div>
        </div>
      </div>

      <DemoToolbar onReplay={replayTour} onReset={resetAll}>
        <span>Replay runs an automatic tour across all seven controls.</span>
      </DemoToolbar>
    </div>
  );
}
