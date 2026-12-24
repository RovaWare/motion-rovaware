"use client";

import Link from "next/link";
import { ArrowUp, ArrowUpRight, Mail, MapPin, Pause, Phone, Play } from "lucide-react";
import { CATEGORIES, MOTION_FILTERS } from "@/data/config";
import { BRAND_LINKS } from "@/data/config";
import { useApp } from "@/components/providers/AppProviders";
import { BrandLockup } from "./SiteHeader";
import RovaWareParticles from "./RovaWareParticles";

function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-[17px] w-[17px]" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4.2" />
      <circle cx="17.4" cy="6.6" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}
function LinkedInIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-[16px] w-[16px]" fill="currentColor">
      <path d="M6.5 8.5H3.6V21h2.9V8.5ZM5.05 3a1.7 1.7 0 1 0 0 3.4 1.7 1.7 0 0 0 0-3.4ZM14 8.3c-1.6 0-2.6.9-3 1.7V8.5H8.2V21h2.9v-6.2c0-1.7.8-2.8 2.3-2.8 1.4 0 2 .9 2 2.7V21h2.9v-6.9c0-3.5-1.4-5.8-4.3-5.8Z" />
    </svg>
  );
}
function XIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-[15px] w-[15px]" fill="currentColor">
      <path d="M17.5 3h3l-6.6 7.5L21.7 21h-6l-4.7-6.1L5.6 21h-3l7-8-7.5-10h6.2l4.2 5.6L17.5 3Zm-1 16.2h1.7L6.6 4.7H4.8l11.7 14.5Z" />
    </svg>
  );
}
function YouTubeIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-[19px] w-[19px]" fill="currentColor">
      <path d="M21.6 7.2a2.8 2.8 0 0 0-2-2C17.8 4.7 12 4.7 12 4.7s-5.8 0-7.6.5a2.8 2.8 0 0 0-2 2A29 29 0 0 0 1.9 12a29 29 0 0 0 .5 4.8 2.8 2.8 0 0 0 2 2c1.8.5 7.6.5 7.6.5s5.8 0 7.6-.5a2.8 2.8 0 0 0 2-2 29 29 0 0 0 .5-4.8 29 29 0 0 0-.5-4.8ZM10 15.2V8.8l5.4 3.2L10 15.2Z" />
    </svg>
  );
}

