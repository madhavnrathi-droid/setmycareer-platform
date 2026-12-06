#!/usr/bin/env node
//
// SEO + performance scorecard for the marketing site, built on free tools only.
//
//   npm run seo:score                         live site, default routes, mobile
//   npm run seo:score -- --desktop            desktop profile
//   npm run seo:score -- https://example.com /pricing /blog   any origin + routes
//
// What it runs:
//   1. Lighthouse (local, uses your installed Chrome; free and unlimited) per route:
//      Performance, Accessibility, Best Practices and SEO scores, plus LCP, CLS and TBT.
//   2. Google PageSpeed Insights field data (real Chrome users, the "Core Web Vitals" that
//      Search Console reports), only when PSI_API_KEY is set. The keyless quota is shared
//      worldwide and usually exhausted; a free key from Google Cloud gives 25,000/day.
//
// Writes reports/seo-scores/<date>-<profile>.json so runs can be compared over months.
// Thresholds follow Karan's migration plan (Appendix E): LCP <= 2.5 s, CLS <= 0.1.
//
// Note: while VITE_SITE_INDEXABLE is off, every page carries noindex on purpose, so the
// Lighthouse SEO score is capped (it flags "Page is blocked from indexing"). That one
// failing audit is expected on staging and is listed separately below.

import fs from "node:fs/promises"
import path from "node:path"
import lighthouse from "lighthouse"
import * as chromeLauncher from "chrome-launcher"

const args = process.argv.slice(2)
const desktop = args.includes("--desktop")
const positional = args.filter((a) => !a.startsWith("--"))
const BASE = (positional.find((a) => a.startsWith("http")) || "https://site-madhavs-projects-56d7586e.vercel.app").replace(/\/+$/, "")
const routes = positional.filter((a) => a.startsWith("/"))
const ROUTES = routes.length ? routes : ["/", "/product", "/pricing", "/career-counselling", "/career-test", "/cri", "/blog", "/counsellors"]
const profile = desktop ? "desktop" : "mobile"

const chrome = await chromeLauncher.launch({ chromeFlags: ["--headless=new", "--no-sandbox"] })
const rows = []
try {
  for (const route of ROUTES) {
    const url = BASE + route
    const r = await lighthouse(url, {
      port: chrome.port,
      output: "json",
      logLevel: "error",
      onlyCategories: ["performance", "accessibility", "best-practices", "seo"],
      formFactor: profile,
      screenEmulation: desktop ? { mobile: false, width: 1350, height: 940, deviceScaleFactor: 1, disabled: false } : undefined,
      throttlingMethod: "simulate",
    })
    const lhr = r.lhr
    const cat = (k) => Math.round((lhr.categories[k]?.score ?? 0) * 100)
    const num = (id) => lhr.audits[id]?.numericValue
    // SEO audits that failed, minus the deliberate staging noindex
    const seoFails = (lhr.categories.seo?.auditRefs ?? [])
      .map((a) => lhr.audits[a.id])
      .filter((a) => a && a.score !== null && a.score < 1 && a.scoreDisplayMode !== "notApplicable" && a.scoreDisplayMode !== "manual")
      .map((a) => a.id)
    rows.push({
      route,
      performance: cat("performance"),
      accessibility: cat("accessibility"),
      bestPractices: cat("best-practices"),
      seo: cat("seo"),
      lcpS: +(num("largest-contentful-paint") / 1000).toFixed(2),
      cls: +(+num("cumulative-layout-shift")).toFixed(3),
      tbtMs: Math.round(num("total-blocking-time")),
      seoFails: seoFails.filter((id) => id !== "is-crawlable"),
      blockedFromIndexing: seoFails.includes("is-crawlable"),
    })
    const x = rows.at(-1)
    console.log(`${route.padEnd(22)} perf ${String(x.performance).padStart(3)}  a11y ${String(x.accessibility).padStart(3)}  bp ${String(x.bestPractices).padStart(3)}  seo ${String(x.seo).padStart(3)}  LCP ${x.lcpS}s${x.lcpS > 2.5 ? "!" : ""}  CLS ${x.cls}${x.cls > 0.1 ? "!" : ""}  TBT ${x.tbtMs}ms${x.seoFails.length ? "  seo-fails: " + x.seoFails.join(",") : ""}`)
  }
} finally {
  await chrome.kill()
}

// Real-user field data (Core Web Vitals), when a key is available.
let field = null
if (process.env.PSI_API_KEY) {
  const q = new URLSearchParams({ url: BASE + "/", strategy: profile, key: process.env.PSI_API_KEY })
  const res = await fetch(`https://www.googleapis.com/pagespeedonline/v5/runPagespeed?${q}`)
  const d = await res.json()
  field = d.originLoadingExperience?.metrics ?? d.error?.message ?? "no field data yet (needs real traffic)"
  console.log("\nfield data (origin):", typeof field === "string" ? field : Object.fromEntries(Object.entries(field).map(([k, v]) => [k, `${v.percentile} (${v.category})`])))
} else {
  console.log("\n(set PSI_API_KEY for real-user Core Web Vitals from PageSpeed Insights)")
}

if (rows.some((r) => r.blockedFromIndexing)) console.log("note: pages are noindex (staging flag). Expected until VITE_SITE_INDEXABLE=1 at cutover.")

const dir = path.join(process.cwd(), "reports", "seo-scores")
await fs.mkdir(dir, { recursive: true })
const file = path.join(dir, `${new Date().toISOString().slice(0, 10)}-${profile}.json`)
await fs.writeFile(file, JSON.stringify({ base: BASE, profile, at: new Date().toISOString(), rows, field }, null, 2))
console.log(`\nreport: ${path.relative(process.cwd(), file)}`)
