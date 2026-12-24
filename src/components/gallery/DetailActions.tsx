"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, Bookmark, Check, Play, Share2 } from "lucide-react";
import type { Project } from "@/data/projects";
import { useApp } from "@/components/providers/AppProviders";

export default function DetailActions({ project: p }: { project: Project }) {
  const { isSaved, toggleSaved } = useApp();
  const [copied, setCopied] = useState(false);
  const saved = isSaved(p.slug);

  const share = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try { await navigator.share({ title: `${p.title} — RovaWare Motion Concept`, url }); return; } catch { /* fallback */ }
    }
    try { await navigator.clipboard.writeText(url); } catch {
      const ta = document.createElement("textarea");
      ta.value = url;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  return (
    <div className="space-y-2.5">
      <Link href={`/start-a-project?reference=${p.slug}`} className="btn-gold flex w-full items-center justify-center gap-2 rounded-full px-5 py-3.5 text-xs font-bold">
        Request a Similar Website <ArrowUpRight className="h-4 w-4" />
      </Link>

      {p.demoRoute && (
        <Link href={p.demoRoute} className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-blue-600/40 bg-blue-600/10 px-5 py-3 text-xs font-bold text-gold transition hover:bg-gold hover:text-white">
          <Play className="h-3.5 w-3.5" /> Launch Live Motion Demo
        </Link>
      )}

      {/* Visit live website is only rendered when an actual verified URL exists */}
      {p.liveUrl ? (
        <a href={p.liveUrl} target="_blank" rel="noopener noreferrer" className="btn-ghost flex w-full items-center justify-center gap-2 rounded-full px-5 py-3 text-xs font-semibold">
          Visit live website <ArrowUpRight className="h-3.5 w-3.5" />
        </a>
      ) : (
        <p className="rounded-xl bg-slate-900/[0.03] px-3.5 py-3 text-center text-[11px] leading-relaxed text-cream-muted/85">
          Original fictional concept experience — there is no external live client URL. Use the interactive preview to explore the design.
        </p>
      )}

      <div className="grid grid-cols-2 gap-2.5 pt-1">
        <button
          type="button"
          onClick={() => toggleSaved(p.slug)}
          aria-pressed={saved}
          className={`inline-flex items-center justify-center gap-1.5 rounded-full border py-2.5 text-xs font-medium transition ${saved ? "border-blue-600/60 bg-blue-600/15 text-gold" : "border-slate-900/12 text-cream-muted hover:text-cream"}`}
        >
          <Bookmark className="h-3.5 w-3.5" fill={saved ? "currentColor" : "none"} /> {saved ? "Saved" : "Save"}
        </button>
        <button
          type="button"
          onClick={share}
          className="inline-flex items-center justify-center gap-1.5 rounded-full border border-slate-900/12 py-2.5 text-xs font-medium text-cream-muted transition hover:text-cream"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-gold" /> : <Share2 className="h-3.5 w-3.5" />} {copied ? "Link copied" : "Share"}
        </button>
      </div>
    </div>
  );
}
