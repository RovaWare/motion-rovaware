import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, Moon, Sun } from "lucide-react";
import { FORMATS } from "@/data/config";
import { formatDate, getCategorySlug, getProjectBySlug, getRelatedProjects, projects } from "@/data/projects";
import InteractiveSiteFrame from "@/components/preview/InteractiveSiteFrame";
import DetailActions from "@/components/gallery/DetailActions";
import PromptBox from "@/components/gallery/PromptBox";
import ProjectCard from "@/components/gallery/ProjectCard";

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = getProjectBySlug(slug);
  if (!p) return { title: "Concept not found" };
  return {
    title: `${p.title} — ${p.category} Concept`,
    description: p.description,
    openGraph: {
      title: `${p.title} | RovaWare Motion Concept`,
      description: p.description,
      images: [{ url: p.previewImage, width: 1600, height: 1000, alt: p.title }],
    },
  };
}

export default async function ExperienceDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = getProjectBySlug(slug);
  if (!p) notFound();

  const catSlug = getCategorySlug(p.category);
  const related = getRelatedProjects(p, 4);
  const formatLabel = FORMATS.find((f) => f.value === p.kind)?.label || "Website";

  return (
    <>
      <section className="container-rw pb-8 pt-8 md:pt-12">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-cream-muted">
          <Link href="/" className="hover:text-gold">Home</Link>
          <ChevronRight className="h-3 w-3 text-slate-400" />
          <Link href="/explore" className="hover:text-gold">Explore</Link>
          <ChevronRight className="h-3 w-3 text-slate-400" />
          <Link href={`/category/${catSlug}`} className="hover:text-gold">{p.category}</Link>
          <ChevronRight className="h-3 w-3 text-slate-400" />
          <span className="text-cream">{p.title}</span>
        </nav>

        <div className="mt-6 flex flex-wrap items-center gap-2.5">
          <span className="rounded-full bg-blue-600/15 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-gold">
            Concept Experience
          </span>
          <span className="rounded-full border border-slate-900/12 px-3 py-1 text-[11px] text-cream-muted">{formatLabel}</span>
          <span className="inline-flex items-center gap-1 rounded-full border border-slate-900/12 px-3 py-1 text-[11px] text-cream-muted">
            {p.theme === "light" ? <Sun className="h-3 w-3 text-gold" /> : <Moon className="h-3 w-3 text-gold" />} {p.theme === "light" ? "Light Theme" : "Dark Theme"}
          </span>
          <span className="text-xs text-cream-muted/80">Published {formatDate(p.createdAt)}</span>
        </div>

        <h1 className="mt-4 max-w-4xl font-display text-4xl font-semibold tracking-[-0.035em] text-cream sm:text-5xl lg:text-6xl">
          {p.title}
        </h1>
      </section>

      <section className="grid-cols-1 container-rw grid items-start gap-8 pb-20 lg:grid-cols-12">
        {/* Large preview */}
        <div className="lg:col-span-8">
          <InteractiveSiteFrame project={p} inlineHeightClass="h-[430px] sm:h-[590px]" />
          <PromptBox slug={p.slug} />
        </div>

        {/* Details sidebar */}
        <aside className="rounded-3xl border border-slate-900/10 bg-white p-6 sm:p-7 lg:col-span-4">
          <Link href={`/category/${catSlug}`} className="text-xs font-semibold text-gold hover:underline">
            {p.category} →
          </Link>
          <h2 className="mt-2 font-display text-lg font-semibold text-cream">About this concept</h2>
          <p className="mt-2.5 text-sm leading-relaxed text-cream-muted">{p.description}</p>

          <div className="mt-6 space-y-5 border-t border-slate-900/10 pt-5">
            <div>
              <p className="eyebrow mb-2.5 text-cream-muted">Animation types</p>
              <div className="flex flex-wrap gap-1.5">
                {p.animationTypes.map((m) => (
                  <Link
                    key={m}
                    href={`/explore?motion=${encodeURIComponent(m)}`}
                    className="rounded-md border border-slate-900/10 bg-slate-900/[0.04] px-2.5 py-1 text-xs text-cream transition hover:border-blue-600/50 hover:text-gold"
                  >
                    {m}
                  </Link>
                ))}
              </div>
            </div>

            <div>
              <p className="eyebrow mb-2.5 text-cream-muted">Motion techniques</p>
              <ul className="space-y-1.5 text-xs text-cream-muted">
                {p.techniques.map((t) => (
                  <li key={t} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-gold" /> {t}
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="eyebrow mb-2.5 text-cream-muted">Style direction</p>
              <div className="flex flex-wrap gap-1.5">
                {p.styles.map((s) => (
                  <Link key={s} href={`/explore?style=${encodeURIComponent(s)}`} className="rounded-md bg-slate-900/[0.04] px-2.5 py-1 text-xs text-cream-muted transition hover:text-gold">
                    {s}
                  </Link>
                ))}
              </div>
            </div>

            <div>
              <p className="eyebrow mb-2.5 text-cream-muted">Technologies in the motion concept</p>
              <div className="flex flex-wrap gap-1.5">
                {p.technologies.map((t) => (
                  <Link key={t} href={`/explore?q=${encodeURIComponent(t)}`} className="rounded-md border border-slate-900/[0.08] px-2.5 py-1 font-mono text-[11px] text-cream-muted transition hover:border-blue-600/40 hover:text-cream">
                    {t}
                  </Link>
                ))}
              </div>
            </div>

            <div>
              <p className="eyebrow mb-2.5 text-cream-muted">Tags</p>
              <div className="flex flex-wrap gap-1.5">
                {p.tags.map((tag) => (
                  <Link key={tag} href={`/explore?tag=${encodeURIComponent(tag)}`} className="text-xs text-cream-muted underline-offset-4 hover:text-gold hover:underline">
                    #{tag.replace(/\s+/g, "")}
                  </Link>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-6 border-t border-slate-900/10 pt-5">
            <DetailActions project={p} />
          </div>
        </aside>
      </section>

      {/* Direction breakdown */}
      <section className="border-y border-slate-900/[0.07] bg-white py-16 md:py-20">
        <div className="grid-cols-1 container-rw grid gap-8 lg:grid-cols-3">
          <div>
            <p className="eyebrow text-gold">01 · Design Direction</p>
            <h3 className="mt-3 font-display text-2xl font-bold tracking-tight text-cream">{p.styles.slice(0, 2).join(" meets ")}</h3>
            <p className="mt-3 text-sm leading-relaxed text-cream-muted">
              Built around {p.headline.toLowerCase()} {p.headlineItalic.toLowerCase()} — pairing deliberate typographic scale with a curated {p.theme}-mode palette.
            </p>
          </div>
          <div>
            <p className="eyebrow text-gold">02 · Curated Palette</p>
            <div className="mt-5 grid grid-cols-3 gap-2.5">
              {[
                { label: "Base", hex: p.palette.bg },
                { label: "Accent", hex: p.palette.accent },
                { label: "Surface", hex: p.palette.surface },
                { label: "Ink", hex: p.palette.ink },
                { label: "Muted", hex: p.palette.muted },
                { label: "Contrast", hex: p.palette.text },
              ].map((sw) => (
                <div key={sw.label} className="overflow-hidden rounded-xl border border-slate-900/10">
                  <div className="h-12 w-full" style={{ background: sw.hex }} />
                  <div className="bg-white px-2 py-1.5">
                    <p className="text-[10px] font-semibold text-cream">{sw.label}</p>
                    <p className="font-mono text-[9px] uppercase text-cream-muted">{sw.hex}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div>
            <p className="eyebrow text-gold">03 · Similar Motion Direction</p>
            <h3 className="mt-3 font-display text-2xl font-bold tracking-tight text-cream">Want a build like {p.brand}?</h3>
            <p className="mt-3 text-sm leading-relaxed text-cream-muted">
              Share this concept as your reference in our project brief. Your brief arrives pre-tagged with these exact motion preferences.
            </p>
            <Link href={`/start-a-project?reference=${p.slug}`} className="btn-gold mt-6 inline-flex rounded-full px-6 py-3 text-xs font-bold">
              Request a similar website
            </Link>
          </div>
        </div>
      </section>

      {/* Related */}
      <section className="container-rw py-20">
        <div className="mb-9 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow text-gold">Related Experiences</p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-cream">Keep exploring</h2>
          </div>
          <Link href={`/category/${catSlug}`} className="text-xs font-semibold text-gold hover:underline">
            More in {p.category} →
          </Link>
        </div>
        <div className="grid-cols-1 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {related.map((r) => (
            <ProjectCard key={r.slug} project={r} />
          ))}
        </div>
      </section>
    </>
  );
}
