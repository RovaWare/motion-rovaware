import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, Gamepad2, Play } from "lucide-react";
import { GAMES } from "@/data/games";

export const metadata: Metadata = {
  title: "Games — RovaWare Motion",
  description: "Interactive browser games and live WebGL/Canvas experiments by RovaWare Technologies.",
};

export default function GamesPage() {
  return (
    <section className="container-rw py-14 md:py-20">
      <div className="max-w-2xl">
        <p className="eyebrow inline-flex items-center gap-2 text-gold">
          <Gamepad2 className="h-3.5 w-3.5" /> RovaWare Arcade
        </p>
        <h1 className="mt-3 font-display text-4xl font-semibold tracking-[-0.035em] text-cream sm:text-5xl">
          Interactive{" "}
          <span className="font-serif-display font-normal italic text-gold-soft">
            Games.
          </span>
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-cream-muted sm:text-base">
          Play full-screen browser games built with Canvas, WebGL, and clean code — open any game at{" "}
          <code className="rounded bg-slate-900/[0.06] px-1.5 py-0.5 font-mono text-xs text-cream">
            /game/&lt;game-name&gt;
          </code>
          .
        </p>
      </div>

      {GAMES.length === 0 ? (
        <div className="mt-12 rounded-3xl border border-dashed border-slate-900/15 bg-white p-12 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-600/10 text-blue-600">
            <Gamepad2 className="h-6 w-6" />
          </div>
          <h2 className="mt-4 font-display text-xl font-semibold text-cream">
            No games published yet
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-cream-muted">
            Games added to <code className="font-mono text-xs">src/data/games.ts</code> will appear here and launch full-screen at{" "}
            <code className="font-mono text-xs">/game/&lt;slug&gt;</code>.
          </p>
        </div>
      ) : (
        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {GAMES.map((game) => (
            <Link
              key={game.slug}
              href={`/game/${game.slug}`}
              className="group overflow-hidden rounded-2xl border border-slate-900/10 bg-white transition hover:border-blue-600/35 hover:shadow-lg"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-950">
                {game.previewImage ? (
                  <Image
                    src={game.previewImage}
                    alt={game.title}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover transition duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-white/30">
                    <Gamepad2 className="h-10 w-10" />
                  </div>
                )}
                <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-black/70 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-white backdrop-blur-md">
                  <Play className="h-3 w-3 text-blue-300" /> Play
                </span>
              </div>

              <div className="p-5">
                <p className="font-mono text-[10px] uppercase tracking-wider text-gold">
                  {game.genre}
                </p>
                <div className="mt-1.5 flex items-center justify-between gap-2">
                  <h2 className="font-display text-xl font-semibold text-cream transition group-hover:text-gold">
                    {game.title}
                  </h2>
                  <ArrowUpRight className="h-4 w-4 text-cream-muted transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-gold" />
                </div>
                <p className="mt-2 line-clamp-2 text-sm text-cream-muted">
                  {game.description}
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
