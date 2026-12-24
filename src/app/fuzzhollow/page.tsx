import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export const metadata: Metadata = {
  title: "Fuzzhollow · Music studio",
  description: "Fuzzhollow is a music studio where you write it, record it and release it. Real-time WebGL2 190,000-strand interactive fur ring.",
};

export default function FuzzhollowPage() {
  return (
    <div className="fixed inset-0 z-[100] h-[100dvh] w-screen overflow-hidden bg-[#f4b6bc]">
      <iframe
        src="/fuzzhollow/index.html"
        title="Fuzzhollow · Music studio"
        className="h-full w-full border-0"
        allow="clipboard-write"
      />
      <Link
        href="/explore"
        className="fixed bottom-3 left-1/2 z-[110] inline-flex -translate-x-1/2 items-center gap-1.5 rounded-full border border-[#521a27]/20 bg-white/75 px-3.5 py-1.5 font-mono text-[11px] font-medium text-[#521a27] backdrop-blur-md transition hover:bg-white"
      >
        <ArrowLeft className="h-3 w-3" /> RovaWare Motion
      </Link>
    </div>
  );
}
