"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Bookmark, Menu, Search, X } from "lucide-react";
import { CATEGORIES, NAV_ITEMS } from "@/data/config";
import { BRAND_LINKS } from "@/data/config";
import { useApp, useBodyScrollLock } from "@/components/providers/AppProviders";

export function BrandLockup({ size = "md" }: { size?: "md" | "lg" }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <span className={`inline-flex shrink-0 items-center justify-center rounded-[10px] bg-[#080a18] ${size === "lg" ? "h-14 w-14 rounded-2xl" : "h-10 w-10"}`}>
        <Image
          src="/brand/rovaware-mark.webp"
          alt="RovaWare Technologies official emblem"
          width={size === "lg" ? 34 : 24}
          height={size === "lg" ? 39 : 27}
          priority
          className={size === "lg" ? "h-9 w-auto object-contain" : "h-6 w-auto object-contain"}
        />
      </span>
      <span aria-hidden="true" className={`w-px shrink-0 bg-slate-900/10 ${size === "lg" ? "h-9" : "h-6"}`} />
      <span className="flex flex-col leading-none">
        <span
          className={`font-display font-bold tracking-[0.13em] ${size === "lg" ? "text-[19px]" : "text-[14px]"}`}
        >
          <span className="text-cream">ROVA</span>
          <span className="text-[#2563eb]">WARE</span>
        </span>
        <span className={`mt-1 font-mono tracking-[0.28em] text-slate-500 ${size === "lg" ? "text-[11px]" : "text-[9.5px]"}`}>
          MOTION
        </span>
      </span>
    </span>
  );
}

