import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { projects } from "@/data/projects";
import HeroSection from "@/components/home/HeroSection";
import FeaturedGallery from "@/components/home/FeaturedGallery";
import ArcShowcase from "@/components/home/ArcShowcase";
import CategoryExplorer from "@/components/home/CategoryExplorer";
import MotionFiltersBand from "@/components/home/MotionFiltersBand";
import FeaturedSpotlight from "@/components/home/FeaturedSpotlight";
import ServicesGrid from "@/components/home/ServicesGrid";
import ProjectCard from "@/components/gallery/ProjectCard";

export default function HomePage() {
  const recent = [...projects].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 4);

  return (
    <>
      {/* A. Hero */}
      <HeroSection />

      {/* B. Featured Gallery (Featured / Popular / Recent) */}
      <FeaturedGallery />

      {/* B2. Nadnova-style Rotating Orbital Arc Fan */}
      <ArcShowcase />

      {/* C. Category Explorer (14 categories) */}
      <CategoryExplorer />

      {/* D. Motion Filters (12 motion filters, interactive) */}
      <MotionFiltersBand />

      {/* E. Featured Experiences (premium spotlight cards with preview actions) */}
      <FeaturedSpotlight />

      {/* F. Recently Added */}
      <section className="container-rw py-20 md:py-28" id="recently-added">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="eyebrow text-gold">Recently Added</p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-cream sm:text-5xl">
              Fresh from the studio.
            </h2>
          </div>
          <Link href="/explore?sort=newest" className="btn-ghost inline-flex items-center gap-2 rounded-full px-5 py-3 text-xs font-semibold">
            Browse newest first <ArrowUpRight className="h-3.5 w-3.5 text-gold" />
          </Link>
        </div>
        <div className="grid-cols-1 mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {recent.map((p, i) => (
            <ProjectCard key={p.slug} project={p} index={i} />
          ))}
        </div>
      </section>

      {/* G. RovaWare Services */}
      <section id="services" className="border-t border-slate-900/[0.07] bg-white py-20 md:py-28">
        <div className="container-rw">
          <div className="mb-12 max-w-2xl">
            <p className="eyebrow text-gold">RovaWare Services</p>
            <h2 className="mt-3 font-display text-4xl font-semibold leading-[1.05] tracking-[-0.035em] text-cream sm:text-5xl">
              From inspiration to{" "}
              <span className="font-serif-display font-normal italic text-gold-soft">production.</span>
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-cream-muted md:text-base">
              RovaWare Technologies designs and engineers bespoke websites, motion systems, 3D experiences and AI-powered software. Choose a capability to start a tailored brief.
            </p>
          </div>
          <ServicesGrid />
        </div>
      </section>

      {/* H. Footer with official links & socials is rendered globally via SiteFooter */}
    </>
  );
}
