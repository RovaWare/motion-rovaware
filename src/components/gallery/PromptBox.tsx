"use client";

import { useState } from "react";
import { Check, ChevronDown, ChevronUp, Copy, Sparkles } from "lucide-react";
import { PROMPTS_BY_SLUG } from "@/data/prompts";

export default function PromptBox({ slug }: { slug: string }) {
  const entry = PROMPTS_BY_SLUG[slug];
  const [copied, setCopied] = useState(false);
  const [expanded, setExpanded] = useState(false);

  if (!entry) return null;

  const copyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(entry.prompt);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = entry.prompt;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  return (
    <div className="mt-6 overflow-hidden rounded-3xl border border-slate-900/10 bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-900/[0.08] px-6 py-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-blue-600/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-blue-700">
              <Sparkles className="h-3 w-3" /> Ready-to-Use Prompt
            </span>
            <span className="rounded-full bg-emerald-600/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-emerald-700">
              Free Copy
            </span>
          </div>
          <h3 className="mt-1.5 font-display text-base font-semibold text-cream">
            {entry.title}
          </h3>
          <p className="mt-0.5 text-xs text-cream-muted">{entry.stack}</p>
        </div>

        <button
          type="button"
          onClick={copyPrompt}
          className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold transition ${
            copied
              ? "bg-emerald-600 text-white"
              : "bg-slate-900 text-white hover:bg-blue-700"
          }`}
        >
          {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? "Prompt Copied!" : "Copy Prompt"}
        </button>
      </div>

      <div className="relative bg-slate-950 px-6 py-5 text-slate-100">
        <pre
          className={`overflow-x-auto whitespace-pre-wrap font-mono text-[12px] leading-relaxed text-slate-200 transition-all ${
            expanded ? "max-h-none" : "max-h-56 overflow-y-hidden"
          }`}
        >
          {entry.prompt}
        </pre>

        {!expanded && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-slate-950 to-transparent" />
        )}
      </div>

      <div className="flex items-center justify-between border-t border-slate-900/[0.08] bg-slate-50 px-6 py-3">
        <p className="text-[11.5px] text-slate-500">{entry.summary}</p>
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          className="ml-4 inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-blue-700 hover:underline"
        >
          {expanded ? (
            <>
              Collapse <ChevronUp className="h-3.5 w-3.5" />
            </>
          ) : (
            <>
              Read full prompt <ChevronDown className="h-3.5 w-3.5" />
            </>
          )}
        </button>
      </div>
    </div>
  );
}
