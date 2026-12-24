"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, Check, CheckCircle2, Copy, ExternalLink, Loader2, Mail, RotateCcw, X } from "lucide-react";
import { MOTION_FILTERS, SERVICES } from "@/data/config";
import type { Project } from "@/data/projects";
import { BRAND_LINKS } from "@/data/config";

const BUDGETS = ["Not sure yet", "Under $5,000", "$5,000 – $15,000", "$15,000 – $50,000", "$50,000+"];
const TIMELINES = ["Flexible", "2–4 weeks", "1–3 months", "3+ months"];

export default function ProjectInquiryForm({
  initialServiceSlug = "website-development",
  initialProject,
  initialInspiration = "",
}: {
  initialServiceSlug?: string;
  initialProject?: Project | null;
  initialInspiration?: string;
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [serviceSlug, setServiceSlug] = useState(SERVICES.some((s) => s.slug === initialServiceSlug) ? initialServiceSlug : "website-development");
  const [budget, setBudget] = useState(BUDGETS[0]);
  const [timeline, setTimeline] = useState(TIMELINES[0]);
  const [motions, setMotions] = useState<string[]>(() =>
    initialProject ? initialProject.animationTypes.slice(0, 4) : ["Interactive"]
  );
  const [brief, setBrief] = useState("");
  const [inspiration, setInspiration] = useState(initialInspiration);
  const [refProject, setRefProject] = useState<Project | null>(initialProject || null);

  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [done, setDone] = useState<{ referenceCode: string; summary: string } | null>(null);
  const [copied, setCopied] = useState(false);

  const toggleMotion = (m: string) => {
    setMotions((prev) => (prev.includes(m) ? prev.filter((x) => x !== m) : [...prev, m]));
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const localErrors: Record<string, string> = {};
    if (name.trim().length < 2) localErrors.name = "Please enter your name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) localErrors.email = "Please enter a valid email address.";
    if (brief.trim().length < 20) localErrors.brief = "Tell us a little more — at least 20 characters.";
    if (Object.keys(localErrors).length) { setErrors(localErrors); return; }

    setErrors({});
    setSubmitting(true);
    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          company,
          service: serviceSlug,
          budget,
          timeline,
          brief,
          inspiration: [inspiration.trim(), refProject ? `Reference concept: ${refProject.title} (RovaWare Motion concept)` : ""].filter(Boolean).join("\n"),
          motionPreferences: motions,
          referenceSlug: refProject?.slug || null,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setErrors(data.errors || { form: "Please review your details and try again." });
      } else {
        const selectedService = SERVICES.find((s) => s.slug === serviceSlug)?.title || serviceSlug;
        const summary = [
          `Reference code: ${data.referenceCode}`,
          `Name: ${name}`,
          `Email: ${email}`,
          company ? `Company: ${company}` : "",
          `Service: ${selectedService}`,
          `Budget: ${budget}`,
          `Timeline: ${timeline}`,
          motions.length ? `Motion preferences: ${motions.join(", ")}` : "",
          refProject ? `Reference concept: ${refProject.title} (${refProject.category} — fictional RovaWare Motion concept)` : "",
          inspiration.trim() ? `Inspiration / links: ${inspiration.trim()}` : "",
          "",
          "Project brief:",
          brief.trim(),
        ].filter(Boolean).join("\n");
        setDone({ referenceCode: data.referenceCode, summary });
      }
    } catch {
      setErrors({ form: "Network error — please try again or email support@rovaware.com directly." });
    } finally {
      setSubmitting(false);
    }
  };

  if (done) {
    const mailto = `mailto:${BRAND_LINKS.email}?subject=${encodeURIComponent(`Project inquiry ${done.referenceCode}`)}&body=${encodeURIComponent(done.summary)}`;
    return (
      <div className="rounded-3xl border border-blue-600/30 bg-white p-7 sm:p-12">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-blue-600/15 text-gold">
          <CheckCircle2 className="h-8 w-8" />
        </div>
        <h2 className="mt-6 font-display text-3xl font-bold tracking-tight text-cream">Your brief is recorded.</h2>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-cream-muted">
          We saved your project brief in the RovaWare Motion database under the reference code below. Keep this code for your records — you can also send the formatted brief straight to the studio inbox with one click.
        </p>

        <div className="mt-7 flex flex-wrap items-center gap-3 rounded-2xl border border-slate-900/12 bg-graphite px-5 py-4">
          <span className="text-xs text-cream-muted">Brief reference</span>
          <span className="font-mono text-lg font-bold tracking-wider text-gold">{done.referenceCode}</span>
          <button
            type="button"
            onClick={async () => {
              try { await navigator.clipboard.writeText(done.referenceCode); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch {}
            }}
            className="ml-auto inline-flex items-center gap-1.5 rounded-full border border-slate-900/15 px-3 py-1.5 text-xs text-cream hover:border-blue-600/50"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-gold" /> : <Copy className="h-3.5 w-3.5" />} {copied ? "Copied" : "Copy"}
          </button>
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          <a href={mailto} className="btn-gold inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-xs font-bold">
            <Mail className="h-4 w-4" /> Send via email to {BRAND_LINKS.email}
          </a>
          <a href={BRAND_LINKS.bookProject} target="_blank" rel="noopener noreferrer" className="btn-ghost inline-flex items-center gap-2 rounded-full px-5 py-3.5 text-xs font-semibold">
            Official studio booking page <ExternalLink className="h-3.5 w-3.5" />
          </a>
          <button
            type="button"
            onClick={() => { setDone(null); setBrief(""); }}
            className="inline-flex items-center gap-1.5 rounded-full px-4 py-3.5 text-xs text-cream-muted hover:text-cream"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Write another brief
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-8 rounded-3xl border border-slate-900/10 bg-white p-6 sm:p-10">
      {/* Reference project card */}
      {refProject && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-blue-600/30 bg-gold/[0.07] p-4">
          <div className="flex items-center gap-4">
            <div className="relative h-16 w-28 shrink-0 overflow-hidden rounded-lg bg-black">
              <Image src={refProject.thumbnailImage} alt={refProject.title} fill sizes="112px" className="object-cover" />
            </div>
            <div>
              <p className="font-mono text-[10px] uppercase tracking-widest text-gold">Attached Reference Concept</p>
              <p className="font-display text-base font-bold text-cream">{refProject.title}</p>
              <p className="text-xs text-cream-muted">{refProject.category} · Motion tags pre-selected below</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setRefProject(null)}
            aria-label="Remove reference concept"
            className="rounded-full border border-slate-900/15 p-2 text-cream-muted hover:text-cream"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Contact */}
      <div>
        <h2 className="font-display text-lg font-bold text-cream">1 · Your details</h2>
        <div className="grid-cols-1 mt-4 grid gap-4 sm:grid-cols-2">
          <Field label="Your name *" error={errors.name}>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Aarav Sharma" className={inputCls(Boolean(errors.name))} />
          </Field>
          <Field label="Email address *" error={errors.email}>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@company.com" className={inputCls(Boolean(errors.email))} />
          </Field>
          <Field label="Company or brand (optional)">
            <input type="text" value={company} onChange={(e) => setCompany(e.target.value)} placeholder="Studio or business name" className={inputCls(false)} />
          </Field>
          <Field label="Preferred timeline">
            <select value={timeline} onChange={(e) => setTimeline(e.target.value)} className={inputCls(false)}>
              {TIMELINES.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </Field>
        </div>
      </div>

      {/* Services */}
      <div className="border-t border-slate-900/10 pt-7">
        <h2 className="font-display text-lg font-bold text-cream">2 · What are we building?</h2>
        <div className="grid-cols-1 mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {SERVICES.map((s) => {
            const active = serviceSlug === s.slug;
            return (
              <button
                key={s.slug}
                type="button"
                aria-pressed={active}
                onClick={() => setServiceSlug(s.slug)}
                className={`rounded-2xl border p-4 text-left transition ${active ? "border-gold bg-blue-600/10" : "border-slate-900/10 bg-graphite hover:border-slate-900/25"}`}
              >
                <div className="flex items-center justify-between">
                  <span className={`font-display text-sm font-semibold ${active ? "text-gold" : "text-cream"}`}>{s.title}</span>
                  {active && <Check className="h-4 w-4 text-gold" />}
                </div>
                <p className="mt-1 text-[11px] leading-snug text-cream-muted">{s.tagline}</p>
              </button>
            );
          })}
        </div>

        <div className="mt-5 max-w-xs">
          <Field label="Estimated budget">
            <select value={budget} onChange={(e) => setBudget(e.target.value)} className={inputCls(false)}>
              {BUDGETS.map((b) => <option key={b} value={b}>{b}</option>)}
            </select>
          </Field>
        </div>
      </div>

      {/* Motion preferences */}
      <div className="border-t border-slate-900/10 pt-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-lg font-bold text-cream">3 · Motion direction you love</h2>
          <span className="text-xs text-cream-muted">{motions.length} selected</span>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {MOTION_FILTERS.map((m) => {
            const on = motions.includes(m);
            return (
              <button
                key={m}
                type="button"
                aria-pressed={on}
                onClick={() => toggleMotion(m)}
                className={`rounded-full border px-3.5 py-2 text-xs font-medium transition ${on ? "border-gold bg-gold text-white" : "border-slate-900/12 text-cream-muted hover:text-cream"}`}
              >
                {m}
              </button>
            );
          })}
        </div>
      </div>

      {/* Brief */}
      <div className="space-y-5 border-t border-slate-900/10 pt-7">
        <h2 className="font-display text-lg font-bold text-cream">4 · Project brief</h2>
        <Field label="Tell us about your goals, pages and features *" error={errors.brief}>
          <textarea
            rows={5}
            value={brief}
            onChange={(e) => setBrief(e.target.value)}
            placeholder="Describe what your business does, who the site is for, which pages you need, and the feeling you want to create..."
            className={`${inputCls(Boolean(errors.brief))} resize-y`}
          />
        </Field>
        <p className="-mt-3 text-right font-mono text-[10px] text-cream-muted">{brief.trim().length} characters</p>
        <Field label="Inspiration, links or notes (optional)">
          <input type="text" value={inspiration} onChange={(e) => setInspiration(e.target.value)} placeholder="Styles you admire or notes for the team" className={inputCls(false)} />
        </Field>
      </div>

      {errors.form && <p className="rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-xs text-red-200">{errors.form}</p>}

      <div className="flex flex-col items-start justify-between gap-4 border-t border-slate-900/10 pt-6 sm:flex-row sm:items-center">
        <p className="max-w-md text-xs leading-relaxed text-cream-muted">
          Your brief is stored securely in the project database. You can immediately email it to {BRAND_LINKS.email} or use our official intake page.
        </p>
        <button
          type="submit"
          disabled={submitting}
          className="btn-gold inline-flex w-full items-center justify-center gap-2 rounded-full px-8 py-4 text-sm font-bold disabled:opacity-60 sm:w-auto"
        >
          {submitting ? (<><Loader2 className="h-4 w-4 animate-spin" /> Recording brief…</>) : (<>Submit Project Brief <ArrowUpRight className="h-4 w-4" /></>)}
        </button>
      </div>
    </form>
  );
}

function inputCls(invalid: boolean) {
  return `w-full rounded-xl border bg-graphite px-4 py-3 text-sm text-cream placeholder:text-cream-muted/45 focus:outline-none ${invalid ? "border-red-400/60" : "border-slate-900/12 focus:border-blue-600/60"}`;
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-2 block text-xs font-semibold text-cream-muted">{label}</span>
      {children}
      {error && <span className="mt-1.5 block text-xs text-red-300">{error}</span>}
    </label>
  );
}

export function BrowseConceptsNote() {
  return (
    <Link href="/explore" className="inline-flex items-center gap-1 text-xs text-gold hover:underline">
      Not sure yet? Browse concept references <ArrowUpRight className="h-3 w-3" />
    </Link>
  );
}
