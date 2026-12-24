import type { MetadataRoute } from "next";
import { CATEGORIES } from "@/data/config";
import { projects } from "@/data/projects";
import { COLLECTIONS } from "@/data/collections";
import { MOTION_DEMOS } from "@/data/demos";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = "https://rovaware.com";
  const staticRoutes = [
    "/", "/explore", "/websites", "/animations", "/3d-experiences",
    "/sections", "/backgrounds", "/collections", "/about", "/start-a-project", "/saved",
  ].map((r) => ({ url: `${base}${r}`, changeFrequency: "weekly" as const, priority: r === "/" ? 1 : 0.8 }));

  return [
    ...staticRoutes,
    ...projects.map((p) => ({ url: `${base}/experience/${p.slug}`, changeFrequency: "monthly" as const, priority: 0.7 })),
    ...CATEGORIES.map((c) => ({ url: `${base}/category/${c.slug}`, changeFrequency: "weekly" as const, priority: 0.75 })),
    ...COLLECTIONS.map((c) => ({ url: `${base}/collections/${c.slug}`, changeFrequency: "monthly" as const, priority: 0.7 })),
    ...MOTION_DEMOS.map((d) => ({ url: `${base}/motion/${d.slug}`, changeFrequency: "monthly" as const, priority: 0.75 })),
  ];
}
