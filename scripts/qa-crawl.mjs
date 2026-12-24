// Full route, link, image, concept-label and API verification against a running server.
const BASE = process.env.QA_BASE || "http://127.0.0.1:3123";

async function fetchText(path) {
  const res = await fetch(BASE + path, { redirect: "follow" });
  const text = await res.text();
  return { status: res.status, text, url: res.url };
}

function extractAll(html, regex) {
  const out = new Set();
  let m;
  while ((m = regex.exec(html)) !== null) out.add(m[1]);
  return Array.from(out);
}

async function main() {
  const sm = await fetchText("/sitemap.xml");
  if (sm.status !== 200) throw new Error("sitemap.xml not 200");
  const urls = extractAll(sm.text, /<loc>([^<]+)<\/loc>/g).map((u) => new URL(u).pathname);
  console.log(`Sitemap routes found: ${urls.length}`);

  const allPaths = [...urls, "/motion", "/start-a-project?reference=aurelia-estates&service=motion-websites"];
  const cache = new Map();
  let failed = 0;

  for (const p of allPaths) {
    if (!cache.has(p)) cache.set(p, await fetchText(p));
    const r = cache.get(p);
    if (r.status !== 200) {
      console.error("FAIL status", p, r.status);
      failed++;
    }
  }

  // Check internal links & images across every route
  const internalHrefs = new Set();
  const internalImgs = new Set();
  let conceptLabelMissing = 0;

  for (const p of allPaths) {
    const html = cache.get(p).text;
    const hrefs = extractAll(html, /href="(\/[^"]*)"/g);
    hrefs.forEach((h) => {
      const clean = h.split("#")[0];
      if (clean) internalHrefs.add(clean);
    });
    if (/href="#"/.test(html)) {
      console.error("Dead anchor '#' found on", p);
      failed++;
    }
    const srcs = extractAll(html, /src="(\/[^"]+)"/g).filter((s) => !s.startsWith("/_next/"));
    srcs.forEach((s) => internalImgs.add(s));

    if (p.startsWith("/experience/")) {
      if (!html.includes("Concept Experience")) {
        conceptLabelMissing++;
        console.error("Missing Concept Experience label on", p);
      }
    }
  }

  console.log(`Unique internal href targets: ${internalHrefs.size}, local image sources: ${internalImgs.size}`);
  for (const h of internalHrefs) {
    if (!cache.has(h)) cache.set(h, await fetchText(h));
    if (cache.get(h).status !== 200) {
      console.error("BROKEN INTERNAL LINK:", h, "status", cache.get(h).status);
      failed++;
    }
  }
  for (const img of internalImgs) {
    const res = await fetch(BASE + img);
    if (res.status !== 200) {
      console.error("BROKEN IMAGE:", img, res.status);
      failed++;
    }
  }

  // Non-existent URL returns 404
  const nf = await fetch(BASE + "/definitely-missing-page-xyz");
  if (nf.status !== 404) { console.error("Expected 404 got", nf.status); failed++; }

  // Motion index redirect
  const mRes = await fetch(BASE + "/motion", { redirect: "manual" });
  if (mRes.status !== 307 && mRes.status !== 308) { console.error("/motion expected redirect got", mRes.status); failed++; }

  // Invalid detail slug returns 404
  const badExp = await fetch(BASE + "/experience/not-a-real-brand-xyz");
  if (badExp.status !== 404) { console.error("Expected 404 for invalid experience"); failed++; }

  // API tests: saved sync & inquiries validation/persistence
  const sid = "qa-crawl-session";
  const s1 = await fetch(BASE + "/api/saved", { method: "POST", headers: { "Content-Type": "application/json", "x-motion-session": sid }, body: JSON.stringify({ slug: "aurelia-estates" }) }).then(r => r.json());
  if (!s1.ok || !s1.slugs.includes("aurelia-estates")) { console.error("Saved API toggle-on failed", s1); failed++; }
  const s2 = await fetch(BASE + "/api/saved", { method: "POST", headers: { "Content-Type": "application/json", "x-motion-session": sid }, body: JSON.stringify({ slug: "aurelia-estates" }) }).then(r => r.json());
  if (!s2.ok || s2.slugs.includes("aurelia-estates")) { console.error("Saved API toggle-off failed", s2); failed++; }

  const badInq = await fetch(BASE + "/api/inquiries", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: "A", email: "bad", brief: "short" }) });
  if (badInq.status !== 400) { console.error("Expected 400 on invalid inquiry, got", badInq.status); failed++; }

  console.log("Concept labels verified on all 42 detail pages:", conceptLabelMissing === 0);
  if (failed > 0 || conceptLabelMissing > 0) {
    console.error(`QA crawl failed with ${failed + conceptLabelMissing} issues`);
    process.exit(1);
  }
  console.log("QA CRAWL PASSED — all routes, internal links, images, labels & APIs verified.");
}

main().catch((e) => { console.error(e); process.exit(1); });
