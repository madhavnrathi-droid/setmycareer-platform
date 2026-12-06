#!/usr/bin/env node
//
// Generates the site's raster brand assets from the official mark and self-hosted fonts:
//   public/og.png               1200x630 social preview (WhatsApp, LinkedIn, Facebook, X
//                               do not render SVG, which og.svg was)
//   public/logo.png             512x512, for Organization schema
//   public/favicon.svg          vector tab icon
//   public/favicon-48.png       48x48 (Google shows favicons in results; multiple of 48)
//   public/apple-touch-icon.png 180x180
//   public/icon-192.png, icon-512.png   for site.webmanifest
//
// Run after changing the mark or the OG wording:  npm run brand:assets
// Uses puppeteer-core (installed with lighthouse) and the local Chrome.

import fs from "node:fs/promises"
import path from "node:path"
import puppeteer from "puppeteer-core"

const ROOT = process.cwd()
const PUB = path.join(ROOT, "public")
const MARK = (await fs.readFile(path.join(ROOT, "..", "counselor", "src", "components", "brand", "Logo.tsx"), "utf8"))
  .match(/<path d="([^"]+)"/)[1]
const font = (f) => `url(data:font/woff2;base64,${Buffer.from(f).toString("base64")})`
const plex = await fs.readFile(path.join(PUB, "fonts", "ibm-plex-sans-118b756c.woff2"))
const cambo = await fs.readFile(path.join(PUB, "fonts", "cambo-55debed0.woff2"))

const markSvg = (fill, size) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${Math.round(size * 124.52 / 119.41)}" viewBox="0 0 119.41 124.52" fill="${fill}"><path d="${MARK}"/></svg>`

// favicon.svg: white mark on an ink tile, so it reads on light and dark browser tabs
const faviconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128"><rect width="128" height="128" rx="26" fill="#231f20"/><g transform="translate(19 17) scale(0.754)" fill="#ffffff"><path d="${MARK}"/></g></svg>`

const OG_HTML = `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:Plex;src:${font(plex)};font-weight:200 700}
@font-face{font-family:Cambo;src:${font(cambo)}}
*{margin:0;box-sizing:border-box}
body{width:1200px;height:630px;background:#0b0b0b;color:#fff;font-family:Plex,sans-serif;position:relative;overflow:hidden}
.glow{position:absolute;right:-180px;top:-160px;width:760px;height:760px;border-radius:50%;
  background:radial-gradient(circle at 40% 40%,#2b8cbf 0%,#1d4f9a 35%,#4b2a8a 62%,transparent 72%);opacity:.85;filter:blur(6px)}
.pad{position:absolute;inset:72px 80px}
.lock{display:flex;align-items:center;gap:18px}
.word{font-family:Cambo,serif;font-size:40px;letter-spacing:-.01em}
h1{position:absolute;left:0;bottom:118px;font-weight:300;font-size:72px;line-height:1.02;letter-spacing:-.03em;max-width:900px}
h1 b{font-weight:600}
.sub{position:absolute;left:0;bottom:44px;font-size:24px;color:#cfd6dc}
.url{position:absolute;right:0;top:14px;font-size:20px;letter-spacing:.14em;text-transform:uppercase;color:#9fb6c6}
</style></head><body><div class="glow"></div><div class="pad">
<div class="lock">${markSvg("#fff", 52)}<span class="word">Setmycareer</span></div>
<h1>Find the career that fits.<br><b>Decide with evidence.</b></h1>
<div class="sub">Career tests and counselling for students, parents and professionals. Since 2010.</div>
<div class="url">setmycareer.com</div></div></body></html>`

const tile = (size, pad) => `<!doctype html><html><body style="margin:0;width:${size}px;height:${size}px;background:#231f20;display:grid;place-items:center">${markSvg("#fff", Math.round(size * (1 - pad * 2)))}</body></html>`

const b = await puppeteer.launch({ executablePath: process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: "new" })
async function shoot(html, w, h, out) {
  const pg = await b.newPage()
  await pg.setViewport({ width: w, height: h, deviceScaleFactor: 1 })
  await pg.setContent(html, { waitUntil: "load" })
  await pg.evaluate(() => document.fonts.ready)
  await pg.screenshot({ path: path.join(PUB, out), type: "png", clip: { x: 0, y: 0, width: w, height: h } })
  await pg.close()
}
try {
  await shoot(OG_HTML, 1200, 630, "og.png")
  await shoot(tile(512, 0.18), 512, 512, "logo.png")
  await shoot(tile(512, 0.18), 512, 512, "icon-512.png")
  await shoot(tile(192, 0.18), 192, 192, "icon-192.png")
  await shoot(tile(180, 0.16), 180, 180, "apple-touch-icon.png")
  await shoot(tile(48, 0.12), 48, 48, "favicon-48.png")
} finally {
  await b.close()
}
await fs.writeFile(path.join(PUB, "favicon.svg"), faviconSvg)
await fs.writeFile(path.join(PUB, "site.webmanifest"), JSON.stringify({
  name: "SetMyCareer",
  short_name: "SetMyCareer",
  icons: [
    { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
    { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
  ],
  theme_color: "#0b0b0b",
  background_color: "#ffffff",
  display: "standalone",
  start_url: "/",
}, null, 2) + "\n")
for (const f of ["og.png", "logo.png", "favicon-48.png", "apple-touch-icon.png", "icon-192.png", "icon-512.png", "favicon.svg", "site.webmanifest"]) {
  const s = await fs.stat(path.join(PUB, f))
  console.log(`${f.padEnd(22)} ${(s.size / 1024).toFixed(1)} KB`)
}
