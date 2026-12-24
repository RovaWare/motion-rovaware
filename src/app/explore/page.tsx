import type { Metadata } from "next";
import { Suspense } from "react";
import DiscoveryView from "@/components/discovery/DiscoveryView";
import DiscoveryPageHeader from "@/components/discovery/PageHeader";
import { projects } from "@/data/projects";

export const metadata: Metadata = {
  title: "Explore Concept Websites & Motion",
  description: "Search and filter 42 original RovaWare Motion concept experiences by category, animation style, theme and design direction.",
};

export default function ExplorePage() {
  return (
    <>
      <DiscoveryPageHeader
        eyebrow="Explore"
        title="Every direction,"
        accentItalic="one filter away."
        description="Browse our complete catalog of original website, 3D, section and motion background concepts. Filter by category, motion style, theme or aesthetic — every filter works against real project data."
        chips={[`${projects.length} original concepts`, "Live interactive previews", "All clearly labeled concepts"]}
      />
      <Suspense fallback={<div className="container-rw py-24 text-center text-sm text-cream-muted">Loading filters…</div>}>
        <DiscoveryView />
      </Suspense>
    </>
  );
}