function AnnouncementBar() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      setVisible(sessionStorage.getItem("rw_announce_dismissed") !== "1");
    } catch {
      setVisible(true);
    }
  }, []);

  if (!visible) return null;

  return (
    <div className="relative z-40 border-b border-white/10 bg-[#0a0d14] text-[11px] text-slate-300">
      <div className="container-rw flex items-center justify-between gap-4 py-1.5">
        <p className="flex items-center gap-2 truncate">
          <span className="inline-block h-1.5 w-1.5 shrink-0 animate-pulse rounded-full bg-blue-400" />
          <span className="truncate tracking-[0.01em]">
            RovaWare Motion Studio — interactive web concepts, live WebGL demos &amp; copy-ready prompts.
          </span>
        </p>
        <div className="flex shrink-0 items-center gap-4">
          <a
            href={BRAND_LINKS.website}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden items-center gap-1 font-medium text-white transition hover:text-blue-300 sm:inline-flex"
          >
            rovaware.com <ArrowUpRight className="h-3 w-3" />
          </a>
          <button
            type="button"
            aria-label="Dismiss announcement"
            onClick={() => {
              setVisible(false);
              try { sessionStorage.setItem("rw_announce_dismissed", "1"); } catch {}
            }}
            className="rounded-full p-1 text-slate-400 transition hover:bg-white/10 hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}

const PRIMARY_NAV = [
  { label: "Explore", href: "/explore" },
  { label: "3D", href: "/3d-experiences" },
  { label: "Animations", href: "/animations" },
  { label: "Collections", href: "/collections" },
  { label: "About", href: "/about" },
];

export default function SiteHeader() {
  const pathname = usePathname();
  const { openSearch, savedSlugs } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hoveredHref, setHoveredHref] = useState<string | null>(null);
  useBodyScrollLock(mobileOpen);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const isActive = (href: string) => {
    if (pathname === href || pathname.startsWith(href + "/")) return true;
    if (href === "/explore" && (pathname.startsWith("/category/") || pathname.startsWith("/experience/"))) return true;
    if (href === "/animations" && pathname.startsWith("/motion/")) return true;
    if (href === "/collections" && pathname.startsWith("/collection/")) return true;
    return false;
  };

  return (
    <>
      <header className="sticky top-0 z-50 px-3 pt-3 sm:px-5 sm:pt-4">
        <div
          className={`mx-auto flex max-w-[1380px] items-center justify-between gap-4 rounded-full border px-3 transition-all duration-300 sm:px-4 ${
            scrolled
              ? "h-[58px] border-slate-900/12 bg-white/90 shadow-[0_18px_50px_-20px_rgba(15,23,42,0.28)] backdrop-blur-2xl"
              : "h-[64px] border-slate-900/[0.08] bg-white/75 shadow-[0_10px_30px_-18px_rgba(15,23,42,0.18)] backdrop-blur-xl"
          }`}
        >
          {/* Logo */}
          <Link href="/" aria-label="RovaWare Motion home" className="shrink-0 pl-1 transition hover:opacity-80">
            <BrandLockup />
          </Link>

          {/* Centered minimal floating nav */}
          <nav
            aria-label="Primary navigation"
            onMouseLeave={() => setHoveredHref(null)}
            className="hidden items-center gap-1 lg:flex"
          >
            {PRIMARY_NAV.map((item) => {
              const active = isActive(item.href);
              const isHighlighted = hoveredHref ? hoveredHref === item.href : active;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onMouseEnter={() => setHoveredHref(item.href)}
                  className={`relative rounded-full px-4 py-2 text-[13px] font-medium tracking-[-0.01em] transition-colors ${
                    isHighlighted ? "text-slate-950" : "text-slate-500"
                  }`}
                >
                  {isHighlighted && (
                    <motion.span
                      layoutId="nav-hover-pill"
                      className={`absolute inset-0 rounded-full ${
                        active ? "bg-slate-950/[0.08]" : "bg-slate-950/[0.05]"
                      }`}
                      transition={{ type: "spring", stiffness: 500, damping: 36 }}
                    />
                  )}
                  <span className="relative z-10 inline-flex items-center gap-2">
                    {active && (
                      <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
                    )}
                    {item.label}
                  </span>
                </Link>
              );
            })}
          </nav>

          {/* Compact right actions */}
          <div className="flex items-center gap-1.5 pr-0.5">
            <button
              type="button"
              onClick={() => openSearch()}
              className="inline-flex h-9 items-center gap-2 rounded-full border border-slate-900/10 bg-slate-900/[0.03] px-3 text-[12px] font-medium text-slate-600 transition hover:border-slate-900/20 hover:bg-slate-900/[0.06] hover:text-slate-950"
              aria-label="Search experiences"
              title="Search (⌘K)"
            >
              <Search className="h-3.5 w-3.5" />
              <kbd className="hidden font-mono text-[10px] text-slate-400 sm:inline">⌘K</kbd>
            </button>

            <Link
              href="/saved"
              aria-label="Saved experiences"
              className={`relative hidden h-9 w-9 items-center justify-center rounded-full border transition sm:inline-flex ${
                pathname === "/saved"
                  ? "border-slate-950 bg-slate-950 text-white"
                  : "border-slate-900/10 bg-slate-900/[0.03] text-slate-600 hover:border-slate-900/20 hover:text-slate-950"
              }`}
            >
              <Bookmark className="h-3.5 w-3.5" />
              {savedSlugs.length > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-blue-600 px-1 font-mono text-[9px] font-semibold text-white">
                  {savedSlugs.length}
                </span>
              )}
            </Link>

            <Link
              href="/start-a-project"
              className="group hidden items-center gap-1.5 rounded-full bg-slate-950 px-4 py-2 text-[12.5px] font-semibold text-white transition hover:bg-blue-600 sm:inline-flex"
            >
              Start a Project
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={mobileOpen}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-900/12 bg-white text-slate-900 lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="fixed inset-0 z-[80] overflow-y-auto bg-graphite"
            role="dialog"
            aria-modal="true"
            aria-label="Navigation menu"
          >
            <div className="container-rw flex h-[76px] items-center justify-between border-b border-slate-900/10">
              <Link href="/" onClick={() => setMobileOpen(false)}>
                <BrandLockup />
              </Link>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation menu"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-slate-900/15 bg-slate-900/[0.04] text-cream"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="container-rw py-7">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  setTimeout(() => openSearch(), 80);
                }}
                className="mb-8 flex w-full items-center justify-between rounded-2xl border border-slate-900/12 bg-slate-900/[0.04] px-5 py-4 text-left text-cream"
              >
                <span className="flex min-w-0 flex-1 items-center gap-3 text-sm">
                  <Search className="h-4 w-4 shrink-0 text-gold" />
                  <span className="truncate">Search names, categories, animations...</span>
                </span>
                <span className="ml-2 shrink-0 font-mono text-[10px] text-cream-muted">⌘K</span>
              </button>

              <nav className="grid gap-1" aria-label="Mobile navigation">
                {NAV_ITEMS.map((item, idx) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-label={item.label}
                    onClick={() => setMobileOpen(false)}
                    className={`group flex items-center justify-between border-b border-slate-900/[0.06] py-3.5 font-display text-[26px] font-semibold tracking-tight sm:text-3xl ${
                      isActive(item.href) ? "text-gold" : "text-cream"
                    }`}
                  >
                    <span>{item.label}</span>
                    <span className="font-mono text-xs text-cream-muted">0{idx + 1}</span>
                  </Link>
                ))}
                <Link
                  href="/saved"
                  onClick={() => setMobileOpen(false)}
                  className="mt-2 flex items-center justify-between rounded-xl bg-slate-900/[0.04] px-4 py-3.5 text-base text-cream"
                >
                  <span className="flex items-center gap-2.5"><Bookmark className="h-4 w-4 text-gold" /> Saved experiences</span>
                  <span className="font-mono text-xs text-gold">{savedSlugs.length}</span>
                </Link>
              </nav>

              <div className="mt-8">
                <p className="eyebrow mb-3 text-cream-muted">Browse categories</p>
                <div className="flex flex-wrap gap-2">
                  {CATEGORIES.slice(0, 8).map((cat) => (
                    <Link
                      key={cat.slug}
                      href={`/category/${cat.slug}`}
                      onClick={() => setMobileOpen(false)}
                      className="rounded-full border border-slate-900/12 px-3 py-1.5 text-xs text-cream-muted hover:border-blue-600/40 hover:text-cream"
                    >
                      {cat.name}
                    </Link>
                  ))}
                </div>
              </div>

              <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                <Link
                  href="/start-a-project"
                  onClick={() => setMobileOpen(false)}
                  className="btn-gold inline-flex flex-1 items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-bold"
                >
                  Start a Project <ArrowUpRight className="h-4 w-4" />
                </Link>
                <a
                  href={BRAND_LINKS.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-ghost inline-flex flex-1 items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold"
                >
                  Official rovaware.com <ArrowUpRight className="h-4 w-4" />
                </a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
