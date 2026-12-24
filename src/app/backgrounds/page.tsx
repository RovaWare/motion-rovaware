import type { Metadata } from "next";
import { Suspense } from "react";
import DiscoveryView from "@/components/discovery/DiscoveryView";
import DiscoveryPageHeader from "@/components/discovery/PageHeader";
import { projects } from "@/data/projects";

export const metadata: Metadata = {
  title: "Motion Backgrounds — Live Ambient Backgrounds",
  description: "Original animated hero and section backgrounds rendered live on HTML5 Canvas with color and speed controls.",
};

export default function BackgroundsPage() {
  const count = projects.filter((p) => p.kind === "background").length;
  return (
    <>
      <DiscoveryPageHeader
        eyebrow="Backgrounds"
        title="Atmosphere behind"
        accentItalic="the message."
        description="Flowing gold silk, liquid chrome, smoked-glass prisms, warm paper contours and retro horizons — all rendered live in your browser with palette and speed controls, and ready for fullscreen."
        chips={[`${count} live Canvas backgrounds`, "3 colorways each", "Speed & pause controls"]}
      />
      <div className="pt-10" />
      <Suspense fallback={<div className="container-rw py-24 text-center text-sm text-cream-muted">Loading backgrounds…</div>}>
        <DiscoveryView defaultKind="background" />
      </Suspense>
    </>
  );
}
