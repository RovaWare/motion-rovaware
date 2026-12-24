import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { COLLECTIONS, getCollectionProjects } from "@/data/collections";
import DiscoveryPageHeader from "@/components/discovery/PageHeader";

export const metadata: Metadata = {
  title: "Curated Collections",
  description: "Seven curated collections of website and motion concepts — Best 3D, Cinematic, Minimal, Dark, Creative Agency, Interactive Product and Modern SaaS.",
};

export default function CollectionsPage() {
  return (
    <>
      <DiscoveryPageHeader
        eyebrow="Collections"
        title="Curated sets for"
        accentItalic="specific briefs."
        description="Editorially grouped concept sets built around a shared mood, medium or craft direction. Open a collection to explore every concept inside it with live previews."
        chips={[`${COLLECTIONS.length} curated collections`, "Editorially sequenced", "Concept experiences"]}
      />

      <section className="container-rw py-14 md:py-20">
        <div className="grid-cols-1 grid gap-8 md:grid-cols-2">
          {COLLECTIONS.map((c) => {
            const items = getCollectionProjects(c);
            const covers = items.slice(0, 3);
            return (
              <article
                key={c.slug}
                className="group flex flex-col overflow-hidden rounded-3xl border border-slate-900/[0.09] bg-white transition duration-300 hover:border-slate-900/20"
              >
                <Link href={`/collections/${c.slug}`} className="block bg-[#0B0C0F] p-3 sm:p-4" aria-label={`Open ${c.title} collection`}>
                  <div className="grid h-[230px] grid-cols-5 gap-2.5 sm:h-[270px]">
                    <div className="relative col-span-3 overflow-hidden rounded-2xl">
                      {covers[0] && (
                        <Image
                          src={covers[0].previewImage}
                          alt={covers[0].title}
                          fill
                          sizes="(max-width: 768px) 60vw, 380px"
                          className="object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                      )}
                    </div>
                    <div className="col-span-2 grid grid-rows-2 gap-2.5">
                      {covers.slice(1, 3).map((item) => (
                        <div key={item.slug} className="relative overflow-hidden rounded-xl">
                          <Image
                            src={item.thumbnailImage}
                            alt={item.title}
                            fill
                            sizes="(max-width: 768px) 35vw, 220px"
                            className="object-cover transition-transform duration-700 group-hover:scale-105"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                </Link>

                <div className="flex flex-1 flex-col p-6 sm:p-7">
                  <p className="font-mono text-[11px] uppercase tracking-[0.18em]" style={{ color: c.accent }}>{c.kicker}</p>
                  <Link href={`/collections/${c.slug}`} className="mt-2 font-display text-2xl font-bold tracking-tight text-cream transition group-hover:text-gold sm:text-3xl">
                    {c.title}
                  </Link>
                  <p className="mt-3 flex-1 text-sm leading-relaxed text-cream-muted">{c.description}</p>

                  <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-900/[0.08] pt-5">
                    <span className="text-xs text-cream-muted">{items.length} curated concepts</span>
                    <Link
                      href={`/collections/${c.slug}`}
                      className="inline-flex items-center gap-1.5 rounded-full bg-slate-900/[0.06] px-4 py-2 text-xs font-semibold text-cream transition hover:bg-gold hover:text-white"
                    >
                      Open Collection <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </>
  );
}
