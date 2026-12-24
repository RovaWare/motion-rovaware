import type { Metadata } from "next";
import { Suspense } from "react";
import DiscoveryView from "@/components/discovery/DiscoveryView";
import DiscoveryPageHeader from "@/components/discovery/PageHeader";
import { projects } from "@/data/projects";

export const metadata: Metadata = {
  title: "Websites — Curated Website Concepts",
  description: "Explore premium website and landing page concepts across real estate, fashion, finance, hospitality, SaaS and more.",
};

export default function WebsitesPage() {
  const count = projects.filter((p) => p.kind === "website").length;
  return (
    <>
      <DiscoveryPageHeader
        eyebrow="Websites"
        title="Websites designed to"
        accentItalic="be remembered."
        description="Flagship websites, landing pages and dashboards imagined with editorial typography and purposeful motion. Open any concept for a live interactive preview, device switcher and fullscreen mode."
        chips={[`${count} website concepts`, "Desktop / Tablet / Mobile preview", "14 industries"]}
      />
      <div className="pt-10" />
      <Suspense fallback={<div className="container-rw py-24 text-center text-sm text-cream-muted">Loading websites…</div>}>
        <DiscoveryView defaultKind="website" />
      </Suspense>
    </>
  );
}
