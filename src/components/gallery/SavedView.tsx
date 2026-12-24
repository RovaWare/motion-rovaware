"use client";

import Link from "next/link";
import { ArrowRight, Bookmark } from "lucide-react";
import { projects } from "@/data/projects";
import { useApp } from "@/components/providers/AppProviders";
import ProjectCard from "@/components/gallery/ProjectCard";

export default function SavedView() {
  const { savedSlugs } = useApp();
  const savedProjects = projects.filter((p) => savedSlugs.includes(p.slug));

  return (
    <section className="container-rw py-14 md:py-20">
      <p className="eyebrow text-gold">Your Moodboard</p>
      <h1 className="mt-3 font-display text-4xl font-semibold tracking-[-0.035em] text-cream sm:text-5xl">
        Saved experiences<span className="text-gold">.</span>
      </h1>
      <p className="mt-3 max-w-xl text-sm leading-relaxed text-cream-muted">
        Bookmarks are stored in your browser and synced with our database for this session. Use them to shortlist directions before starting a project brief.
      </p>

      {savedProjects.length > 0 ? (
        <>
          <div className="mt-10 flex flex-wrap items-center justify-between gap-4">
            <p className="text-xs text-cream-muted">{savedProjects.length} saved {savedProjects.length === 1 ? "concept" : "concepts"}</p>
            <Link href={`/start-a-project?inspiration=${encodeURIComponent(savedProjects.slice(0, 5).map((p) => p.title).join(", "))}`} className="btn-gold inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold">
              Use these as brief inspiration <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="grid-cols-1 mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {savedProjects.map((p) => (
              <ProjectCard key={p.slug} project={p} />
            ))}
          </div>
        </>
      ) : (
        <div className="mt-12 flex flex-col items-center rounded-3xl border border-slate-900/10 bg-white px-6 py-20 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full border border-blue-600/25 bg-blue-600/10">
            <Bookmark className="h-6 w-6 text-gold" />
          </div>
          <h2 className="mt-5 font-display text-2xl font-bold text-cream">Your moodboard is empty</h2>
          <p className="mt-2 max-w-md text-sm text-cream-muted">
            Tap the bookmark icon on any concept card or inside a detail page to save it here.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link href="/explore" className="btn-gold rounded-full px-6 py-3 text-xs font-bold">Explore gallery</Link>
            <Link href="/collections/best-3d-websites" className="btn-ghost rounded-full px-6 py-3 text-xs font-semibold">Try Best 3D Websites</Link>
          </div>
        </div>
      )}
    </section>
  );
}
