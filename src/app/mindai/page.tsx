import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export const metadata: Metadata = {
  title: "MindAI — Where Your Mind Meets the Impossible",
  description: "MindAI is a new way to interact with technology — a cognitive system with mouse-scrub 3D video interaction.",
};

export default function MindAIPage() {
  return (
    <div className="fixed inset-0 z-[100] h-[100dvh] w-screen overflow-hidden bg-[#F6EAF2]">
      <iframe
        src="/mindai/index.html"
        title="MindAI — Where Your Mind Meets the Impossible"
        className="h-full w-full border-0"
      />
      <Link
        href="/explore"
        className="fixed bottom-3 left-1/2 z-[110] inline-flex -translate-x-1/2 items-center gap-1.5 rounded-full border border-black/15 bg-white/75 px-3.5 py-1.5 font-mono text-[11px] font-medium text-black backdrop-blur-md transition hover:bg-white"
      >
        <ArrowLeft className="h-3 w-3" /> RovaWare Motion
      </Link>
    </div>
  );
}
