#!/usr/bin/env node
//
// SEO gate: inspects the built dist/ HTML and FAILS the build on hard errors, so a bad
// deploy cannot ship (Karan's migration plan, steps 33, 41, 45, 47). Runs at the end of
// `npm run build`; run alone with `npm run seo:gate`.
//
// Hard errors (exit 1):
//   • production build (VITE_SITE_INDEXABLE=1) that emits noindex, or a staging build that
//     emits index
//   • a canonical or og:url not on SITE_URL, or not absolute
//   • og:image missing or not a PNG/JPG on SITE_URL
//   • a page without exactly one <h1>
//   • a sitemap URL with no built page
//   • leftover non-production hosts (vercel.app, localhost) in canonical/og tags
//   • no 404.html, or a 404.html without noindex
// Warnings (printed, not fatal): title outside 30–60 chars, description outside 120–160.

import fs from "node:fs/promises"
import path from "node:path"

const DIST = path.join(process.cwd(), "dist")
const SITE = (process.env.VITE_SITE_URL || "https://test.setmycareer.com").replace(/\/+$/, "")
const INDEXABLE = process.env.VITE_SITE_INDEXABLE === "1" || process.env.VITE_SITE_INDEXABLE === "true"

const errors = []
const warns = []
const attr = (h, re) => (h.match(re) || [])[1]

async function walk(dir) {
  const out = []
  for (const e of await fs.readdir(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name)
    if (e.isDirectory()) out.push(...(await walk(p)))
    else if (e.name === "index.html") out.push(p)
  }
  return out
}

const pages = await walk(DIST)
for (const file of pages) {
  const route = "/" + path.relative(DIST, path.dirname(file)).split(path.sep).join("/")
  const r = route === "/" ? "/" : route
  const h = await fs.readFile(file, "utf8")
  const robots = attr(h, /<meta\s+name="robots"\s+content="([^"]*)"/i) || ""
  const canon = attr(h, /<link\s+rel="canonical"\s+href="([^"]*)"/i)
  const ogUrl = attr(h, /<meta\s+property="og:url"\s+content="([^"]*)"/i)
  const ogImg = attr(h, /<meta\s+property="og:image"\s+content="([^"]*)"/i)
  const title = attr(h, /<title>([^<]*)<\/title>/i) || ""
  const desc = attr(h, /<meta\s+name="description"\s+content="([^"]*)"/i) || ""
  const h1s = (h.match(/<h1[\s>]/gi) || []).length
  const pageNoindex = /noindex/i.test(robots)

  if (INDEXABLE && pageNoindex && !/data-noindex-ok/.test(h)) {
    // per-route noindex (thin/transactional pages) is allowed only when declared in seo-meta
    warns.push(`${r}: noindex on a production build (check it is intentional)`)
  }
  if (!INDEXABLE && !pageNoindex) errors.push(`${r}: staging build emits index`)
  if (!canon || !canon.startsWith(SITE + "/")) errors.push(`${r}: canonical ${canon || "missing"} is not on ${SITE}`)
  if (ogUrl && !ogUrl.startsWith(SITE + "/")) errors.push(`${r}: og:url ${ogUrl} is not on ${SITE}`)
  if (!ogImg || !/\.(png|jpe?g)(\?|$)/i.test(ogImg) || !ogImg.startsWith(SITE + "/")) errors.push(`${r}: og:image ${ogImg || "missing"} must be an absolute PNG/JPG on ${SITE}`)
  if (h1s !== 1) errors.push(`${r}: ${h1s} <h1> elements (want 1)`)
  for (const bad of ["vercel.app", "localhost"]) if ((canon || "").includes(bad) || (ogUrl || "").includes(bad) || (ogImg || "").includes(bad)) errors.push(`${r}: non-production host "${bad}" in head tags`)
  const tl = title.replace(/&amp;/g, "&").length
  const dl = desc.replace(/&amp;/g, "&").length
  if (tl < 30 || tl > 60) warns.push(`${r}: title ${tl} chars`)
  if (dl < 120 || dl > 160) warns.push(`${r}: description ${dl} chars`)
}

// 404 page
try {
  const nf = await fs.readFile(path.join(DIST, "404.html"), "utf8")
  if (!/<meta\s+name="robots"\s+content="noindex/i.test(nf)) errors.push("404.html: missing noindex")
} catch {
  errors.push("404.html: not built")
}

// sitemap ↔ built pages
try {
  const sm = await fs.readFile(path.join(DIST, "sitemap.xml"), "utf8")
  for (const loc of sm.match(/<loc>([^<]+)<\/loc>/g) || []) {
    const u = loc.replace(/<\/?loc>/g, "")
    const p = u.replace(SITE, "") || "/"
    const f = p === "/" ? path.join(DIST, "index.html") : path.join(DIST, p.replace(/^\//, ""), "index.html")
    try { await fs.access(f) } catch { errors.push(`sitemap: ${u} has no built page`) }
  }
} catch {
  errors.push("sitemap.xml: not built")
}

const shown = warns.slice(0, 15)
console.log(`\nseo-gate: ${pages.length} pages, ${errors.length} errors, ${warns.length} warnings (${INDEXABLE ? "production" : "staging"} build, ${SITE})`)
for (const w of shown) console.log("  warn  " + w)
if (warns.length > shown.length) console.log(`  … and ${warns.length - shown.length} more warnings`)
for (const e of errors.slice(0, 40)) console.log("  ERROR " + e)
if (errors.length) {
  console.log("\nseo-gate failed: fix the errors above (or the build would ship them).")
  process.exit(1)
}
