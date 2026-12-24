import { projects, type Project } from "./projects";

export interface Collection {
  slug: string;
  title: string;
  kicker: string;
  description: string;
  curatorNote: string;
  accent: string;
  slugs: string[];
}

export const COLLECTIONS: Collection[] = [
  {
    slug: "best-3d-websites",
    title: "Best 3D & WebGL2",
    kicker: "Collection 01 · WebGL2 & Spatial",
    description: "Real-time GPU hair simulation and interactive 3D hero concepts with copy-ready prompts.",
    curatorNote: "Selected for real-time responsiveness, visual restraint, and tactile cursor physics.",
    accent: "#e23a5f",
    slugs: ["fuzzhollow", "mindai"],
  },
  {
    slug: "cinematic-experiences",
    title: "Cinematic Video Heroes",
    kicker: "Collection 02 · Motion & Glass",
    description: "Full-bleed looping video heroes, seek-gated mouse scrubbing, and liquid-glass UI overlays.",
    curatorNote: "Every hero pairs smooth video pacing with minimal, razor-sharp typography.",
    accent: "#10b981",
    slugs: ["vibrant-wellness", "aurai", "mindai"],
  },
  {
    slug: "minimal-websites",
    title: "Minimal & Editorial",
    kicker: "Collection 03 · Restraint & Space",
    description: "Editorial proportion systems, soft surfaces, and calm typography.",
    curatorNote: "Clean hierarchies designed to let motion and imagery carry the story.",
    accent: "#d97706",
    slugs: ["mindai", "aurai", "fuzzhollow", "vibrant-wellness"],
  },
];

export function getCollectionBySlug(slug: string) {
  return COLLECTIONS.find((c) => c.slug === slug);
}

export function getCollectionProjects(collection: Collection): Project[] {
  return collection.slugs
    .map((s) => projects.find((p) => p.slug === s))
    .filter((p): p is Project => Boolean(p));
}
