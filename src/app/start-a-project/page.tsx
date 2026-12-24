import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, Clock, ShieldCheck } from "lucide-react";
import ProjectInquiryForm, { BrowseConceptsNote } from "@/components/forms/ProjectInquiryForm";
import { SERVICES } from "@/data/config";
import { getProjectBySlug } from "@/data/projects";

export const metadata: Metadata = {
  title: "Start a Project — RovaWare Services",
  description: "Tell RovaWare Technologies about your website, motion, 3D, UI/UX, AI or custom software project and get a tailored engineering response.",
};

export default async function StartAProjectPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const refRaw = typeof sp.reference === "string" ? sp.reference : "";
  const serviceRaw = typeof sp.service === "string" ? sp.service : "";
  const inspirationRaw = typeof sp.inspiration === "string" ? sp.inspiration : "";

  const matchedProject = refRaw ? getProjectBySlug(refRaw) || null : null;
  const defaultService = serviceRaw || (matchedProject ? "motion-websites" : "website-development");

  const extraInspiration = [
    inspirationRaw,
    !matchedProject && refRaw ? refRaw : "",
  ].filter(Boolean).join(" · ");

  return (
    <section className="container-rw py-12 md:py-20">
      <div className="grid-cols-1 grid items-start gap-10 lg:grid-cols-12">
        {/* Left intro & services */}
        <div className="lg:col-span-4">
          <p className="eyebrow text-gold">Project Intake · RovaWare Technologies</p>
          <h1 className="mt-4 font-display text-4xl font-semibold leading-[1.05] tracking-[-0.035em] text-cream sm:text-5xl">
            Let&apos;s build what inspired you.
          </h1>
          <p className="mt-5 text-sm leading-relaxed text-cream-muted md:text-base">
            Share your goals, pick a service and reference any concepts you loved from our gallery. Whether you want a calm editorial website or a full WebGL flagship, our team can shape it around your brand.
          </p>

          <div className="mt-8 space-y-4 rounded-2xl border border-slate-900/10 bg-white p-5 text-xs text-cream-muted">
            <p className="flex items-start gap-2.5"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-gold" /> Briefs are reviewed by engineers and designers, not sales bots.</p>
            <p className="flex items-start gap-2.5"><Clock className="mt-0.5 h-4 w-4 shrink-0 text-gold" /> Clear scoping, milestones and tech recommendations.</p>
            <p className="flex items-start gap-2.5"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-gold" /> All gallery concepts are original fictional designs — we build bespoke work for your brand.</p>
          </div>

          <div className="mt-7 space-y-2 text-xs text-cream-muted">
            <p className="font-semibold text-cream">Six core capabilities</p>
            <ul className="space-y-1.5">
              {SERVICES.map((s) => (
                <li key={s.slug}>{s.title} — <span className="opacity-80">{s.tagline}</span></li>
              ))}
            </ul>
          </div>

          <div className="mt-7">
            <BrowseConceptsNote />
          </div>
        </div>

        <div className="lg:col-span-8">
          <ProjectInquiryForm
            initialServiceSlug={defaultService}
            initialProject={matchedProject}
            initialInspiration={extraInspiration}
          />
          <p className="mt-4 text-center text-xs text-cream-muted">
            Prefer RovaWare&apos;s official booking portal?{" "}
            <a href="https://rovaware.com/about/book-project" target="_blank" rel="noopener noreferrer" className="font-semibold text-gold hover:underline">
              Visit rovaware.com/about/book-project
            </a>
          </p>
        </div>
      </div>
    </section>
  );
}
