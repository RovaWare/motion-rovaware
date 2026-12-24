"use client";

import { useState, type FormEvent } from "react";
import { Menu, X } from "lucide-react";

const VIDEO_URL =
  "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260618_174853_aac61aa2-0f3f-4cf1-bc78-7f657dd11164.mp4";

const FEATURE_PILLS = ["Smart Therapy", "Real-time Healing", "Insights into outcomes"];

const MOBILE_LINKS = [
  { label: "Story", href: "#story" },
  { label: "Benefits", href: "#benefits" },
  { label: "Connect", href: "#connect" },
];

export default function AuraiHero() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [email, setEmail] = useState("");

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed) return;
    window.alert(`Thanks for joining the list, ${trimmed}!`);
    setEmail("");
  };

  return (
    <>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600&display=swap"
      />
      <link
        rel="stylesheet"
        href="https://db.onlinewebfonts.com/c/304a6edcec9f8858eeaafc2ac18243f4?family=Askan+Light"
      />
      <style>{`
        .aurai-root {
          font-family: 'Inter', sans-serif;
          -webkit-font-smoothing: antialiased;
          -moz-osx-font-smoothing: grayscale;
        }
        .font-askan {
          font-family: 'Askan Light', serif;
        }
        .font-inter {
          font-family: 'Inter', sans-serif;
        }
      `}</style>

      <section className="aurai-root fixed inset-0 z-[100] h-screen w-full overflow-hidden bg-black">
        {/* Background Video */}
        <video
          autoPlay
          loop
          muted
          playsInline
          src={VIDEO_URL}
          className="h-full w-full object-cover object-[80%_center] md:object-[right_center] lg:object-center"
        />

        {/* Overlaid Content */}
        <div className="absolute inset-0 z-10 flex flex-col px-4 py-4 sm:px-10 sm:py-8 lg:px-12">
          {/* Navigation */}
          <nav className="relative flex items-center justify-between">
            {/* Left glassmorphism nav pill */}
            <div className="flex items-center rounded-2xl border border-white/10 bg-black/20 px-4 py-2.5 backdrop-blur-md sm:px-6 sm:py-4">
              <a href="#top" className="flex items-center gap-2.5 text-white">
                <svg
                  viewBox="0 0 256 256"
                  fill="currentColor"
                  className="h-5 w-5 sm:h-7 sm:w-7"
                  aria-hidden="true"
                >
                  <path d="M 228 0 C 172.772 0 128 44.772 128 100 L 128 0 L 0 0 L 0 28 C 0 83.228 44.772 128 100 128 L 0 128 L 0 256 L 28 256 C 83.228 256 128 211.228 128 156 L 128 256 L 256 256 L 256 228 C 256 172.772 211.228 128 156 128 L 256 128 L 256 0 Z" />
                </svg>
                <span className="font-askan text-base tracking-wide text-white sm:text-xl">
                  Aurai
                </span>
              </a>

              <button
                type="button"
                aria-label={menuOpen ? "Close menu" : "Open menu"}
                aria-expanded={menuOpen}
                onClick={() => setMenuOpen((prev) => !prev)}
                className="ml-4 text-white transition-opacity hover:opacity-80 sm:ml-32 md:ml-64 lg:ml-96"
              >
                {menuOpen ? <X className="h-5 w-5 sm:h-6 sm:w-6" /> : <Menu className="h-5 w-5 sm:h-6 sm:w-6" />}
              </button>
            </div>

            {/* Right desktop CTA button */}
            <a
              href="#waitlist"
              className="hidden rounded-full bg-white px-6 py-3 text-sm font-medium text-gray-900 transition hover:bg-white/90 sm:block"
            >
              Join the list
            </a>
          </nav>

          {/* Mobile Menu Overlay */}
          {menuOpen && (
            <div className="absolute left-4 right-4 top-[4.5rem] z-20 rounded-2xl border border-white/10 bg-black/30 p-5 backdrop-blur-xl sm:hidden">
              <div className="flex flex-col gap-4">
                {MOBILE_LINKS.map((link) => (
                  <a
                    key={link.label}
                    href={link.href}
                    onClick={() => setMenuOpen(false)}
                    className="text-base font-medium text-white transition-opacity hover:opacity-80"
                  >
                    {link.label}
                  </a>
                ))}
                <button
                  type="button"
                  onClick={() => setMenuOpen(false)}
                  className="mt-1 w-full rounded-full bg-white px-6 py-3 text-sm font-medium text-gray-900"
                >
                  Join the list
                </button>
              </div>
            </div>
          )}

          {/* Mobile Spacer */}
          <div className="flex-1 sm:hidden" />

          {/* Main Content (Bottom-aligned) */}
          <div className="flex flex-col pb-4 sm:mt-auto sm:flex-1 sm:flex-row sm:items-end sm:justify-between sm:pb-12 lg:pb-16">
            {/* Left Column */}
            <div className="flex flex-col gap-4 sm:gap-5">
              <h1 className="font-askan max-w-[700px] text-[2rem] leading-[1.05] tracking-tight text-white sm:text-[3.5rem] md:text-[4.5rem] lg:text-[5.5rem]">
                Your calm is always within.
              </h1>

              <p className="max-w-[520px] text-xs leading-relaxed text-white/70 sm:text-base md:text-lg">
                Aurai is your always-on wellness companion. Built by leading therapists, it brings you the care and clarity right when you need it.
              </p>

              {/* Email Form */}
              <form
                id="waitlist"
                onSubmit={handleSubmit}
                className="relative mt-1 flex w-full max-w-[460px] items-center rounded-full border border-white/10 bg-black/30 backdrop-blur-md"
              >
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Your email address"
                  className="w-full rounded-full bg-transparent px-4 py-3 pr-28 text-sm text-white placeholder:text-white/50 focus:outline-none sm:px-6 sm:py-4 sm:pr-36"
                />
                <button
                  type="submit"
                  className="absolute right-1.5 rounded-full bg-white px-3 py-2 text-xs font-medium text-gray-900 transition hover:bg-white/90 sm:px-6 sm:py-3 sm:text-sm"
                >
                  Join the list
                </button>
              </form>

              {/* Feature Pills (Mobile Only) */}
              <div className="mt-2 flex flex-wrap gap-2 sm:hidden">
                {FEATURE_PILLS.map((label) => (
                  <span
                    key={label}
                    className="rounded-full border border-white/10 bg-black/30 px-3 py-1.5 text-xs text-white backdrop-blur-md"
                  >
                    {label}
                  </span>
                ))}
              </div>
            </div>

            {/* Right Column (Desktop Only) */}
            <div className="hidden flex-col items-end gap-2 self-end sm:flex">
              {FEATURE_PILLS.map((label) => (
                <span
                  key={label}
                  className="rounded-full border border-white/10 bg-black/30 px-4 py-2 text-xs text-white backdrop-blur-md sm:text-sm"
                >
                  {label}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
