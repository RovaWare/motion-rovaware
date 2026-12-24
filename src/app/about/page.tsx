import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, CheckCircle2, Globe, Layers, Mail, MapPin, Phone } from "lucide-react";
import ServicesGrid from "@/components/home/ServicesGrid";
import { BRAND_LINKS, CATEGORIES } from "@/data/config";
import { projects } from "@/data/projects";
import { MOTION_DEMOS } from "@/data/demos";

export const metadata: Metadata = {
  title: "About RovaWare — Studio & Motion Lab",
  description: "RovaWare Motion is RovaWare Technologies' creative inspiration and motion showcase platform. Learn about our studio, services and concept labeling standards.",
};

export default function AboutPage() {
  return (
    <>
      <section className="border-b border-slate-900/[0.07] bg-gradient-to-b from-[#eef2ff] to-graphite">
        <div className="container-rw py-14 md:py-24">
          <div className="grid-cols-1 grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="eyebrow text-gold">About RovaWare Technologies · RovaWare Motion</p>
              <h1 className="mt-4 font-display text-4xl font-semibold leading-[1.05] tracking-[-0.04em] text-cream sm:text-6xl">
                Engineering substance,{" "}
                <span className="font-serif-display font-normal italic text-gold-soft">choreographed.</span>
              </h1>
              <p className="mt-6 max-w-2xl text-base leading-relaxed text-cream-muted md:text-lg">
                RovaWare Technologies is a digital engineering studio building modern websites, custom software, mobile applications and AI-powered solutions for businesses in India and worldwide. <strong className="font-semibold text-cream">RovaWare Motion</strong> is our open creative playground — a curated concept gallery and live motion lab for exploring what thoughtful motion can do on the web.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <a href={BRAND_LINKS.website} target="_blank" rel="noopener noreferrer" className="btn-gold inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-xs font-bold">
                  Official rovaware.com <ArrowUpRight className="h-4 w-4" />
                </a>
                <Link href="/explore" className="btn-ghost rounded-full px-6 py-3.5 text-xs font-semibold">
                  Explore {projects.length} concepts
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-3xl border border-slate-900/10 bg-white p-7">
                <span className="inline-flex h-20 w-20 items-center justify-center rounded-2xl bg-[#080a18]">
                  <Image src="/brand/rovaware-mark.webp" alt="Official RovaWare Technologies emblem" width={48} height={55} className="h-12 w-auto object-contain" />
                </span>
                <h2 className="mt-5 font-display text-xl font-bold text-cream">Official Studio Details</h2>
                <ul className="mt-4 space-y-3 text-sm text-cream-muted">
                  <li><a href={BRAND_LINKS.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2.5 hover:text-gold"><Globe className="h-4 w-4 text-gold" /> rovaware.com</a></li>
                  <li><a href={`mailto:${BRAND_LINKS.email}`} className="flex items-center gap-2.5 hover:text-gold"><Mail className="h-4 w-4 text-gold" /> {BRAND_LINKS.email}</a></li>
                  <li><a href={BRAND_LINKS.phoneHref} className="flex items-center gap-2.5 hover:text-gold"><Phone className="h-4 w-4 text-gold" /> {BRAND_LINKS.phoneDisplay}</a></li>
                  <li className="flex items-start gap-2.5"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold" /> Electronic City Phase I, Bengaluru, Karnataka 560100, India</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Concept integrity standards */}
      <section className="container-rw py-16 md:py-24">
        <div className="grid-cols-1 grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="eyebrow text-gold">Our Honesty Standard</p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-cream">Every project is labeled a concept.</h2>
          </div>
          <div className="grid-cols-1 grid gap-5 sm:grid-cols-2 lg:col-span-8">
            {[
              {
                title: "Original fictional concepts",
                body: `All ${projects.length} gallery projects — from Aurelia Estates to Auralis Intelligence — are fictional brand concepts authored by RovaWare Motion to demonstrate art direction, layout and motion. They are not client commissions.`,
              },
              {
                title: "No invented external URLs",
                body: "We never link fictional brands to made-up external websites. Our 'Visit live website' action only renders when a real, verified live URL exists — otherwise you get our built-in interactive Live Site Preview.",
              },
              {
                title: "No fake ratings or vanity numbers",
                body: "You won't see fabricated five-star ratings or inflated view counts. Popularity sorting reflects editorial curation order, and the only counts shown are genuine numbers of concepts in our catalog or in your saved list.",
              },
              {
                title: "Live code, not static pictures",
                body: `Every concept opens a real interactive preview, our Backgrounds run on live Canvas animation, and the Motion Lab contains ${MOTION_DEMOS.length} working demos with genuine Replay and Reset controls.`,
              },
            ].map((card) => (
              <div key={card.title} className="rounded-2xl border border-slate-900/10 bg-white p-6">
                <CheckCircle2 className="h-5 w-5 text-gold" />
                <h3 className="mt-3 font-display text-lg font-bold text-cream">{card.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-cream-muted">{card.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Services */}
      <section className="border-y border-slate-900/[0.07] bg-white py-20" id="services">
        <div className="container-rw">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow text-gold">What RovaWare Builds</p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-cream sm:text-4xl">Services that turn direction into product</h2>
            </div>
            <Link href="/start-a-project" className="text-xs font-semibold text-gold hover:underline">Start a project brief →</Link>
          </div>
          <ServicesGrid />
        </div>
      </section>

      {/* Stack & links */}
      <section className="container-rw py-20">
        <div className="grid-cols-1 grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <div className="flex items-center gap-2 text-gold"><Layers className="h-4 w-4" /><span className="eyebrow">Studio Stack</span></div>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-cream">Built with production tools</h2>
            <p className="mt-3 text-sm leading-relaxed text-cream-muted">
              RovaWare Technologies works across React and Next.js interfaces, TypeScript, Tailwind CSS, scalable backend APIs, databases, cloud infrastructure and AI workflow integrations. RovaWare Motion itself uses Next.js, TypeScript, Tailwind CSS, Framer Motion, GSAP ScrollTrigger, Three.js with React Three Fiber, Lenis, PostgreSQL and Drizzle ORM.
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              {["React", "Next.js", "TypeScript", "Tailwind CSS", "GSAP", "Three.js", "Framer Motion", "PostgreSQL", "Drizzle ORM"].map((t) => (
                <span key={t} className="rounded-full border border-slate-900/12 px-3 py-1.5 text-xs text-cream">{t}</span>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6">
            <p className="eyebrow mb-4 text-cream-muted">Jump into the gallery</p>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((c) => (
                <Link key={c.slug} href={`/category/${c.slug}`} className="rounded-lg bg-slate-900/[0.04] px-3 py-2 text-xs text-cream-muted transition hover:bg-blue-600/15 hover:text-gold">
                  {c.name}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
