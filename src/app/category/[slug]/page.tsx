import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CATEGORIES } from "@/data/config";
import { projects } from "@/data/projects";
import DiscoveryView from "@/components/discovery/DiscoveryView";
import DiscoveryPageHeader from "@/components/discovery/PageHeader";

export function generateStaticParams() {
  return CATEGORIES.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const cat = CATEGORIES.find((c) => c.slug === slug);
  if (!cat) return { title: "Category not found" };
  return {
    title: `${cat.name} Website & Motion Concepts`,
    description: cat.description,
  };
}

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const cat = CATEGORIES.find((c) => c.slug === slug);
  if (!cat) notFound();

  const inCat = projects.filter((p) => p.category === cat.name);
  const otherCats = CATEGORIES.filter((c) => c.slug !== slug).slice(0, 6);

  return (
    <>
      <DiscoveryPageHeader
        eyebrow={`Category · ${cat.name}`}
        title={cat.name}
        accentItalic={cat.tagline}
        description={cat.description}
        chips={[`${inCat.length} ${inCat.length === 1 ? "concept" : "concepts"} in this category`, "Live interactive previews", "Original RovaWare concepts"]}
      />

      <div className="container-rw pt-7">
        <div className="flex flex-wrap items-center gap-2 text-xs text-cream-muted">
          <span className="mr-1">More categories:</span>
          {otherCats.map((c) => (
            <Link
              key={c.slug}
              href={`/category/${c.slug}`}
              className="rounded-full border border-slate-900/10 bg-slate-900/[0.02] px-3 py-1.5 text-cream-muted transition hover:border-blue-600/40 hover:text-gold"
            >
              {c.name}
            </Link>
          ))}
        </div>
      </div>

      <div className="pt-7" />
      <Suspense fallback={<div className="container-rw py-24 text-center text-sm text-cream-muted">Loading category concepts…</div>}>
        <DiscoveryView fixedCategory={cat.name} />
      </Suspense>
    </>
  );
}
