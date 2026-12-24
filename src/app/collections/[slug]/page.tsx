import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight, Quote } from "lucide-react";
import { COLLECTIONS, getCollectionBySlug, getCollectionProjects } from "@/data/collections";
import ProjectCard from "@/components/gallery/ProjectCard";

export function generateStaticParams() {
  return COLLECTIONS.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const c = getCollectionBySlug(slug);
  if (!c) return { title: "Collection not found" };
  return { title: `${c.title} — Curated Collection`, description: c.description };
}

export default async function CollectionDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const collection = getCollectionBySlug(slug);
  if (!collection) notFound();

  const items = getCollectionProjects(collection);
  const others = COLLECTIONS.filter((c) => c.slug !== collection.slug);

  return (
    <>
      <section className="border-b border-slate-900/[0.07] bg-gradient-to-b from-[#eef2ff] to-graphite">
        <div className="container-rw pb-14 pt-10 md:pt-16">
          <div className="text-xs text-cream-muted">
            <Link href="/" className="hover:text-gold">Home</Link>
            <span className="mx-2 text-slate-400">/</span>
            <Link href="/collections" className="hover:text-gold">Collections</Link>
            <span className="mx-2 text-slate-400">/</span>
            <span className="text-cream">{collection.title}</span>
          </div>

          <div className="grid-cols-1 mt-7 grid items-end gap-8 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <p className="eyebrow text-gold">{collection.kicker}</p>
              <h1 className="mt-3 font-display text-4xl font-semibold tracking-[-0.035em] text-cream sm:text-6xl">
                {collection.title}
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-cream-muted md:text-lg">{collection.description}</p>
              <p className="mt-4 text-xs text-cream-muted/80">{items.length} hand-picked original concept experiences</p>
            </div>
            <div className="rounded-2xl border border-blue-600/20 bg-gold/[0.05] p-5 lg:col-span-4">
              <Quote className="h-5 w-5 text-gold" />
              <p className="mt-2 text-xs font-semibold uppercase tracking-wider text-gold">Curator&apos;s Note</p>
              <p className="mt-2 text-sm leading-relaxed text-cream-muted">{collection.curatorNote}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="container-rw py-14 md:py-20">
        <div className="grid-cols-1 grid gap-8 md:grid-cols-2">
          {items.map((p, i) => (
            <ProjectCard key={p.slug} project={p} large index={i} priority={i < 2} />
          ))}
        </div>

        {/* Conversion band */}
        <div className="mt-20 flex flex-col items-start justify-between gap-6 rounded-3xl border border-blue-600/25 bg-gradient-to-r from-gold/[0.1] via-[#15161A] to-[#ffffff] p-7 sm:p-10 md:flex-row md:items-center">
          <div className="max-w-xl">
            <p className="eyebrow text-gold">Bring this direction to life</p>
            <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-cream sm:text-3xl">
              Want a {collection.title.toLowerCase()} aesthetic for your brand?
            </h2>
          </div>
          <Link href={`/start-a-project?inspiration=${encodeURIComponent(collection.title)}`} className="btn-gold inline-flex shrink-0 items-center gap-2 rounded-full px-7 py-3.5 text-xs font-bold">
            Start a Project <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        {/* Other collections */}
        <div className="mt-16 border-t border-slate-900/10 pt-10">
          <p className="eyebrow mb-4 text-cream-muted">Other curated collections</p>
          <div className="flex flex-wrap gap-2.5">
            {others.map((c) => (
              <Link
                key={c.slug}
                href={`/collections/${c.slug}`}
                className="rounded-full border border-slate-900/12 bg-slate-900/[0.03] px-4 py-2 text-xs font-medium text-cream-muted transition hover:border-blue-600/40 hover:text-gold"
              >
                {c.title}
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
