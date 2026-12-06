# SetMyCareer marketing website: audit, selling plan and SEO roadmap

Prepared 6 December 2026 for the new site (`site/`, live at
site-madhavs-projects-56d7586e.vercel.app, to become test.setmycareer.com and then
setmycareer.com). Sources: a crawl and screenshots of the live site, Lighthouse, Karan
Aiyappa's *SetMyCareer Website Migration Plan* (24 Nov 2026, 192 steps), his schema specs
(30 Nov) and keyword map (27 Jul), and first screens of Stripe, Clay, Antimetal, Google
DeepMind, Razorpay, Mindler, iDreamCareer and upGrad. Related: `LIVE-SITE-FIXES.md`
(patches for the old .php site), `AEO-PLAN.md`, `PERF-FINDINGS.md`.

---

## 1. What is wrong today (flaws, ranked)

### Breaks things or costs leads
1. **On phones, the Compass chat pill sits on top of the main button** on
   `/career-counselling`, and on body text on `/product` and `/career-test`. With the
   cookie bar it covers about a quarter of the screen.
2. **The home hero starts halfway down the phone.** The first screen is a dot pattern; the
   headline appears at mid-screen.
3. **Social previews are broken.** `og:image` is an SVG (`/og.svg`), which WhatsApp,
   LinkedIn, Facebook and X do not show. It also points at test.setmycareer.com, which
   still serves the old IIS site. Most parents will meet SetMyCareer through a WhatsApp
   link, so this matters more than almost anything else on this list.
4. **No favicon and no web manifest.** Browser tabs, bookmarks and Google results show a
   blank icon.
5. **Unknown URLs return HTTP 200** (the app shell) instead of 404 (Karan, step 45).
6. **Largest Contentful Paint is 2.7–3.1 s on mobile** on most pages (target 2.5 s).
   Home is 3.1 s.
7. **No security headers** beyond HSTS (Karan, step 48).
8. **No phone number, WhatsApp button or address anywhere on the first screen.** Every
   Indian competitor puts one in the nav.

### Weakens the sale
9. **It reads like a design journal, not a service for parents.** "Measured, then yours"
   and "The largest decision of a life is made on its thinnest evidence" are elegant but
   don't say *what you get, for whom, at what price*. A parent can't tell in five seconds
   that this is career counselling for their Class 10 child.
10. **No people.** No founder, no counsellor faces, no students. The product sells trust
    in a person's judgement and the site shows none.
11. **No proof above the fold.** Founded 2010, families helped, schools, Google rating,
    press: none appears until deep in the page, if at all.
12. **No product on screen.** We have real screenshots of the report, dashboard and test
    room, but the hero shows an abstract field.
13. **Pricing page opens with "Every fee on this page is a rounding error".** For a
    price-sensitive Indian parent that reads as dismissive. Lead with what the money buys.
14. **Black and white everywhere.** It looks premium to designers. To parents it looks
    severe, and it makes every section feel the same.
15. **Long grey paragraphs** at 13–15 px on mobile, full of abstract nouns.
16. **Seven nav dropdowns.** Parents need three choices: student, professional, school.

### SEO gaps against Karan's plan (Phase 2, test site)
| Step | Item | Status |
|---|---|---|
| 31 | One `SITE_URL` per environment | Done (`VITE_SITE_URL`) |
| 32 | Canonical, og:url absolute | Done (host waits for DNS flip) |
| 33 | robots meta env-driven | Done (`VITE_SITE_INDEXABLE`); CI check missing |
| 34 | Content renders without JS | Done (prerendered, 260+ routes) |
| 35 | PNG OG image 1200×630 | **Missing** |
| 36–37 | Titles 50–60, descriptions 120–155 | Done except `/career-counselling` (164) |
| 38 | One H1 per page | Done |
| 39 | Favicon, apple-touch-icon, manifest | **Missing** |
| 40 | `lang="en-IN"`, viewport | Done |
| 45 | 404 returns 404 | **Missing** |
| 46–47 | robots.txt and sitemap generated | Done |
| 48 | Security headers | **Missing** |
| 51 | JSON-LD (Organization, WebSite, Breadcrumb, Service) | Done; Person and BlogPosting to align with Karan's spec |
| 30 | Vercel Deployment Protection on test hosts | **Missing** (only noindex today) |