export default function SiteFooter() {
  const { reduceMotion, toggleReduceMotion } = useApp();

  const socials = [
    { label: "Instagram", href: BRAND_LINKS.instagram, icon: <InstagramIcon /> },
    { label: "LinkedIn", href: BRAND_LINKS.linkedin, icon: <LinkedInIcon /> },
    { label: "X", href: BRAND_LINKS.x, icon: <XIcon /> },
    { label: "YouTube", href: BRAND_LINKS.youtube, icon: <YouTubeIcon /> },
  ];

  return (
    <footer className="border-t border-slate-900/[0.08] bg-white">
      {/* Conversion band */}
      <div className="border-b border-slate-900/[0.07]">
        <div className="container-rw flex flex-col items-start justify-between gap-8 py-16 md:flex-row md:items-end lg:py-20">
          <div className="max-w-2xl">
            <p className="eyebrow mb-4 text-gold">RovaWare Studio · Direct Engineering Collaboration</p>
            <h2 className="font-display text-4xl font-semibold leading-[1.06] tracking-[-0.03em] text-cream sm:text-5xl">
              Inspired by a direction?{" "}
              <span className="font-serif-display font-normal italic text-gold-soft">Let&apos;s build yours.</span>
            </h2>
            <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-cream-muted">
              From high-craft marketing websites to real-time 3D flagships and AI products, our engineers and designers turn ambitious concepts into production software.
            </p>
          </div>
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <Link href="/start-a-project" className="btn-gold inline-flex items-center justify-center gap-2 rounded-full px-7 py-4 text-sm font-bold">
              Start a Project <ArrowUpRight className="h-4 w-4" />
            </Link>
            <a
              href={BRAND_LINKS.bookProject}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-ghost inline-flex items-center justify-center gap-2 rounded-full px-6 py-4 text-sm font-semibold"
            >
              Official Studio Intake <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>
        </div>
      </div>

      {/* Main footer grid */}
      <div className="grid-cols-1 container-rw grid gap-12 py-16 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-4">
          <Link href="/" className="inline-block"><BrandLockup size="lg" /></Link>
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-cream-muted">
            RovaWare Motion is a creative inspiration platform and interactive motion lab by RovaWare Technologies — an engineering studio building modern websites, custom software, mobile applications and AI solutions.
          </p>
          <div className="mt-6 flex items-center gap-2.5">
            {socials.map((s) => (
              <a
                key={s.label}
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`RovaWare on ${s.label}`}
                title={s.label}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-900/12 bg-slate-900/[0.03] text-cream-muted transition hover:border-blue-600/50 hover:text-gold"
              >
                {s.icon}
              </a>
            ))}
          </div>

          <button
            type="button"
            onClick={toggleReduceMotion}
            aria-pressed={reduceMotion}
            className="mt-6 inline-flex items-center gap-2.5 rounded-full border border-slate-900/12 bg-slate-900/[0.03] px-4 py-2 text-xs text-cream-muted transition hover:border-slate-900/25 hover:text-cream"
          >
            {reduceMotion ? <Play className="h-3.5 w-3.5 text-gold" /> : <Pause className="h-3.5 w-3.5 text-gold" />}
            <span>{reduceMotion ? "Reduced motion is on — enable motion" : "Reduce motion across site"}</span>
          </button>
        </div>

        <div className="lg:col-span-2">
          <h3 className="eyebrow mb-5 text-cream">Explore</h3>
          <ul className="space-y-3 text-sm text-cream-muted">
            <li><Link href="/explore" className="transition hover:text-gold">All Experiences</Link></li>
            <li><Link href="/websites" className="transition hover:text-gold">Websites</Link></li>
            <li><Link href="/animations" className="transition hover:text-gold">Live Motion Lab</Link></li>
            <li><Link href="/3d-experiences" className="transition hover:text-gold">3D Experiences</Link></li>
            <li><Link href="/sections" className="transition hover:text-gold">Sections</Link></li>
            <li><Link href="/backgrounds" className="transition hover:text-gold">Backgrounds</Link></li>
            <li><Link href="/collections" className="transition hover:text-gold">Collections</Link></li>
            <li><Link href="/saved" className="transition hover:text-gold">Saved Items</Link></li>
          </ul>
        </div>

        <div className="lg:col-span-3">
          <h3 className="eyebrow mb-5 text-cream">Categories &amp; Motion</h3>
          <div className="flex flex-wrap gap-1.5">
            {CATEGORIES.map((c) => (
              <Link
                key={c.slug}
                href={`/category/${c.slug}`}
                className="rounded-md bg-slate-900/[0.035] px-2 py-1 text-[11.5px] text-cream-muted transition hover:bg-slate-900/[0.08] hover:text-cream"
              >
                {c.name}
              </Link>
            ))}
          </div>
          <p className="mt-5 font-mono text-[10px] uppercase tracking-[0.18em] text-cream-muted/70">Popular motion tags</p>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {MOTION_FILTERS.slice(0, 8).map((m) => (
              <Link
                key={m}
                href={`/explore?motion=${encodeURIComponent(m)}`}
                className="rounded-md border border-slate-900/[0.08] px-2 py-1 text-[11px] text-cream-muted transition hover:border-blue-600/40 hover:text-gold"
              >
                {m}
              </Link>
            ))}
          </div>
        </div>

        <div className="lg:col-span-3">
          <h3 className="eyebrow mb-5 text-cream">RovaWare Technologies</h3>
          <ul className="space-y-3 text-sm text-cream-muted">
            <li>
              <a href={BRAND_LINKS.website} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 transition hover:text-gold">
                Official RovaWare Website <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </li>
            <li><Link href="/about" className="transition hover:text-gold">About RovaWare Motion</Link></li>
            <li>
              <a href={BRAND_LINKS.aboutOfficial} target="_blank" rel="noopener noreferrer" className="transition hover:text-gold">
                Company Overview <ArrowUpRight className="inline h-3 w-3" />
              </a>
            </li>
            <li><Link href="/start-a-project" className="transition hover:text-gold">RovaWare Services &amp; Intake</Link></li>
          </ul>

          <div className="mt-6 space-y-2.5 text-[13px] text-cream-muted">
            <a href={`mailto:${BRAND_LINKS.email}`} className="flex items-center gap-2.5 transition hover:text-gold">
              <Mail className="h-3.5 w-3.5 text-gold" /> {BRAND_LINKS.email}
            </a>
            <a href={BRAND_LINKS.phoneHref} className="flex items-center gap-2.5 transition hover:text-gold">
              <Phone className="h-3.5 w-3.5 text-gold" /> {BRAND_LINKS.phoneDisplay}
            </a>
            <p className="flex items-start gap-2.5 leading-snug text-cream-muted/85">
              <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold" /> Electronic City Phase I, Bengaluru, India
            </p>
          </div>
        </div>
      </div>

      {/* Iconic giant full-width ROVAWARE footer wordmark */}
      <div className="relative overflow-hidden bg-[#06080f] px-4 pb-6 pt-12 text-white sm:px-8 sm:pt-16">
        <div
          className="pointer-events-none absolute left-1/2 top-1/2 h-[320px] w-[760px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue-600/20 blur-[120px]"
          aria-hidden="true"
        />
        <div className="container-rw relative z-10 flex flex-col items-start justify-between gap-4 pb-6 text-xs text-slate-400 sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} RovaWare Technologies · Electronic City Phase I, Bengaluru, India
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <a href={`mailto:${BRAND_LINKS.email}`} className="transition hover:text-white">
              {BRAND_LINKS.email}
            </a>
            <a href={BRAND_LINKS.phoneHref} className="transition hover:text-white">
              {BRAND_LINKS.phoneDisplay}
            </a>
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" })}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-1.5 text-slate-300 transition hover:border-blue-400/60 hover:text-white"
            >
              Back to top <ArrowUp className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <RovaWareParticles />
      </div>
    </footer>
  );
}
