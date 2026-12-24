"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { CATEGORIES } from "@/data/config";
import { projects } from "@/data/projects";

export default function CategoryExplorer() {
  return (
    <section id="categories" className="border-y border-slate-900/[0.07] bg-white py-20 md:py-28">
      <div className="grid-cols-1 container-rw grid items-start gap-12 lg:grid-cols-12">
        <div className="lg:sticky lg:top-28 lg:col-span-4">
          <p className="eyebrow text-gold">Category Explorer</p>
          <h2 className="mt-4 font-display text-4xl font-semibold leading-[1.05] tracking-[-0.035em] text-cream sm:text-5xl">
            Fourteen worlds{" "}
            <span className="font-serif-display font-normal italic text-gold-soft">of design.</span>
          </h2>
          <p className="mt-5 text-sm leading-relaxed text-cream-muted md:text-base">
            From architectural estates to AI platforms and dashboard systems, every industry has its own rhythm. Jump straight into a category — its page includes filters tuned to what&apos;s inside.
          </p>
          <Link href="/explore" className="btn-gold mt-8 inline-flex items-center gap-2 rounded-full px-6 py-3 text-xs font-bold">
            Browse full index <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid-cols-1 grid gap-3 sm:grid-cols-2 lg:col-span-8">
          {CATEGORIES.map((cat, idx) => {
            const inCat = projects.filter((p) => p.category === cat.name);
            const cover = inCat[0];
            return (
              <Link
                key={cat.slug}
                href={`/category/${cat.slug}`}
                className="group flex items-center gap-4 rounded-2xl border border-slate-900/[0.09] bg-white p-3.5 transition duration-300 hover:border-blue-600/40 hover:bg-[#eef2f7]"
              >
                <div className="relative h-20 w-28 shrink-0 overflow-hidden rounded-xl bg-black">
                  {cover && (
                    <Image
                      src={cover.thumbnailImage}
                      alt=""
                      fill
                      loading="lazy"
                      sizes="112px"
                      className="object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[10px] text-gold/80">{String(idx + 1).padStart(2, "0")}</span>
                    <p className="truncate font-display text-[15px] font-semibold text-cream group-hover:text-gold">{cat.name}</p>
                  </div>
                  <p className="mt-1 truncate text-xs text-cream-muted">{cat.tagline}</p>
                  <p className="mt-1.5 font-mono text-[10px] text-cream-muted/60">{inCat.length} concepts</p>
                </div>
                <ArrowUpRight className="mr-1 h-4 w-4 shrink-0 text-cream-muted/50 transition group-hover:text-gold" />
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
