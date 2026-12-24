"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Maximize2, Moon, Monitor, RotateCcw, Smartphone, Sun, Tablet, X } from "lucide-react";
import type { Project } from "@/data/projects";
import { useBodyScrollLock } from "@/components/providers/AppProviders";
import LiveConceptSite from "./LiveConceptSite";
import LiveBackgroundStage from "./LiveBackgroundStage";

const LIVE_EMBED_MAP: Record<string, string> = {
  fuzzhollow: "/fuzzhollow/index.html",
  mindai: "/mindai/index.html",
  "vibrant-wellness": "/vibrant-wellness",
  aurai: "/aurai",
};

export default function InteractiveSiteFrame({
  project: p,
  inlineHeightClass = "h-[460px] sm:h-[600px]",
}: {
  project: Project;
  inlineHeightClass?: string;
}) {
  const isBg = p.kind === "background";
  const liveEmbedUrl = LIVE_EMBED_MAP[p.slug];
  const [tab, setTab] = useState<"live" | "image">("live");
  const [device, setDevice] = useState<"desktop" | "tablet" | "mobile">("desktop");
  const [altTheme, setAltTheme] = useState(false);
  const [replayKey, setReplayKey] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);

  useBodyScrollLock(fullscreen);

  useEffect(() => {
    if (!fullscreen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setFullscreen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [fullscreen]);

  const renderControls = () => (
    <div className="flex flex-wrap items-center justify-between gap-2.5">
      <div className="flex flex-wrap items-center gap-1.5 rounded-full border border-slate-900/10 bg-slate-900/[0.045] p-1">
        <button
          type="button"
          onClick={() => setTab("live")}
          className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${tab === "live" ? "bg-gold text-white" : "text-cream-muted hover:text-cream"}`}
        >
          {isBg ? "Live Canvas" : "Live Site Preview"}
        </button>
        <button
          type="button"
          onClick={() => setTab("image")}
          className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${tab === "image" ? "bg-gold text-white" : "text-cream-muted hover:text-cream"}`}
        >
          Screenshot
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {tab === "live" && (
          <div className="flex items-center gap-0.5 rounded-full border border-slate-900/10 bg-slate-900/[0.045] p-1" aria-label="Preview viewport size">
            {([
              { id: "desktop", label: "Desktop", icon: Monitor },
              { id: "tablet", label: "Tablet", icon: Tablet },
              { id: "mobile", label: "Mobile", icon: Smartphone },
            ] as const).map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => setDevice(d.id)}
                aria-label={`${d.label} preview`}
                aria-pressed={device === d.id}
                title={d.label}
                className={`rounded-full p-1.5 transition ${device === d.id ? "bg-slate-900/15 text-gold" : "text-cream-muted hover:text-cream"}`}
              >
                <d.icon className="h-3.5 w-3.5" />
              </button>
            ))}
          </div>
        )}
        {!isBg && !liveEmbedUrl && tab === "live" && (
          <button
            type="button"
            onClick={() => setAltTheme((v) => !v)}
            title="Toggle preview light/dark mood"
            aria-label="Toggle preview light or dark mood"
            className="inline-flex items-center gap-1 rounded-full border border-slate-900/10 bg-slate-900/[0.045] px-2.5 py-2 text-xs text-cream-muted transition hover:text-cream"
          >
            {altTheme ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5" />}
          </button>
        )}
        <button
          type="button"
          onClick={() => { setTab("live"); setReplayKey((k) => k + 1); }}
          className="inline-flex items-center gap-1.5 rounded-full border border-slate-900/10 bg-slate-900/[0.045] px-3 py-2 text-xs text-cream-muted transition hover:text-cream"
        >
          <RotateCcw className="h-3.5 w-3.5" /> Replay
        </button>
        <button
          type="button"
          onClick={() => setFullscreen(true)}
          className="inline-flex items-center gap-1.5 rounded-full border border-slate-900/10 bg-slate-900/[0.045] px-3 py-2 text-xs text-cream transition hover:border-blue-600/40"
        >
          <Maximize2 className="h-3.5 w-3.5 text-gold" /> Fullscreen
        </button>
      </div>
    </div>
  );

  const renderStage = (isFull: boolean) => {
    if (tab === "image") {
      return (
        <div className={`w-full overflow-hidden rounded-2xl border border-slate-900/10 bg-black ${isFull ? "flex-1 overflow-y-auto" : inlineHeightClass} overflow-y-auto`} data-lenis-prevent>
          <Image
            src={p.previewImage}
            alt={`${p.title} full website screenshot concept`}
            width={1600}
            height={1000}
            sizes="(max-width: 768px) 100vw, 1280px"
            className="h-auto w-full object-contain"
            priority={isFull}
          />
        </div>
      );
    }

    const maxW = device === "mobile" ? "max-w-[390px]" : device === "tablet" ? "max-w-[800px]" : "max-w-full";

    return (
      <div className={`w-full overflow-hidden rounded-2xl border border-slate-900/10 bg-white ${isFull ? "min-h-0 flex-1" : inlineHeightClass} ${liveEmbedUrl ? "" : "overflow-y-auto"}`} data-lenis-prevent>
        <div className={`mx-auto h-full w-full transition-all duration-300 ${maxW}`}>
          {liveEmbedUrl ? (
            <iframe
              key={`embed-${p.slug}-${replayKey}`}
              src={liveEmbedUrl}
              title={`${p.title} live interactive preview`}
              className="h-full w-full border-0"
              allow="autoplay; clipboard-write"
            />
          ) : p.kind === "background" ? (
            <LiveBackgroundStage
              key={`bg-${replayKey}-${device}`}
              backgroundStyle={p.backgroundStyle}
              poster={p.previewImage}
              className={isFull ? "h-full min-h-[420px]" : inlineHeightClass.replace("sm:", "sm:")}
            />
          ) : (
            <LiveConceptSite key={`site-${replayKey}`} project={p} narrow={device === "mobile"} altTheme={altTheme} />
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-3">
      {renderControls()}
      {renderStage(false)}
      <p className="text-[11px] text-cream-muted/80">
        {isBg
          ? "Live background rendered on HTML5 Canvas. Customize colors and speed directly in the toolbar, or open Fullscreen."
          : liveEmbedUrl
          ? "Live interactive experience running directly inside the preview frame — interact with it here, switch Desktop/Tablet/Mobile, Replay, or open Fullscreen."
          : "Interactive concept preview rendered live from RovaWare Motion component templates — click navigation, cards, swatches and CTAs inside the preview."}
      </p>

      {fullscreen && (
        <div className="fixed inset-0 z-[95] flex flex-col bg-white p-3 sm:p-5" role="dialog" aria-modal="true" aria-label={`${p.title} fullscreen preview`}>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <h3 className="font-display text-sm font-bold text-cream sm:text-base">{p.title}</h3>
              <span className="hidden rounded-full bg-blue-600/15 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-gold sm:inline">
                Concept Experience
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Link
                href={`/start-a-project?reference=${p.slug}`}
                className="btn-gold hidden items-center gap-1 rounded-full px-4 py-2 text-xs font-bold sm:inline-flex"
              >
                Request Similar <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
              <button
                type="button"
                aria-label="Close fullscreen preview"
                onClick={() => setFullscreen(false)}
                className="inline-flex items-center gap-2 rounded-full border border-slate-900/15 bg-slate-900/[0.05] px-4 py-2 text-xs font-semibold text-cream hover:border-blue-600/50"
              >
                Close <X className="h-4 w-4" />
              </button>
            </div>
          </div>
          {renderControls()}
          <div className="mt-3 flex min-h-0 flex-1">{renderStage(true)}</div>
        </div>
      )}
    </div>
  );
}
