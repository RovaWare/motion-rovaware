"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { useApp } from "@/components/providers/AppProviders";
import { DEMO_PILL, DEMO_PILL_ACTIVE, DemoToolbar, useInViewActive } from "../shared";

const VIDEO_SRC = "/videos/ink-ambient.mp4";

const TINTS = [
  { name: "Graphite", overlay: "linear-gradient(180deg, rgba(8,9,12,0.5), rgba(8,9,12,0.82))" },
  { name: "Indigo", overlay: "linear-gradient(160deg, rgba(37,99,235,0.55), rgba(8,10,16,0.86))" },
  { name: "Warm", overlay: "linear-gradient(160deg, rgba(190,120,60,0.5), rgba(20,12,8,0.86))" },
  { name: "Clean", overlay: "linear-gradient(180deg, rgba(0,0,0,0.12), rgba(0,0,0,0.5))" },
];

export default function VideoBackgroundDemo() {
  const [tintIdx, setTintIdx] = useState(0);
  const [rate, setRate] = useState(1);
  const [centered, setCentered] = useState(true);
  const [wantPlay, setWantPlay] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const { ref: wrapRef, inView } = useInViewActive<HTMLDivElement>();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const { reduceMotion } = useApp();

  // Reduced-motion visitors start paused and opt in with the Play button.
  useEffect(() => {
    if (reduceMotion) setWantPlay(false);
  }, [reduceMotion]);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    if (wantPlay && inView && !failed) {
      v.play().catch(() => setWantPlay(false));
    } else {
      v.pause();
    }
  }, [wantPlay, inView, failed]);

  useEffect(() => {
    if (videoRef.current) videoRef.current.playbackRate = rate;
  }, [rate, ready]);

  return (
    <div ref={wrapRef} className="overflow-hidden rounded-2xl border border-white/12 bg-[#101216]">
      <div
        data-demo-stage
        className="relative h-[400px] overflow-hidden bg-[#0b0c10] bg-cover bg-center text-white sm:h-[470px]"
        style={{ backgroundImage: "url(/images/demos/video-background-still.webp)" }}
      >
        <video
          ref={videoRef}
          src={VIDEO_SRC}
          muted
          loop
          playsInline
          preload="none"
          aria-hidden="true"
          tabIndex={-1}
          onCanPlay={() => setReady(true)}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          onError={() => setFailed(true)}
          onTimeUpdate={(e) => {
            const v = e.currentTarget;
            if (v.duration) setElapsed(v.currentTime / v.duration);
          }}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${ready ? "opacity-100" : "opacity-0"}`}
        />
        <div className="absolute inset-0 transition-[background] duration-500" style={{ background: TINTS[tintIdx].overlay }} />

        <div className="absolute inset-x-5 top-5 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.22em] text-white/75">
          <span>Video background hero</span>
          <span>{failed ? "Footage unavailable" : !ready && wantPlay ? "Loading footage…" : isPlaying ? "Playing · muted loop" : "Paused"}</span>
        </div>

        <div className={`absolute inset-x-5 top-1/2 -translate-y-1/2 sm:inset-x-10 ${centered ? "text-center" : "text-left"}`}>
          <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-white/70">Atmosphere first</p>
          <h3 className={`mt-3 font-display text-4xl font-extrabold leading-[0.98] tracking-[-0.045em] sm:text-6xl ${centered ? "mx-auto max-w-3xl" : "max-w-xl"}`}>
            Let the footage{" "}
            <span className="font-serif-display font-normal italic">set the pace.</span>
          </h3>
          <p className={`mt-4 text-sm text-white/75 ${centered ? "mx-auto max-w-md" : "max-w-sm"}`}>
            A muted, looping background film with a legibility overlay, lazy loading and a visible pause control.
          </p>
          <button
            type="button"
            onClick={() => setWantPlay((v) => !v)}
            disabled={failed}
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-bold text-black transition hover:bg-white/90 disabled:opacity-50"
          >
            {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            {isPlaying ? "Pause background" : "Play background"}
          </button>
        </div>

        <p className="absolute bottom-4 left-5 text-[10px] text-white/55">Stock footage: Engin Akyurt / Pexels (Pexels License)</p>
        <div className="absolute inset-x-0 bottom-0 h-1 bg-white/10">
          <div className="h-full bg-white/70" style={{ width: `${elapsed * 100}%` }} />
        </div>
      </div>

      <DemoToolbar
        onReplay={() => {
          const v = videoRef.current;
          if (v) v.currentTime = 0;
          setElapsed(0);
          setWantPlay(true);
        }}
        onReset={() => {
          const v = videoRef.current;
          if (v) v.currentTime = 0;
          setElapsed(0);
          setTintIdx(0);
          setRate(1);
          setCentered(true);
          setWantPlay(!reduceMotion);
        }}
      >
        {TINTS.map((t, i) => (
          <button key={t.name} type="button" onClick={() => setTintIdx(i)} className={tintIdx === i ? DEMO_PILL_ACTIVE : DEMO_PILL}>
            {t.name}
          </button>
        ))}
        <label className="flex items-center gap-2">
          Speed
          <input type="range" min="0.5" max="1.5" step="0.1" value={rate} onChange={(e) => setRate(Number(e.target.value))} className="w-16 accent-[#cbae6e]" aria-label="Video playback speed" />
        </label>
        <button type="button" onClick={() => setCentered((v) => !v)} className={DEMO_PILL}>
          Layout: {centered ? "Centre" : "Left"}
        </button>
      </DemoToolbar>
    </div>
  );
}
