import type { Metadata } from "next";
import { Suspense } from "react";
import DiscoveryView from "@/components/discovery/DiscoveryView";
import DiscoveryPageHeader from "@/components/discovery/PageHeader";
import ThreeShowcaseTabs from "@/components/demos/ThreeShowcaseTabs";
import { projects } from "@/data/projects";

export const metadata: Metadata = {
  title: "3D Experiences & WebGL Websites",
  description: "Explore 3D website concepts and launch real-time Three.js & React Three Fiber demos — liquid chrome sculptures, exploded products, shaders and GPU particles.",
};

export default function ThreeDExperiencesPage() {
  const tagged = projects.filter((p) => p.animationTypes.includes("3D")).length;
  return (
    <>
      <DiscoveryPageHeader
        eyebrow="3D Experiences"
        title="Dimension, rendered"
        accentItalic="in real time."
        description="Websites that step off the flat canvas into WebGL, shaders, particles and product configurators. Launch any live 3D lab below — each scene is lazy-loaded on demand."
        chips={[`${tagged} 3D-tagged concepts`, "Five live WebGL labs", "Lazy-loaded Three.js"]}
      />

      <div className="container-rw pt-10">
        <ThreeShowcaseTabs />
      </div>

      <div className="pt-12" />
      <Suspense fallback={<div className="container-rw py-24 text-center text-sm text-cream-muted">Loading 3D concepts…</div>}>
        <DiscoveryView defaultMotion="3D" />
      </Suspense>
    </>
  );
}
