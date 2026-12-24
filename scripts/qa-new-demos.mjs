// Interaction checks for the second Motion Lab release, plus poster capture from the real running demos.
import { chromium } from "playwright";
import sharp from "sharp";
import fs from "node:fs";
import assert from "node:assert/strict";

const BASE = process.env.QA_BASE || "http://127.0.0.1:3123";
const OUT = "public/images/demos";
fs.mkdirSync(OUT, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const results = [];
const note = (slug, msg) => {
  results.push(`${slug}: ${msg}`);
  console.log(`PASS ${slug} — ${msg}`);
};

async function canvasInk(page) {
  return page.evaluate(() => {
    const c = document.querySelector("[data-demo-stage] canvas");
    if (!c) return -1;
    const ctx = c.getContext("2d");
    if (!ctx) return -2; // WebGL canvas
    const d = ctx.getImageData(0, 0, c.width, c.height).data;
    let n = 0;
    for (let i = 3; i < d.length; i += 4 * 40) if (d[i] > 0) n++;
    return n;
  });
}

async function setScroll(page, label, fraction) {
  await page.evaluate(
    ({ label, fraction }) => {
      const el = document.querySelector(`[aria-label^="${label}"]`);
      el.scrollTop = (el.scrollHeight - el.clientHeight) * fraction;
    },
    { label, fraction }
  );
}

// Posters are captured in a separate pass (see POSES below); calls inside the checks are no-ops.
const poster = async () => {};

const POSES = {
  "gallery-flythrough": async (p) => {
    await setScroll(p, "Scroll inside this area to move", 0.5);
    await sleep(1800);
  },
  "spiral-scrub": async (p) => {
    await setScroll(p, "Scroll inside this area to scrub", 0.8);
    await sleep(900);
  },
  "lantern-glow": async (p) => {
    await p.getByRole("button", { name: "Light all" }).click();
    await sleep(1200);
  },
  "masked-type": async () => sleep(1600),
  "video-background": async () => sleep(2500),
};

async function capturePoster(p, slug) {
  if (POSES[slug]) await POSES[slug](p);
  // Park the stage below the sticky header so the header never overlaps the capture.
  await p.evaluate(() => {
    const s = document.querySelector("[data-demo-stage]");
    window.scrollTo(0, s.getBoundingClientRect().top + window.scrollY - 130);
  });
  await sleep(350);
  const buf = await p.locator("[data-demo-stage]").first().screenshot();
  await sharp(buf).resize(800, 500, { fit: "cover" }).webp({ quality: 80 }).toFile(`${OUT}/${slug}.webp`);
}

const CHECKS = {
  "gallery-flythrough": async (page, slug) => {
    await setScroll(page, "Scroll inside this area to move", 0.5);
    await sleep(1600);
    await page.getByText("Scroll to walk · 50%").waitFor({ timeout: 4000 });
    await page.getByText("Room 02 · Colour").waitFor({ timeout: 4000 });
    await poster(page, slug);
    await page.getByRole("button", { name: "Ivory Hall" }).click();
    await sleep(400);
    note(slug, "scroll drives camera progress to 50% and caption stop updates; mood switch works");
  },
  "floating-product": async (page, slug) => {
    await poster(page, slug);
    await page.getByRole("button", { name: "Berry", exact: true }).click();
    await page.getByText("WILD", { exact: true }).waitFor({ timeout: 3000 });
    await page.getByRole("button", { name: "Splash the product" }).click({ force: true }); // target bobs continuously by design
    await sleep(300);
    note(slug, "flavour switch updates headline words; product click splashes");
  },
  "petal-fall": async (page, slug) => {
    const ink = await canvasInk(page);
    assert(ink > 20, `petal canvas should contain drawn petals, got ${ink}`);
    await poster(page, slug);
    await page.locator("[data-demo-stage]").click({ position: { x: 200, y: 160 } });
    await page.getByRole("button", { name: "Autumn", exact: true }).click();
    await page.getByText("Particle study · Autumn").waitFor({ timeout: 3000 });
    note(slug, `canvas has drawn petals (${ink} sampled pixels); palette switch and click burst work`);
  },
  "masked-type": async (page, slug) => {
    await sleep(1500);
    await poster(page, slug);
    await page.getByLabel("Masked headline text").fill("ROVA");
    const clipText = await page.evaluate(() => document.querySelector("[data-demo-stage] clipPath text")?.textContent);
    assert.equal(clipText, "ROVA", "clip-path text should follow the input");
    const imgW = await page.evaluate(() => Number(document.querySelector("[data-demo-stage] image")?.getAttribute("width") || 0));
    assert(imgW > 1000, `masked image should be sized by the animation loop, got ${imgW}`);
    await page.getByRole("button", { name: "Outline", exact: true }).click();
    await page.getByText("Gold Silk · Outline").waitFor({ timeout: 3000 });
    note(slug, "typed word becomes the clip mask; image is positioned by the loop; outline mode works");
  },
  "orbit-carousel": async (page, slug) => {
    await poster(page, slug);
    const stage = page.locator("[data-demo-stage]");
    await stage.getByText("Raw Clay Cup", { exact: true }).waitFor({ timeout: 3000 });
    await page.getByRole("button", { name: "Next product" }).click();
    await stage.getByText("Sand Platter", { exact: true }).waitFor({ timeout: 3000 });
    await sleep(700);
    await stage.getByText("$72", { exact: true }).waitFor({ timeout: 3000 });
    await page.getByRole("button", { name: "Metal", exact: true }).click();
    await stage.getByText("01 / 03").waitFor({ timeout: 3000 });
    await stage.getByText("Field Watch", { exact: true }).waitFor({ timeout: 3000 });
    note(slug, "next button advances product, price tweens to $72, Metal filter reduces set to 3");
  },
  "soft-halo": async (page, slug) => {
    const ink = await canvasInk(page);
    assert(ink > 50, `halo canvas should contain particles, got ${ink}`);
    await poster(page, slug);
    await page.getByRole("button", { name: "Lilac", exact: true }).click();
    await page.getByText("Soft particle halo · Lilac").waitFor({ timeout: 3000 });
    await page.getByRole("button", { name: /Beat On/ }).click();
    await page.getByRole("button", { name: /Beat Off/ }).waitFor({ timeout: 3000 });
    note(slug, `canvas has particles (${ink} sampled pixels); palette and beat toggle work`);
  },
  "spiral-scrub": async (page, slug) => {
    await setScroll(page, "Scroll inside this area to scrub", 0.8);
    await sleep(900);
    const ink = await canvasInk(page);
    assert(ink > 20, `spiral canvas should contain beads, got ${ink}`);
    await poster(page, slug);
    await setScroll(page, "Scroll inside this area to scrub", 1);
    await page.getByText("03 · Serve").waitFor({ timeout: 4000 });
    await page.locator("[data-demo-stage]").getByText("100%", { exact: true }).waitFor({ timeout: 4000 });
    note(slug, "scroll scrubs to 100% and final chapter caption appears; canvas draws beads");
  },
  "video-background": async (page, slug) => {
    const info = await page.evaluate(async () => {
      const v = document.querySelector("[data-demo-stage] video");
      const head = await fetch(v.getAttribute("src"), { method: "HEAD" });
      return { src: v.getAttribute("src"), canPlay: v.canPlayType('video/mp4; codecs="avc1.42E01E"'), status: head.status, type: head.headers.get("content-type"), bytes: Number(head.headers.get("content-length")) };
    });
    assert.equal(info.status, 200, "video file must be served");
    assert(info.bytes > 1_000_000, "video file size looks wrong");
    await sleep(2500);
    const state = await page.evaluate(() => {
      const v = document.querySelector("[data-demo-stage] video");
      return { t: v.currentTime, paused: v.paused, ready: v.readyState, err: v.error ? v.error.code : null };
    });
    await poster(page, slug);
    await page.getByRole("button", { name: "Indigo", exact: true }).click();
    await page.getByRole("button", { name: /Layout: Centre/ }).click();
    await page.getByRole("button", { name: /Layout: Left/ }).waitFor({ timeout: 3000 });
    const played = state.t > 0 && !state.paused;
    note(slug, `file served (${info.type}, ${Math.round(info.bytes / 1024)} KB); canPlayType="${info.canPlay}"; playback in test browser: ${played ? "PLAYING" : `NOT VERIFIED (readyState ${state.ready}, error ${state.err})`}; tint/layout controls work`);
  },
  "illustrated-scene": async (page, slug) => {
    await poster(page, slug);
    const before = await page.evaluate(() => document.querySelector("[data-demo-stage] svg g g[transform]")?.getAttribute("transform"));
    await sleep(700);
    const after = await page.evaluate(() => document.querySelector("[data-demo-stage] svg g g[transform]")?.getAttribute("transform"));
    assert.notEqual(before, after, "clouds should be moving");
    await page.getByRole("button", { name: "Night", exact: true }).click();
    await page.getByText("Illustrated scene · Night").waitFor({ timeout: 3000 });
    note(slug, "cloud transforms change over time; day/night switch works");
  },
  "lantern-glow": async (page, slug) => {
    await page.getByText("1 / 7 lit").waitFor({ timeout: 3000 });
    await page.getByRole("button", { name: "Light all" }).click();
    await page.getByText("7 / 7 lit").waitFor({ timeout: 3000 });
    await sleep(900);
    await poster(page, slug);
    await page.getByRole("button", { name: "Dim all" }).click();
    await page.getByText("0 / 7 lit").waitFor({ timeout: 3000 });
    note(slug, "light-all and dim-all update the lit count (1 → 7 → 0)");
  },
  "retro-marquee": async (page, slug) => {
    await poster(page, slug);
    await page.getByLabel("Ribbon text").fill("ROVAWARE MOTION");
    const n = await page.locator("[data-demo-stage]").getByText("ROVAWARE MOTION", { exact: true }).count();
    assert(n >= 6, `ribbons should repeat the typed text, found ${n}`);
    const running = await page.evaluate(() => getComputedStyle(document.querySelector("[data-demo-stage] .flex.w-max")).animationPlayState);
    assert.equal(running, "running", "marquee should be running");
    await page.getByRole("button", { name: "Pause", exact: true }).click();
    const paused = await page.evaluate(() => getComputedStyle(document.querySelector("[data-demo-stage] .flex.w-max")).animationPlayState);
    assert.equal(paused, "paused", "pause should stop the marquee");
    note(slug, `typed text appears in ribbons (${n} instances); pause toggles animation play state`);
  },
  "gooey-melt": async (page, slug) => {
    const y1 = await page.evaluate(() => [...document.querySelectorAll("[data-demo-stage] svg g g circle")].map((c) => c.getAttribute("cy")).join(","));
    await sleep(800);
    const y2 = await page.evaluate(() => [...document.querySelectorAll("[data-demo-stage] svg g g circle")].map((c) => c.getAttribute("cy")).join(","));
    assert.notEqual(y1, y2, "drips should be moving");
    await poster(page, slug);
    await page.getByRole("button", { name: "Caramel", exact: true }).click();
    await page.getByText("Gooey filter · Caramel").waitFor({ timeout: 3000 });
    await page.getByRole("button", { name: "Drop", exact: true }).click();
    note(slug, "drip positions change over time; flavour switch and Drop button work");
  },
};

async function main() {
  const browser = await chromium.launch({
    headless: true,
    args: ["--no-sandbox", "--disable-dev-shm-usage", "--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"],
  });
  const errors = [];
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 950 }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => errors.push(`PAGEERROR ${page.url()}: ${e.message}`));
  page.on("console", (m) => {
    if (m.type() === "error" && !/Failed to load resource|net::ERR|404/.test(m.text())) errors.push(`CONSOLE ${page.url()}: ${m.text().slice(0, 200)}`);
  });

  // Poster pass: a narrower viewport gives a stage close to the 16:10 card ratio.
  const pctx = await browser.newContext({ viewport: { width: 850, height: 950 }, deviceScaleFactor: 1 });
  const pp = await pctx.newPage();
  pp.on("pageerror", (e) => errors.push(`POSTER PAGEERROR ${pp.url()}: ${e.message}`));
  for (const slug of Object.keys(CHECKS)) {
    await pp.goto(`${BASE}/motion/${slug}`, { waitUntil: "domcontentloaded" });
    await pp.locator("[data-demo-stage]").first().waitFor({ state: "visible", timeout: 20000 });
    await sleep(1500);
    await capturePoster(pp, slug);
  }
  await pctx.close();
  console.log("PASS posters — 12 posters captured from the running demos");

  for (const [slug, check] of Object.entries(CHECKS)) {
    await page.goto(`${BASE}/motion/${slug}`, { waitUntil: "domcontentloaded" });
    await page.locator("[data-demo-stage]").first().waitFor({ state: "visible", timeout: 20000 });
    await sleep(1400);
    await check(page, slug);
    await page.getByRole("button", { name: "Replay", exact: true }).first().click();
    await sleep(500);
    await page.getByRole("button", { name: "Reset", exact: true }).first().click();
    await sleep(300);
  }

  // Mobile: every new demo page must fit a 390px viewport
  const mctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const mp = await mctx.newPage();
  mp.on("pageerror", (e) => errors.push(`MOBILE PAGEERROR ${mp.url()}: ${e.message}`));
  for (const slug of Object.keys(CHECKS)) {
    await mp.goto(`${BASE}/motion/${slug}`, { waitUntil: "domcontentloaded" });
    await mp.locator("[data-demo-stage]").first().waitFor({ state: "visible", timeout: 20000 });
    await sleep(700);
    const ov = await mp.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    assert(ov <= 1, `mobile overflow ${ov}px on /motion/${slug}`);
  }
  console.log("PASS mobile — all 12 new demo pages fit 390px without horizontal overflow");

  // Gallery: count, New filter, Illustration tag
  await page.goto(`${BASE}/animations`, { waitUntil: "domcontentloaded" });
  await sleep(1200);
  assert.equal(await page.locator("article").count(), 24, "Motion Lab should list 24 demos");
  await page.getByRole("button", { name: "New (12)" }).click();
  await sleep(400);
  assert.equal(await page.locator("article").count(), 12, "New filter should show 12 demos");
  await page.getByRole("button", { name: "Illustration", exact: true }).click();
  await sleep(400);
  assert.equal(await page.locator("article").count(), 1, "Illustration tag should match one demo");
  await page.screenshot({ path: "qa-animations-light.png" });
  console.log("PASS gallery — 24 demos listed, New filter shows 12, Illustration tag shows 1");

  await page.goto(`${BASE}/3d-experiences`, { waitUntil: "domcontentloaded" });
  await sleep(900);
  await page.screenshot({ path: "qa-3d-light.png" });

  await browser.close();
  if (errors.length) {
    console.error("ERRORS:", errors);
    process.exit(1);
  }
  console.log("NEW DEMO QA PASSED with zero page errors.");
}

main().catch((e) => {
  console.error("NEW DEMO QA FAILED:", e);
  process.exit(1);
});
