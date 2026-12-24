import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, Keyboard, MousePointer2, Sparkles } from "lucide-react";
import { MOTION_DEMOS, getDemoBySlug } from "@/data/demos";
import { isValidMotionFilter, projects } from "@/data/projects";
import LazyMotionDemo from "@/components/demos/LazyMotionDemo";
import ProjectCard from "@/components/gallery/ProjectCard";

export function generateStaticParams() {
  return MOTION_DEMOS.map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const demo = getDemoBySlug(slug);
  if (!demo) return { title: "Motion demo not found" };
  return { title: `${demo.title} — Live Demo`, description: demo.description };
}

export default async function MotionDemoPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const demo = getDemoBySlug(slug);
  if (!demo) notFound();

  const relatedConcepts = projects
    .filter((p) => p.demoRoute === `/motion/${demo.slug}` || p.animationTypes.some((t) => demo.tags.includes(t)))
    .sort((a, b) => Number(b.demoRoute === `/motion/${demo.slug}`) - Number(a.demoRoute === `/motion/${demo.slug}`))
    .slice(0, 4);

  const otherDemos = MOTION_DEMOS.filter((d) => d.slug !== demo.slug)
    .map((d) => ({ d, shared: d.tags.filter((t) => demo.tags.includes(t)).length }))
    .sort((a, b) => b.shared - a.shared)
    .slice(0, 6)
    .map((x) => x.d);

  return (
    <>
      <section className="border-b border-slate-900/[0.07] bg-gradient-to-b from-[#eef2ff] to-graphite">
        <div className="container-rw pb-10 pt-10 md:pt-14">
          <Link href="/animations" className="inline-flex items-center gap-2 text-xs font-medium text-cream-muted transition hover:text-gold">
            <ArrowLeft className="h-3.5 w-3.5" /> All Live Motion Demos
          </Link>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <span className="rounded-full bg-blue-600/15 px-3 py-1 font-mono text-[10px] uppercase tracking-widest text-gold">Live Working Demo</span>
            <span className="text-xs text-cream-muted">{demo.discipline} · {demo.engine}</span>
          </div>
          <h1 className="mt-4 max-w-4xl font-display text-4xl font-semibold leading-[1.05] tracking-[-0.035em] text-cream sm:text-6xl">
            {demo.title}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-cream-muted md:text-lg">{demo.description}</p>
          <div className="mt-6 flex flex-wrap gap-2">
            {demo.isNew && <span className="rounded-full bg-[#2563eb] px-3 py-1.5 text-xs font-semibold text-white">New</span>}
            {demo.tags.map((t) =>
              isValidMotionFilter(t) ? (
                <Link
                  key={t}
                  href={`/explore?motion=${encodeURIComponent(t)}`}
                  className="rounded-full border border-slate-900/12 px-3 py-1.5 text-xs text-cream-muted transition hover:border-blue-600/40 hover:text-gold"
                >
                  {t} concepts
                </Link>
              ) : (
                <span key={t} className="rounded-full border border-slate-900/12 px-3 py-1.5 text-xs text-cream-muted">
                  {t}
                </span>
              )
            )}
            {demo.technologies.map((t) => (
              <span key={t} className="rounded-full bg-slate-900/[0.04] px-3 py-1.5 text-xs text-cream-muted">{t}</span>
            ))}
          </div>
        </div>
      </section>

      <div className="container-rw py-10 md:py-14">
        <div className="grid-cols-1 grid items-start gap-8 lg:grid-cols-12">
          <div className="lg:col-span-9">
            <LazyMotionDemo slug={demo.slug} />
          </div>
          <aside className="space-y-4 lg:col-span-3">
            <div className="rounded-2xl border border-slate-900/10 bg-white p-5">
              <p className="flex items-center gap-2 font-display text-sm font-semibold text-cream">
                <MousePointer2 className="h-4 w-4 text-gold" /> How to interact
              </p>
              <p className="mt-2.5 text-xs leading-relaxed text-cream-muted">{demo.interactionHint}</p>
              <div className="mt-5 border-t border-slate-900/10 pt-4">
                <p className="flex items-center gap-2 font-display text-sm font-semibold text-cream">
                  <Keyboard className="h-4 w-4 text-gold" /> Replay &amp; Reset
                </p>
                <p className="mt-2 text-xs leading-relaxed text-cream-muted">{demo.controlsHint}</p>
              </div>
            </div>

            <div className="rounded-2xl border border-blue-600/25 bg-gold/[0.06] p-5">
              <p className="flex items-center gap-2 font-display text-sm font-semibold text-cream">
                <Sparkles className="h-4 w-4 text-gold" /> Want this on your site?
              </p>
              <p className="mt-2 text-xs leading-relaxed text-cream-muted">
                RovaWare builds custom motion systems and WebGL experiences engineered for speed and reduced-motion accessibility.
              </p>
              <Link
                href={`/start-a-project?service=motion-websites&reference=${encodeURIComponent(demo.discipline)}`}
                className="btn-gold mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-bold"
              >
                Request Motion Website <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </aside>
        </div>

        {/* Related concepts */}
        <section className="mt-24 border-t border-slate-900/10 pt-16">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow text-gold">Applied Inspiration</p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-cream">Concepts using related motion</h2>
            </div>
            <Link href={`/explore?motion=${encodeURIComponent(demo.motionFilterQuery)}`} className="inline-flex items-center gap-1 text-xs font-semibold text-gold hover:underline">
              View all {demo.motionFilterQuery} concepts <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="grid-cols-1 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {relatedConcepts.map((p) => (
              <ProjectCard key={p.slug} project={p} />
            ))}
          </div>
        </section>

        {/* More demos */}
        <section className="mt-20 border-t border-slate-900/10 pt-16">
          <h2 className="font-display text-2xl font-bold tracking-tight text-cream">More Live Motion Demos</h2>
          <div className="grid-cols-1 mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {otherDemos.map((d) => (
              <Link
                key={d.slug}
                href={`/motion/${d.slug}`}
                className="group flex items-center gap-4 rounded-2xl border border-slate-900/10 bg-white p-3.5 transition hover:border-blue-600/40"
              >
                <div className="relative h-20 w-28 shrink-0 overflow-hidden rounded-xl bg-black">
                  <Image src={d.poster} alt={d.title} fill sizes="112px" className="object-cover transition group-hover:scale-105" />
                </div>
                <div className="min-w-0">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-gold">{d.discipline}</p>
                  <p className="mt-1 truncate font-display text-sm font-bold text-cream group-hover:text-gold">{d.title}</p>
                  <p className="mt-1 line-clamp-2 text-[11px] text-cream-muted">{d.summary}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
