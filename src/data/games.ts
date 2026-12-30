export interface GameEntry {
  slug: string;
  title: string;
  description: string;
  genre: string;
  /** Path to self-contained HTML inside public/, e.g. /game/snake/index.html */
  embedUrl: string;
  /** Optional thumbnail preview path inside public/images/games/ */
  previewImage?: string;
  /** Optional prompt text for the Copy Prompt feature */
  prompt?: string;
}

export const GAMES: GameEntry[] = [
  {
    slug: "f1",
    title: "Apex Formula Championship",
    description:
      "3D Formula racing game built with Three.js — custom cars, AI opponents, dynamic tracks, telemetry HUD, and real-time audio.",
    genre: "3D Racing · Three.js",
    embedUrl: "/game/f1/index.html",
  },
  {
    slug: "chaos-arena",
    title: "Chaos Arena",
    description:
      "3D obstacle-survival arena game — dive, dodge, slide and survive five chaotic worlds with custom Rovo skins, hats, daily rewards, and AI rivals.",
    genre: "3D Obstacle · Three.js",
    embedUrl: "/game/chaos-arena/index.html",
  },
];

export function getGameBySlug(slug: string): GameEntry | undefined {
  return GAMES.find((g) => g.slug === slug);
}
