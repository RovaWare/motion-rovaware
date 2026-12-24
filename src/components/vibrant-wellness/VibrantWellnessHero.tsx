"use client";

import { useState } from "react";
import { CircleUserRound, Menu, X } from "lucide-react";

const VIDEO_URL =
  "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260715_082433_69699cf8-444b-4484-93cc-053e57896dfd.mp4";

const AVATARS = [
  "https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=100",
  "https://images.pexels.com/photos/1222271/pexels-photo-1222271.jpeg?auto=compress&cs=tinysrgb&w=100",
  "https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=100",
  "https://images.pexels.com/photos/697509/pexels-photo-697509.jpeg?auto=compress&cs=tinysrgb&w=100",
];

const NAV_LINKS = [
  { label: "Home", href: "#home", active: true },
  { label: "Our Approach", href: "#approach", active: false },
  { label: "Healing Methods", href: "#methods", active: false },
];

const TRIANGLE_DOTS = [
  { left: 0, top: 0 },
  { left: 0, top: 5.5 },
  { left: 0, top: 11 },
  { left: 0, top: 16.5 },
  { left: 5.5, top: 5.5 },
  { left: 5.5, top: 11 },
  { left: 5.5, top: 16.5 },
  { left: 11, top: 11 },
  { left: 16.5, top: 16.5 },
];

