export interface PromptEntry {
  title: string;
  stack: string;
  summary: string;
  prompt: string;
}

export const PROMPTS_BY_SLUG: Record<string, PromptEntry> = {
  fuzzhollow: {
    title: "Fuzzhollow — WebGL2 Real-Time Fur Ring Hero",
    stack: "HTML · CSS · Plain JS · WebGL2 · GLSL",
    summary: "One-screen music studio hero with 190,000 instanced fur strands, frosted-glass split, spring-physics cursor brushing, and 4 smooth-blending color looks.",
    prompt: `Build a single self-contained index.html (inline CSS + plain JS, no frameworks, no libraries, no external images/videos) for a fictional music studio called "Fuzzhollow".

Key specs:
- Font: Google Fonts Poppins (600, 700, 800, display=block). Title: "Fuzzhollow · Music studio".
- Favicon: inline SVG ring (32x32, r=10, stroke 9px #e23a5f).
- Four color looks cycled via arrows and Left/Right arrow keys with 0.9s smoothstep blends:
  1. Sunset: bgR #fcbfac, bgL #e8a5ac, ink #521a27, furA #fc7e55, furB #e23a5f, rootA #c5421f, rootB #9c163a, tipA #ffdccb, tipB #ffbdc4, frost 0
  2. Candy floss: bgR #f5cfe0, bgL #ecbfd3, ink #4b2446, furA #f28db8, furB #6aa8ee, rootA #cc4f88, rootB #3f70c4, tipA #ffe3ee, tipB #dcecff, frost 0.05
  3. Little chick: bgR #fbe9c4, bgL #eccca5, ink #4a3510, furA #fbcb3c, furB #f3a91c, rootA #d68c12, rootB #bd6d0c, tipA #fff0b4, tipB #ffe08e, frost 0.05
  4. Frosted berry: bgR #f3c0c3, bgL #e6afb4, ink #4a1226, furA #c23a62, furB #a42a52, rootA #7d1438, rootB #64102e, tipA #fff1ec, tipB #ffe6e6, frost 0.5
- Design unit: --u: min(100vw / 1440, 100vh / 900) in landscape; min(100vw / 390, 100vh / 760) under @media (max-aspect-ratio: 1/1).
- Exact copy: Nav ("Mixing", "Records", "Bookings"), Tagline ("Write it | Record it | Release it."), Headline ("Sound" / "You Can" / "Hold"), Button ("BOOK A DAY").
- Real-time WebGL2 hair ring: 190,000 instanced 6-segment ribbons (120,000 when shorter side < 600px), torus R=0.275, r=0.092, camera z=3.6, jittered 62x19 tuft centers, 7% stray hairs, 28% guard hairs, solid core torus 2% thinner.
- Motion: monotone cubic spline through 13 keyframes (0.00s–3.35s) played forward and reversed as a seamless 6.7s loop.
- Two-pass frosted glass: full-size sharp pass on right half, 200px-tall soft pass (30,000 strands) blurred twice with separable Gaussian (sigma 3.6, radius 14), composited on exact center split with no dividing line.
- Interactive 96x28 spring-physics brush grid pushed by pointer movement/velocity, clamped to ±1.8, keeping strand length within 8%.
- UI controls: Like (heart pop), Pause/Play easing, Copy Link (globe swaps to tick for 1.4s), Menu icon morphing into X with frosted dropdown panel.
- Include reduced-motion handling, slow-machine adaptive quality tiers, zero-size ResizeObserver guard, and CSS gradient ring fallback if WebGL2 is unavailable.`,
  },
  mindai: {
    title: "MindAI — Mouse-Scrub 3D Video Hero",
    stack: "HTML · CSS · WAAPI · Questrial",
    summary: "Full-viewport hero using an exact 1594×987 rem unit system, multiply-blended masked video figure, and seek-gated 24fps mouse-scrub interaction.",
    prompt: `Build a single self-contained public/index.html (no build step, no framework, no local assets — only absolute https URLs) for a product called "MindAI".

Key specs:
- Title: "MindAI — Where Your Mind Meets the Impossible". Never scrolls (overflow: hidden).
- Font: Google Fonts Questrial (display=block). Body background #F6EAF2, ink #000000.
- Exact unit system: html { font-size: min(calc(100vw / 1594), calc(100vh / 987), 1.75px); } with 100dvh support.
- 7 anchor pin classes: .pin-tl, .pin-tc, .pin-tr, .pin-ml, .pin-mr, .pin-bl, .pin-br.
- Masked video figure: src="https://d2ol7oe51mr4n9.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/24f3c998-86fb-4f1d-9906-07c7fa740f8a.mp4", muted playsinline loop preload="auto", brightness(1.18) saturate(1.22), mix-blend-mode: multiply, soft edge mask gradients on top/sides.
- Exact copy: Two-column nav ("Experience / Pricing / FAQ" and "Resources / Support / Doc"), headline ("Where Your Mind / Meets the Impossible" with per-word letter-spacing), blurb ("MindAI is a new way to interact with technology a cognitive system that understands your vision."), three pill tags ("Vision", "Lifestyle", "Mind").
- Mouse-scrub video controller (separate IIFE): SENSITIVITY = 0.8, EPSILON = 0.04, seek-gated pump() with 'seeked' listener, move LEFT = forward / RIGHT = back, resets prevX on mouseleave/blur/visibilitychange, holds opening frame on reduced motion, autoplays on touch devices.
- WAAPI entrance timeline with pre-paint data-anim="pending" guard and font + video loadeddata start gate (400ms floor).
- 4 independent responsive switches: density (coarse pointer / <=999px), proportion (13:10–31:20), stack (720×1040 frame), mobile (360px frame with literal px tap targets).`,
  },
  "vibrant-wellness": {
    title: "Vibrant Wellness — Liquid Glass Video Hero",
    stack: "React · TypeScript · Tailwind CSS · Lucide",
    summary: "Full-screen holistic wellness hero with looping atmospheric video, gradient mask-composite liquid glass borders, overlapping avatar badge, and bottom stats.",
    prompt: `Build a single-page hero landing page for a holistic wellness brand called "Vibrant Wellness" using React, TypeScript, Tailwind CSS, and Lucide React icons.

Key specs:
- Font: Google Fonts Inter (weights 300, 400, 500, 600, 700).
- Full-viewport (100vh) looping, muted, autoPlay, playsInline background video (object-cover):
  https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260715_082433_69699cf8-444b-4484-93cc-053e57896dfd.mp4
- Custom .liquid-glass class: background rgba(255,255,255,0.01), background-blend-mode luminosity, backdrop-filter blur(4px), inset highlight shadow, and a ::before pseudo-element rendering a 1.4px vertical white gradient border via mask-composite: exclude.
- Top nav: custom white SVG logo (viewBox 0 0 256 256), desktop centered liquid-glass nav pill ("Home", "Our Approach", "Healing Methods"), desktop CircleUserRound liquid-glass icon button, mobile Menu/X animated icon swap button opening a full-screen black/80 backdrop-blur-xl overlay.
- Main content: liquid-glass badge with 4 overlapping Pexels avatars + "our path to natural wellness", H1 "Heal Your Body / Naturally" (letter-spacing -0.05em), subtitle "Holistic wellness. Transformative results.", liquid-glass CTA button "Begin Your Journey".
- Bottom stats row: 9-dot triangular icon + "48 Hours / Initial Consultation", and 3×3 checkerboard grid icon + "Initial Consultation / Healing Sessions".`,
  },
  aurai: {
    title: "Aurai — AI Wellness Companion Hero",
    stack: "React · TypeScript · Tailwind CSS · Askan Light",
    summary: "Always-on AI wellness companion hero with responsive focal video framing, dark frosted glass pills, pinwheel SVG logo, and inline waitlist form.",
    prompt: `Build a full-screen hero section landing page for "Aurai" — an always-on AI wellness companion.

Key specs:
- Page title: "Aurai - Always-On Wellness Companion".
- Fonts: Askan Light (onlinewebfonts) for brand/heading and Google Fonts Inter (300, 400, 500, 600) for UI/body.
- Full-screen autoPlay, loop, muted, playsInline background video (no dark overlay):
  https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260618_174853_aac61aa2-0f3f-4cf1-bc78-7f657dd11164.mp4
  Focal points: object-[80%_center] mobile, md:object-[right_center] tablet, lg:object-center desktop.
- Top nav: left glassmorphic pill (bg-black/20 backdrop-blur-md rounded-2xl border-white/10) with 4-petal pinwheel SVG logo, "Aurai" brand text, and hamburger Menu/X toggle; right desktop white pill button "Join the list".
- Mobile menu overlay: bg-black/30 backdrop-blur-xl rounded-2xl with "Story", "Benefits", "Connect" links and full-width "Join the list" button.
- Bottom-aligned content: H1 "Your calm is always within.", subtitle "Aurai is your always-on wellness companion. Built by leading therapists, it brings you the care and clarity right when you need it.", pill email form with inline white "Join the list" submit button (alerts entered email), and three glass feature pills ("Smart Therapy", "Real-time Healing", "Insights into outcomes").`,
  },
};