---

## 2. Selling to Indian families: what to change

### Who decides
Students search; **parents pay and decide.** Professionals decide for themselves. The
first screen must fork cleanly: *For my child (Class 8–12)* / *For me (college or
working)*. Karan's step 75 says the same.

### What Indian buyers look for, in order
1. **A human they can call.** Phone and WhatsApp in the nav and as a sticky button on
   mobile (iDreamCareer, Mindler and Razorpay all do this).
2. **Proof.** A numbers strip under the hero: *since 2010*, families guided, schools,
   Google rating with a link. Only numbers we can evidence (Karan step 82: "60,000+ lives"
   and "15+ countries" need an evidence file or softer wording).
3. **The face behind it.** Dr. Nandkishore Rathi's photo and one line of credentials on
   the home page, and real counsellor profiles.
4. **Price, plainly.** "Career test from ₹2,499" and "Full counselling from ₹X" visible
   without hunting. Indian buyers compare price early; hiding it costs trust.
5. **Their words.** CBSE, ICSE, state board, JEE, NEET, CUET, "after 10th", "after 12th",
   "stream selection". Use the words parents type into Google.
6. **A free first step.** The free career test and CRI are our best hook. Say "Free" in
   big type, like Razorpay's festive "FREE".
7. **Testimonials with names, city and class**, with written permission, ideally video.
8. **Calm, not fear.** Keep the strong statistics but end each with relief, not alarm
   (Karan step 87).

### Copy direction (examples, to be tested)
| Now | Suggested |
|---|---|
| Measured, then yours. | Know which career fits your child. Before you pay for the coaching. |
| See where you stand | Take the free career test (10 minutes) |
| Most careers are chosen blind. | Most students pick a stream on a guess. We replace the guess with a test and a counsellor. |
| Every fee on this page is a rounding error… | One clear decision, priced once. Here is what each plan includes. |
| The method | How it works: test, report, counsellor, plan |

Keep the editorial voice for long-form pages (methodology, blog). Make the home page,
pricing and audience hubs plain and direct.

---

## 3. Colour and visual direction

Keep the structure (type, grid, white space) and add warmth and colour on top.

- **Brand blue as the primary colour.** The product apps already use brand blue
  `#0574a9` and the Compass blue-to-violet gradient. Bring both to the site so the website
  and the product feel like one company. Use blue for the main button and links.
- **One warm accent** for "free" and highlights: a marigold or saffron family. It reads as
  optimistic and familiar to Indian audiences. Use it sparingly.
- **Audience colours** for the fork and hub pages: students (blue), professionals
  (indigo), parents (warm). Stripe uses one bold colour band and DeepMind a deep colour
  field; one strong colour per section beats grey everywhere.
