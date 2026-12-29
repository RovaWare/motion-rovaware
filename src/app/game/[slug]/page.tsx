import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { GAMES, getGameBySlug } from "@/data/games";

export function generateStaticParams() {
  return GAMES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const game = getGameBySlug(slug);
  if (!game) return { title: "Game not found" };
  return {
    title: `${game.title} — RovaWare Game`,
    description: game.description,
  };
}

export default async function GamePlayerPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const game = getGameBySlug(slug);
  if (!game) notFound();

  return (
    <div className="fixed inset-0 z-[100] h-[100dvh] w-screen overflow-hidden bg-black">
      <iframe
        src={game.embedUrl}
        title={game.title}
        className="h-full w-full border-0"
        allow="autoplay; fullscreen; clipboard-write"
      />
      <Link
        href="/game"
        className="fixed bottom-3 left-1/2 z-[110] inline-flex -translate-x-1/2 items-center gap-1.5 rounded-full border border-white/20 bg-black/65 px-3.5 py-1.5 font-mono text-[11px] font-medium text-white backdrop-blur-md transition hover:bg-black/90"
      >
        <ArrowLeft className="h-3 w-3" /> All Games
      </Link>
    </div>
  );
}
