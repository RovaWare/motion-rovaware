import type { Metadata } from "next";
import { Suspense } from "react";
import DiscoveryView from "@/components/discovery/DiscoveryView";
import DiscoveryPageHeader from "@/components/discovery/PageHeader";
import { projects } from "@/data/projects";

export const metadata: Metadata = {
  title: "Sections — Modular Website Sections",
  description: "Interactive hero, menu, pricing, story and dashboard sections designed by RovaWare Motion.",
};

export default function SectionsPage() {
  const count = projects.filter((p) => p.kind === "section").length;
  return (
    <>
      <DiscoveryPageHeader
        eyebrow="Sections"
        title="Great pages are built"
        accentItalic="section by section."
        description="Modular hero banners, tasting menus, pricing tiers, brand storytelling and KPI overview modules. Every section opens in a live interactive stage where you can click and test its states."
        chips={[`${count} focused section studies`, "Interactive states", "Mobile-ready layouts"]}
      />
      <div className="pt-10" />
      <Suspense fallback={<div className="container-rw py-24 text-center text-sm text-cream-muted">Loading sections…</div>}>
        <DiscoveryView defaultKind="section" />
      </Suspense>
    </>
  );
}