- **Show the product in colour.** Put the real report and dashboard screenshots in the
  hero (Antimetal's move), not an abstract pattern.
- **Real photos** of the founder, counsellors and (with consent) sessions. No stock
  imagery. Illustrations, if used, should be of Indian students and parents (Mindler and
  Clay show how much warmth this adds).
- **Bigger body text on mobile:** 16 px minimum, shorter paragraphs.

Next step: two or three visual directions on one page (hero, numbers strip, pricing card)
before rebuilding anything.

### Inspiration to study
Stripe (clarity, logo wall, one colour band), Clay (colour, playfulness, two clear CTAs),
Antimetal (product in the hero, serif plus calm layout), Google DeepMind (cinematic colour
fields), Razorpay (Indian faces, founder quote, offer banner), Mindler, iDreamCareer,
upGrad (direct competitors: numbers strip, phone in nav, counsellor faces).

**Safari bookmarks** (Imported → design and inspiration): macOS blocks access to Safari's
bookmark file. Export them from Safari (File → Export → Bookmarks…) to Downloads and they
will be added here with notes.

---

## 4. Marketing material that feeds SEO

Each piece gets its own indexable page, so it also earns search traffic and backlinks.

| Material | Who | SEO effect |
|---|---|---|
| Free career test + CRI | Students, parents | Link magnet; ranks for "free career test" |
| "Stream selection after 10th" guide (web page + PDF download) | Parents of Class 9–10 | Top keyword; lead capture |
| Results-season pages (board results, JEE/NEET results, CUET) | Families in March–June | Seasonal search spikes |
| City pages, **only with real local content** (Karan step 84) | Bangalore, Mumbai, … | Local search; thin pages would hurt |
| Counsellor profile pages with Person schema | Parents checking credibility | E-E-A-T signals |
| Yearly "India Career Readiness" data report from anonymised CRI results | Press, schools | Backlinks from news and education sites |
| School partnership kit (page + PDF) | Principals | Backlinks from school sites |
| Short counsellor videos (YouTube Shorts / Reels), one question each | Parents | Video results; embed on matching blog posts |
| Parent webinars before results season | Parents | Event schema; email list |
| WhatsApp broadcasts and guide PDFs | Leads | Return visits; needs a PNG OG image to preview |

---

## 5. SEO roadmap (about four months)

Karan's 192 steps are the master checklist. This orders them for our situation. The
cutover avoids board-exam and results season (February–June), so the target is late
January.

### Month 1 (December): fix the test site and the selling story
- Phase 2 gaps from §1: PNG OG images per page type, favicon and manifest, real 404,
  security headers, the one long description, Vercel Deployment Protection on test hosts.
- Mobile fixes: Compass pill clear of buttons and text; hero on the first screen; WhatsApp
  and phone in the nav.
- Visual direction (§3) agreed, then home, pricing and audience hubs rebuilt to it.
- Align schema with Karan's blog and community specs; add Person schema for counsellors.
- Karan and Dr. Rathi: Phase 0 (scope, owners, access with 2FA, backups) and Phase 1
  (crawl the old site, export 16 months of Search Console, backlinks, keyword baseline).
  Phase 1 needs Search Console access, which only the owners have.

### Month 2 (January): redirects, parity, measurement
- Phase 3 redirect map from the old-site crawl: every Tier 1 .php URL one-to-one
  (`LIVE-SITE-FIXES.md` has the start of the map). Automated redirect test (Karan
  Appendix B) in CI.
- Phase 4 content parity: no Tier 1 page goes live thinner than the old one; carry over
  winning titles and copy.
- Phase 6 privacy for minors (consent flow, policies with counsel), Phase 7 analytics
  (existing GA4 property, measurement plan, Search Console domain property via DNS TXT).
- Usability tests with five parents and five professionals (steps 101–102).
- Late January: rehearsal, go/no-go, DNS cutover (Phases 8–9).

### Month 3 (February): stabilise
- Phase 10: daily 404 review, weekly redirect suite, indexing and ranking checks,
  backlink reclaim. No big unrelated changes.

### Month 4 onwards: grow
- Results-season content (March–June), city pages where we have real local proof, link
  building through schools and press, review collection, the yearly data report, and a
  Hindi version on `/hi/` with hreflang (step 85: later, not during migration).

---

## 6. Tools installed and free APIs

| Tool | How to run | Cost |
|---|---|---|
| **Lighthouse scorecard** (new) | `cd site && npm run seo:score` (add `-- --desktop`, or an origin and routes) | Free, unlimited, local |
| **Keyword and meta audit** (existing) | `npm run seo:audit` (needs `node scripts/serve-static.mjs` running) | Free |
| **PageSpeed Insights API** (real-user Core Web Vitals) | Set `PSI_API_KEY`, then `npm run seo:score` | Free key, 25,000 requests/day. The keyless quota is shared worldwide and was exhausted when tested |
| Google Search Console + Bing Webmaster Tools | Web; verify a domain property with a DNS TXT record | Free; needs the domain owner |
| Rich Results Test, Schema Markup Validator | Web | Free |
| Facebook Sharing Debugger, LinkedIn Post Inspector | Web | Free |
| IndexNow (Bing, Yandex) | Add at cutover: one key file plus a ping script | Free |

Reports are saved to `site/reports/seo-scores/<date>-<profile>.json` so scores can be
compared month to month. First run (6 Dec, mobile): Performance 89–100, Accessibility
98–100, Best Practices 79–100, SEO 69 (only the deliberate staging noindex).

---

## 7. Needs a decision or an owner

1. **Visual direction:** approve colour and photography direction before the rebuild.
2. **Claims evidence file:** "60,000+ lives", "15+ countries", "validated" (Karan steps 82, 118).
3. **Photos and consent** for the founder and counsellors.
4. **Prices** to show on the home page.
5. **Search Console access** for Phase 1 baseline exports.
6. **Security:** two of Karan's emails contain plain-text admin passwords for the live
   blog and community CMS. Change both passwords and stop sending passwords by email.
7. **Repository is public.** It holds licensed test item banks. Make it private.

---

## 8. Execution passes and quality loops

Work runs in five passes. A pass is finished only when its acceptance checks pass; until
then its loop repeats. No pass promises a ranking: Google decides positions. The loops
make every factor we control measurable and keep it at standard while rankings build.

### The loops
| Loop | When | Command / source | Acceptance |
|---|---|---|---|
| Build gate | Every build (blocks deploy) | `npm run build` runs `seo:gate` | 0 hard errors |
| Scorecard | Weekly, and after every pass | `npm run seo:score` (mobile and `--desktop`) | Perf ≥ 90, A11y 100, Best Practices 100, LCP ≤ 2.5 s, CLS ≤ 0.1; SEO 100 once indexable |
| Keyword contract | After any copy change | `npm run seo:audit` | 144/144 |
| Search Console | Weekly, from cutover | Search Console (domain owner) | Indexed ≈ sitemap; Tier 1 pages rising; no new errors |
| Redirect suite | Every deploy from cutover | Karan Appendix B script in CI | 100% Tier 1 one-hop |
| Rankings | Weekly | Rank tracker on the keyword baseline | Brand #1, long-tail top 3, head terms trending up |

### The passes
1. **Technical foundation** (Dec): Karan Phase 2 on the test site. *Status 6 Dec:*
   PNG OG image ✓, favicon + manifest ✓, real 404 ✓, security headers ✓, long
   description ✓, mobile Compass overlap ✓, build gate ✓. **Open:** mobile LCP 2.7–3.1 s
   (target 2.5 s); Search Console + Bing setup (needs the domain owner's DNS TXT record).
2. **Content and keywords** (Dec–Jan): clear the gate's 269 length warnings (mostly legal
   pages and blog posts from the feed), align BlogPosting/community schema with Karan's
   30 Nov specs, Person schema for counsellors, hub-page parity with the old site.
3. **Selling and visual refresh** (Dec–Jan): colour, people, proof strip, pricing copy,
   WhatsApp and phone (§2–3), after the visual direction is approved.
4. **Migration** (Jan): Karan Phases 0–1 and 3–9: baseline exports, redirect map, privacy,
   analytics, rehearsal, DNS cutover in late January.
5. **Authority and growth** (Feb onwards): Phase 10 stabilisation, then results-season
   content, school and press links, the yearly data report, city pages with real local
   proof, and Hindi on `/hi/`.
