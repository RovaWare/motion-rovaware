import catalog from "./catalog.json";
import { CATEGORIES, MOTION_FILTERS, type CategoryName, type FormatKind, type MotionFilter, type SortOption, type StyleName } from "./config";

export interface ProjectStat {
  value: string;
  label: string;
}

export interface ProjectCardItem {
  title: string;
  subtitle: string;
  tag: string;
}

export interface ProjectPalette {
  bg: string;
  surface: string;
  text: string;
  accent: string;
  muted: string;
  ink: string;
}

export interface Project {
  id: string;
  title: string;
  slug: string;
  brand: string;
  description: string;
  category: CategoryName;
  kind: FormatKind;
  tags: string[];
  previewImage: string;
  thumbnailImage: string;
  animationTypes: MotionFilter[];
  techniques: string[];
  technologies: string[];
  styles: StyleName[];
  theme: "light" | "dark";
  featured: boolean;
  /** Internal editorial curation weight — never shown as a rating or popularity statistic. */
  popularity: number;
  createdAt: string;
  /** Only rendered when a verified live URL exists. Fictional concepts never invent one. */
  liveUrl?: string;
  demoRoute?: string;
  layout: string;
  focusSection?: string;
  backgroundStyle?: string;
  palette: ProjectPalette;
  headline: string;
  headlineItalic: string;
  subline: string;
  ctaLabel: string;
  nav: string[];
  stats: ProjectStat[];
  cards: ProjectCardItem[];
  mediaKeys: string[];
}

export const projects: Project[] = (catalog as unknown as Project[]).map((p) => ({
  ...p,
  animationTypes: Array.from(new Set([...(p.animationTypes || []), p.theme === "light" ? "Light" : "Dark"])) as MotionFilter[],
  mediaKeys: p.mediaKeys,
}));

export const totalProjects = projects.length;

export function getProjectBySlug(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug);
}

export function getCategoryBySlug(slug: string) {
  return CATEGORIES.find((c) => c.slug === slug);
}

export function getCategorySlug(name: string) {
  return CATEGORIES.find((c) => c.name === name)?.slug ?? "";
}

export function getMediaUrl(key: string, size: "full" | "sm" = "full") {
  return `/images/media/${key}${size === "sm" ? "-sm" : ""}.webp`;
}

export function isValidCategory(value: string): value is CategoryName {
  return CATEGORIES.some((c) => c.name === value);
}

export function isValidMotionFilter(value: string): value is MotionFilter {
  return (MOTION_FILTERS as readonly string[]).includes(value);
}

export interface ProjectFilters {
  q?: string;
  category?: string; // single category name or "" (UI also supports comma-separated multi)
  categories?: string[];
  kind?: string; // single FormatKind or comma-separated
  motions?: string[]; // MotionFilter values
  styles?: string[]; // StyleName values
  theme?: string; // "" | "dark" | "light"
  tag?: string;
  collectionSlugs?: string[];
}

export function filterProjects(list: Project[], f: ProjectFilters): Project[] {
  const q = (f.q || "").trim().toLowerCase();
  const kindList = (f.kind || "").split(",").map((k) => k.trim()).filter(Boolean);
  const catList = f.categories && f.categories.length
    ? f.categories
    : (f.category || "").split(",").map((c) => c.trim()).filter(Boolean);
  const motions = f.motions || [];
  const styles = f.styles || [];
  const theme = f.theme && f.theme !== "all" ? f.theme : "";

  return list.filter((p) => {
    if (theme && p.theme !== theme) return false;
    if (kindList.length && !kindList.includes(p.kind)) return false;
    if (catList.length && !catList.includes(p.category)) return false;
    if (f.tag && !p.tags.some((t) => t.toLowerCase() === f.tag!.toLowerCase())) return false;
    if (f.collectionSlugs && !f.collectionSlugs.includes(p.slug)) return false;

    // OR within a facet group, AND across facets. Light/Dark motion chips match theme too via normalized tags.
    if (motions.length && !motions.some((m) => p.animationTypes.includes(m as MotionFilter))) return false;
    if (styles.length && !styles.some((s) => p.styles.includes(s as StyleName))) return false;

    if (q) {
      const haystack = [
        p.title,
        p.category,
        p.description,
        p.subline,
        ...p.tags,
        ...p.animationTypes,
        ...p.techniques,
        ...p.technologies,
        ...p.styles,
        p.theme === "light" ? "light theme" : "dark theme",
        p.kind === "3d" ? "3d three.js webgl" : p.kind,
      ].join(" ").toLowerCase();
      const terms = q.split(/\s+/).filter(Boolean);
      if (!terms.every((term) => haystack.includes(term))) return false;
    }
    return true;
  });
}

export function sortProjects(list: Project[], sort: SortOption): Project[] {
  const copy = [...list];
  switch (sort) {
    case "popular":
      return copy.sort((a, b) => b.popularity - a.popularity || a.title.localeCompare(b.title));
    case "newest":
      return copy.sort((a, b) => b.createdAt.localeCompare(a.createdAt) || a.title.localeCompare(b.title));
    case "alphabetical":
      return copy.sort((a, b) => a.title.localeCompare(b.title));
    case "featured":
    default:
      return copy.sort((a, b) => Number(b.featured) - Number(a.featured) || b.popularity - a.popularity || a.title.localeCompare(b.title));
  }
}

export function getRelatedProjects(project: Project, count = 4): Project[] {
  const scored = projects
    .filter((p) => p.slug !== project.slug)
    .map((p) => {
      let score = 0;
      if (p.category === project.category) score += 5;
      if (p.kind === project.kind) score += 2;
      if (p.theme === project.theme) score += 1;
      score += p.animationTypes.filter((m) => project.animationTypes.includes(m)).length;
      score += p.tags.filter((t) => project.tags.includes(t)).length * 1.5;
      return { p, score };
    })
    .sort((a, b) => b.score - a.score || b.p.popularity - a.p.popularity);
  return scored.slice(0, count).map((s) => s.p);
}

export function formatDate(iso: string) {
  const d = new Date(iso + "T00:00:00");
  return d.toLocaleDateString("en-US", { month: "short", year: "numeric" });
}