export default function VibrantWellnessHero() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap"
      />
      <style>{`
        .vw-root {
          font-family: 'Inter', system-ui, -apple-system, sans-serif;
        }
        .liquid-glass {
          background: rgba(255, 255, 255, 0.01);
          background-blend-mode: luminosity;
          -webkit-backdrop-filter: blur(4px);
          backdrop-filter: blur(4px);
          border: none;
          box-shadow: inset 0 1px 1px rgba(255, 255, 255, 0.1);
          position: relative;
          overflow: hidden;
        }
        .liquid-glass::before {
          content: "";
          position: absolute;
          inset: 0;
          border-radius: inherit;
          padding: 1.4px;
          background: linear-gradient(
            180deg,
            rgba(255, 255, 255, 0.45) 0%,
            rgba(255, 255, 255, 0.15) 20%,
            transparent 40%,
            transparent 60%,
            rgba(255, 255, 255, 0.15) 80%,
            rgba(255, 255, 255, 0.45) 100%
          );
          -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
          -webkit-mask-composite: xor;
          mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
          mask-composite: exclude;
          pointer-events: none;
        }
      `}</style>

      <section
        id="home"
        className="vw-root fixed inset-0 z-[100] flex h-screen w-full flex-col overflow-hidden bg-black text-white"
      >
        {/* Background Video */}
        <video
          autoPlay
          loop
          muted
          playsInline
          className="absolute inset-0 h-full w-full object-cover"
          src={VIDEO_URL}
        />

        {/* Navigation */}
        <header className="relative z-20 flex items-center justify-between px-5 pt-6 sm:px-8 sm:pt-8 md:px-16 lg:px-20">
          <a href="#home" aria-label="Vibrant Wellness home" className="shrink-0">
            <svg
              viewBox="0 0 256 256"
              fill="white"
              className="h-8 w-8 md:h-9 md:w-9"
              aria-hidden="true"
            >
              <path d="M 128 128 C 198.692 128 256 185.308 256 256 L 151.883 256 C 149.812 220.307 120.213 192 84 192 C 47.787 192 18.188 220.307 16.117 256 L 0 256 C 0 185.308 57.308 128 128 128 Z M 104.117 0 C 106.188 35.694 135.787 64 172 64 C 208.213 64 237.812 35.694 239.883 0 L 256 0 C 256 70.692 198.692 128 128 128 C 57.308 128 0 70.692 0 0 Z" />
            </svg>
          </a>

          {/* Desktop Center Nav Pill */}
          <nav
            aria-label="Primary"
            className="liquid-glass hidden items-center gap-8 rounded-full px-8 py-3 md:flex"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.label}
                href={link.href}
                className={`text-sm font-medium transition-opacity duration-200 hover:opacity-100 ${
                  link.active ? "text-white" : "text-white/70"
                }`}
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Desktop Account Circle */}
          <button
            type="button"
            aria-label="Account"
            className="liquid-glass hidden h-10 w-10 items-center justify-center rounded-full transition duration-200 hover:bg-white/10 md:flex"
          >
            <CircleUserRound className="h-5 w-5 text-white/80" strokeWidth={1.5} />
          </button>

          {/* Mobile Menu Button */}
          <button
            type="button"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
            className="liquid-glass z-50 flex h-10 w-10 items-center justify-center rounded-full md:hidden"
          >
            <Menu
              className={`absolute h-5 w-5 text-white transition-all duration-300 ${
                menuOpen ? "rotate-90 scale-0 opacity-0" : "rotate-0 scale-100 opacity-100"
              }`}
              strokeWidth={1.5}
            />
            <X
              className={`absolute h-5 w-5 text-white transition-all duration-300 ${
                menuOpen ? "rotate-0 scale-100 opacity-100" : "-rotate-90 scale-0 opacity-0"
              }`}
              strokeWidth={1.5}
            />
          </button>
        </header>

        {/* Mobile Menu Overlay */}
        <div
          className={`fixed inset-0 z-10 flex flex-col items-center justify-center bg-black/80 backdrop-blur-xl transition-opacity duration-500 ease-out md:hidden ${
            menuOpen ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
          }`}
        >
          <div
            className={`flex flex-col items-center gap-8 transition-transform duration-500 ease-out ${
              menuOpen ? "translate-y-0" : "-translate-y-8"
            }`}
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.label}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className={`text-2xl font-medium transition-opacity hover:opacity-100 ${
                  link.active ? "text-white" : "text-white/70"
                }`}
              >
                {link.label}
              </a>
            ))}
            <div className="mt-4 flex flex-col items-center gap-2">
              <div className="liquid-glass flex h-10 w-10 items-center justify-center rounded-full">
                <CircleUserRound className="h-5 w-5 text-white/80" strokeWidth={1.5} />
              </div>
              <span className="text-sm font-light text-white/60">Account</span>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div
          className={`relative z-10 flex flex-1 flex-col justify-between px-5 pb-8 sm:px-8 sm:pb-10 md:px-16 md:pb-14 lg:px-20 transition-opacity duration-300 ${
            menuOpen ? "pointer-events-none opacity-0 md:pointer-events-auto md:opacity-100" : "opacity-100"
          }`}
        >
          {/* Top Block */}
          <div className="mt-14 max-w-2xl sm:mt-20 md:mt-28">
            <div className="liquid-glass mb-5 inline-flex items-center gap-2.5 rounded-full px-3 py-1.5 sm:mb-6 sm:gap-3 sm:px-4 sm:py-2">
              <div className="flex -space-x-2">
                {AVATARS.map((src, idx) => (
                  <img
                    key={src}
                    src={src}
                    alt={`Wellness community member ${idx + 1}`}
                    className="h-5 w-5 rounded-full border-2 border-white/20 object-cover sm:h-6 sm:w-6"
                  />
                ))}
              </div>
              <span className="text-xs font-light text-white/80 sm:text-sm">
                our path to natural wellness
              </span>
            </div>

            <h1
              className="text-4xl font-normal leading-[1.05] text-white sm:text-5xl md:text-6xl lg:text-7xl"
              style={{ letterSpacing: "-0.05em" }}
            >
              Heal Your Body
              <br />
              Naturally
            </h1>

            <p className="mt-4 text-sm font-light text-white/70 sm:mt-5 sm:text-base md:text-lg">
              Holistic wellness. Transformative results.
            </p>

            <button
              type="button"
              className="liquid-glass mt-6 rounded-full px-6 py-3 text-sm font-medium text-white transition duration-300 hover:bg-white/10 sm:mt-8 sm:px-7 sm:py-3.5"
            >
              Begin Your Journey
            </button>
          </div>

          {/* Bottom Stats */}
          <div className="flex items-end gap-6 sm:gap-10 md:gap-16">
            <div className="flex flex-col">
              <div className="relative mb-3 h-5 w-5" aria-hidden="true">
                {TRIANGLE_DOTS.map((dot, idx) => (
                  <span
                    key={idx}
                    className="absolute h-[2.5px] w-[2.5px] bg-white/60"
                    style={{ left: `${dot.left}px`, top: `${dot.top}px` }}
                  />
                ))}
              </div>
              <span className="text-xl font-normal text-white sm:text-2xl md:text-3xl">
                48 Hours
              </span>
              <span className="mt-1 text-xs font-light text-white/60 sm:text-sm">
                Initial Consultation
              </span>
            </div>

            <div className="flex flex-col">
              <div className="mb-3 grid w-fit grid-cols-3 gap-[2px]" aria-hidden="true">
                {Array.from({ length: 9 }).map((_, idx) => (
                  <span
                    key={idx}
                    className={`h-1 w-1 rounded-[1px] ${
                      idx % 2 === 0 ? "bg-white/60" : "bg-white/0"
                    }`}
                  />
                ))}
              </div>
              <span className="text-xl font-normal text-white sm:text-2xl md:text-3xl">
                Initial Consultation
              </span>
              <span className="mt-1 text-xs font-light text-white/60 sm:text-sm">
                Healing Sessions
              </span>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
