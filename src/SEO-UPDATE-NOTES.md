# Pixel Towing — SEO & Technical Notes

_Last updated: September 30, 2026 (production SEO pass)._

## How the site is put together

| Concern | Source of truth |
|---|---|
| Business identity (name, phone, email, Google profile, TSSEA disclosure fields) | `src/content/site.ts` |
| Every public URL, its sitemap `lastmod`, indexability, 301 redirects | `src/content/routes.ts` |
| City pages content | `src/content/cities.ts` |
| Service slugs / labels | `src/content/services.ts` (page copy in `ServiceDetailPage.tsx`) |
| Blog articles | `src/content/blogPosts.ts` (featured images in `blogImages.ts`) |
| Photos, sizes, default alt text | `src/assets/images.ts` |
| Per-page head tags (title, description, robots, canonical, OG, Twitter) | `src/components/SEO.tsx` |
| The one business JSON-LD entity (`https://pixeltowing.com/#localbusiness`) | `src/components/BusinessSchema.tsx` |

### Build and serve
1. `vite build` — `vite.config.ts` reads `routes.ts` and emits `dist/sitemap.xml`
   (indexable routes only) and `dist/.site-manifest.json`.
2. `scripts/prerender.mjs` — renders every manifest route plus the 404 page with
   Puppeteer, and **fails the build** if a page has ≠1 title/description, a wrong
   or missing canonical, FAQPage schema, or ≠1 business schema node.
   - **Node is pinned to 24** (`.node-version`, which Railpack reads).
     - On 2026-12-08 Railpack's default moved from Node 24.22.2 to 26.13.1, and
       three deploys failed.
     - On Node 26, Puppeteer's browser download (`extract-zip` 2.0.1 /
       `yauzl` 2.10.0) stops partway through unpacking and still exits 0. It
       leaves a folder with no executable, and the prerender can't start Chrome.
     - Before moving to Node 26, upgrade Puppeteer and check that a build
       from an empty browser folder prerenders all pages.
   - `postbuild` first runs `puppeteer browsers install chrome-headless-shell`,
     so the build doesn't depend on Puppeteer's own install script. npm 11.20+
     warns that script isn't approved (`allowScripts`), and a future npm may
     block it. When the browser is already cached, the step takes about a
     second.
   - `.puppeteerrc.cjs` puts that browser in the OS temp folder
     (`pixel-towing-puppeteer`), not in `~/.cache/puppeteer`. A build's temp
     folder starts empty and isn't deployed.
   - If a local build fails with "folder exists but the executable is missing",
     delete that folder.
3. `server.mjs` (Railway start command) — 200 for prerendered pages, real HTTP
   301 for `routes.ts` redirects, trailing slashes, `www.` and `http://`, and real
   HTTP 404 (serving `dist/404.html`) for everything else. `.htaccess` is gone:
   Railway never executed it.

### Adding a page
- New city / service / article: add it to the matching content module. Routes,
  prerendering, sitemap and the server pick it up automatically.
- New static page: add the `<Route>` in `App.tsx` **and** an entry in
  `STATIC_ROUTES` in `routes.ts`.
- Only bump a `lastmod` / `dateModified` when the content really changed.

## Content rules
- Response times: use `DISPATCH_MESSAGE` from `site.ts`. Only set a city's
  `etaRange` in `cities.ts` when real dispatch history supports it.
- No absolute guarantees ("damage-free", "zero damage", "only safe method",
  "$0 out of pocket", "fastest") unless there is a written policy behind them.
- Insurance: "Coverage depends on your policy and the circumstances of the claim."
- Keep towing rights (TSSEA), insurance/repair-shop choice (FSRA), rental
  coverage, and collision reporting (HTA + Peel Regional Police) separate.
- **Ontario Tow Zone Program:** on sections of Hwys 400, 401, 403, 404, 409, 410,
  427 and the QEW only the ministry's contracted operator may tow. Don't promise
  highway tows there; use `TowZoneNotice`.
- Reviews: never reproduce or invent review text, names, dates or ratings. Link
  to the Google Business Profile instead.

## Owner action items (need real business information)
- [ ] Fill in `COMPLIANCE` in `src/content/site.ts`: legal name, tow operator
      certificate number, and upload a copy of the certificate and the maximum
      rate schedule (e.g. `public/compliance/…`). The footer block appears
      automatically once set. TSSEA requires these on the website.
- [ ] Confirm the claims that remain on the site are accurate: "Licensed &
      Insured" and repair facility / rental fleet ownership. (OEM wording, the
      written warranty and deductible help were confirmed in November 2026.)
- [ ] Add real photos: trucks, equipment, team and (with consent) real jobs.
      Replace the generic photos in `src/assets/` and update `images.ts`.
- [ ] Add real, privacy-safe local job examples to each city in `cities.ts`.
- [ ] Add `etaRange` per city only from real dispatch data.
- [ ] After deploying: Search Console URL Inspection on key pages, Rich Results
      Test on a service, location and blog page, and resubmit the sitemap.

## Car lockout ranking (October 11, 2026)
On-site: `/services/lockout` rewritten around "car lockout Brampton", "locked keys
in car", "keys locked in trunk", push-to-start fob lockouts; homepage now has a
Car Lockout card + FAQ; new article `/blog/locked-keys-in-car-what-to-do`;
business schema lists every service in `hasOfferCatalog`.

"Near me" lockout searches are decided mostly by the Google Map Pack, not the site:
- [ ] Google Business Profile → Services: add "Car lockout service" with a description
      and link it to `https://pixeltowing.com/services/lockout`.
- [ ] Post a GBP update about 24/7 car lockouts with a real photo from a job.
- [ ] After lockout jobs, ask customers for a review that mentions the lockout
      (send them to `/review`). Steady new reviews matter more than the total count.
- [ ] Confirm the "we check ID / registration after opening" policy is accurate
      (lockout FAQ). Remove it if not.
- [ ] Search Console: request indexing for `/services/lockout` and the new article.

## AI search: ChatGPT, Claude, Perplexity, Gemini, Copilot (October 13, 2026)
AI assistants answer "tow truck in Brampton" by searching the web (mostly Bing for
ChatGPT/Copilot, Google for Gemini, their own crawlers for Claude/Perplexity) and
citing pages they can read without JavaScript. Prerendering already covers that.
- `public/robots.txt` explicitly allows the AI search, user-fetch and training bots.
- `/llms.txt` is generated at build time (`src/content/llms.ts`) from the same
  content modules as the pages: key facts, services, areas and guides as Markdown.
  Service one-liners are `summary` in `services.ts`; keep them matching the page copy.
- Schema: service areas carry Wikipedia `sameAs` + Ontario (so "Acton"/"Erin" are
  not confused with namesakes); business node adds `contactPoint`, `founder`
  (links to the About page Person), `knowsAbout` and Accident Recovery in the
  offer catalogue; a `WebSite` node names the business as publisher.
- IndexNow: `npm run indexnow` after each deploy pushes every sitemap URL to Bing
  (which feeds ChatGPT search and Copilot); pass paths to submit only those. The
  key file is `public/cd50e408811dc2a962978440ded267f4.txt` — don't delete it.

What moves AI answers most is off-site. Assistants repeat what many independent
sources agree on:
- [ ] Bing Webmaster Tools: verify pixeltowing.com (import from Search Console),
      submit the sitemap. ChatGPT search relies heavily on Bing's index.
- [ ] Bing Places for Business: claim the listing with NAP identical to Google.
- [ ] Apple Business Connect: claim the listing (Siri / Apple Maps / Apple Intelligence).
- [ ] Get listed with identical NAP on the directories assistants cite most for
      local services: Yelp, YellowPages.ca, BBB, HomeStars, 411.ca, Canada411.
- [ ] Reviews on Google *and* Yelp/BBB that mention the service and city
      ("car lockout in Mississauga"). Assistants quote review themes.
- [ ] Local mentions: Brampton community sites, local news, sponsorships. Unpaid,
      genuine mentions only. Don't post fake recommendations on Reddit or forums.
- [ ] Monthly check: ask ChatGPT, Claude, Perplexity and Gemini "best tow truck in
      Brampton" / "locked keys in car Brampton" and note whether Pixel Towing is named.

## RoadLift cross-promotion (October 19, 2026)
RoadLift (roadlift.ca) is the roadside app from the team behind Pixel Towing.
All facts and the promo code live in `ROADLIFT` in `src/content/site.ts`; UI is
`src/components/RoadLiftPromo.tsx`. Phone dispatch stays the primary action.
- Homepage: "Book in the RoadLift app" hero button (jumps to `#roadlift`) and a
  full section with the promo code, after Core Towing Services.
- Service pages: a card deep-linking to the matching roadlift.ca page, on every
  service RoadLift offers (not scrap removal or accident recovery).
- City pages: a card only where RoadLift operates (`citySlugs`: Brampton,
  Mississauga). Footer: one line on every page. `/llms.txt`: a RoadLift section.
- roadlift.ca links carry `utm_source=pixeltowing` for RoadLift's GA4. The promo
  code is the real attribution: its usage count = app customers from this site.

Keep it true:
- [ ] Create `PIXEL15` ($15 fixed, active) in the RoadLift admin panel **before
      deploying**. Consider a minimum order amount and an expiry.
- [ ] When Android launches, set `androidAvailable: true` and add the Play link.
- [ ] When RoadLift adds a city, add its slug to `citySlugs`. When the offer
      ends, set `promo: null` (it disappears everywhere).

## Audit Phase 1 (November 11, 2026)
Code-only fixes from `pixeltowing.com-audit/ACTION-PLAN.md`, Phase 1:
- **Call first on mobile:** sticky bottom call bar below `lg` (`MobileCallBar.tsx`),
  call icon beside the hamburger, and on service pages the H1 + call button come
  before the image on phones. Every call link carries `data-cta="…"` for tracking.
- **Homepage hero:** decorative PIXEL wordmark hidden below `md` (it overlapped the
  navbar logo); RoadLift is a text link, not a third equal-weight button.
- **RoadLift:** one block per page with a relationship line ("a separate app from
  the team behind Pixel Towing… call 647-673-9755"); no "skip calling around"
  framing; promo code removed from `llms.txt` (still on-page via `ROADLIFT.promo`).
- **One source for facts:** payment methods are `PAYMENT_METHODS` in `site.ts`
  (schema, hero, Contact FAQ, llms.txt). Contact page lists all 10 service areas.
- **Schema:** business `founder` is an inline Person with the `/about#author` id;
  blog posts are `BlogPosting` with `author.@id`; logo stays the square `/tow.jpg`,
  social previews default to the 1200×630 `/og-default.jpg`.
- **Targeting & links:** "in Brampton" in service H1s; "Accident Towing" in the
  accident H1; its 5-step box cut to 3 bullets + link to the full guide;
  contextual links service ↔ guide and between guides; curated `RELATED_POSTS`;
  read times computed from word count; Locations menu prerendered.

Search Console follow-up (same day, baseline in `pixeltowing.com-audit/GSC-BASELINE-2026-11-11.md`):
- The insurance and total-loss guides had 2,265 impressions at positions 18–22. Both now
  open with answer-first sections for the real queries ("does insurance cover towing
  after an accident", "premium after a totaled car", "car towed, can't pay, do I still
  need insurance", "how much will insurance pay"). Every rule cites FSRA, ontario.ca or
  e-Laws. Two claims were left out because no official source confirmed them: a
  blanket "not-at-fault can't raise premiums" rule, and towing being a named DCPD cost.
- Tire page FAQ now says plainly that we install the customer's spare and don't repair
  or plug tires (owner, November 11, 2026). Don't target "flat tire repair".

Still owner-blocked (see the action plan, Phases 0 and 2–3):
- [x] Cloudflare → Scrape Shield → Email Address Obfuscation: **off** (verified
      November 11, 2026: the email is in the raw HTML of `/contact`). Still check
      AI Crawl Control / "Block AI bots" is off.
- [x] Google Search Console is already set up (confirmed by the owner, November 11,
      2026). Before deploying this batch, export Performance → Queries and Pages
      (last 3 months) as the baseline for the audit's "fails if" checks.
- [ ] After deploying: resubmit the sitemap, and URL Inspection → Request indexing
      for `/`, `/accident-recovery`, the 5 service pages, `/about`, `/contact` and the
      OEM article.
- [ ] TSSEA: fill `COMPLIANCE` in `site.ts`, upload the certificate and maximum rate
      schedule to `public/compliance/`. Then a `/rates` page and real price FAQs.
      (Deferred by the owner, November 11, 2026.)
- [ ] Confirm `PAYMENT_METHODS`: the old Contact page also listed E-Transfer, Apple
      Pay and Google Pay. Add any you really take on every job.
- [x] OEM parts (owner, November 11, 2026): OEM on newer vehicles when the insurer
      approves it on the estimate; on older vehicles insurers usually direct
      aftermarket. `/accident-recovery` and the OEM article now say exactly that.
- [x] Written repair warranty and deductible help on `/accident-recovery`
      (owner, November 13, 2026): both are real policies. Keep the wording.
- [ ] Confirm "Licensed & Insured".
- [ ] Real photos, job notes and ETA data for city and service pages.

## SEO audit phase 2 (November 13, 2026)
Second audit: `pixeltowing.com-audit/2026-11-13/` (local only, not in git).
- Fact fixes: Ontario's collision reporting threshold is **$5,000** since
  January 1, 2025 (was $2,000) — after-accident guide and `/accident-recovery`.
  The minor-accident premium rule is now **$5,000** (O. Reg. 56/25). FSRA's current
  claims page says a premium is likely to rise at **50% or more** at fault — the
  old "more than 25%" figure came from an FSCO-era guide. FSCO documents are now
  labelled as FSCO; tow-consent text mentions police-ordered tows.
- Mobile: navbar turns solid when the menu is open on `/`; the Locations menu is
  `LocationsMenu.tsx` (no Popper); `g-5` rows no longer overflow phones; call-bar
  spacing lives on the footer. Component CSS loads before Bootstrap (`main.tsx`
  imports `App` first), so overriding a Bootstrap `!important` utility needs a
  more specific selector.
- Content: service copy is in `src/content/serviceCopy.ts` with deeper tire,
  battery, flatbed and scrap sections; city FAQs can contain links; `/about` is a
  company page; blog posts show the first answer before the image.
- Server: `Content-Security-Policy-Report-Only` and `Permissions-Policy` headers.
  Check the live console for CSP reports (Cloudflare can inject scripts) before
  switching to an enforcing `Content-Security-Policy`. HTML now carries
  `s-maxage=300, stale-while-revalidate=86400`; it only takes effect at Cloudflare
  with a Cache Rule for HTML, and then needs a purge on each deploy.
- [ ] After deploying: `npm run indexnow`, then Search Console → Request indexing
      for the three insurance/accident guides, `/accident-recovery`, `/about`, the
      four expanded service pages and the edited city pages.
- [x] Call taps are counted (2026-12-08, see below).

## Audit #4 fixes (2026-12-08)
- Coverage wording: every insurance answer says "usually covered", never
  "covered" (calculator rate table and llms.txt were the exceptions).
- Brampton rates: `BRAMPTON_RATES_ANSWER` in `rates.ts` is the one wording, used on
  the calculator, `/accident-recovery`, the towing-laws post and llms.txt. Its source
  is the City's news release (`BRAMPTON_TOWING_CHANGE_URL`). The old licensing page
  returned 404.
- `/accident-recovery` opens with a visible price answer ($995 Brampton hook-up,
  estimate wording) that shares its text with the FAQ.
- "Prices" is in the navbar, and the home hero's second button opens the calculator.
  Calculator inputs are 44px tall, and the result scrolls into view after a menu change.
- Sitemap: city pages take the later of their own `lastmod` and
  `LOCATION_TEMPLATE_LASTMOD` (bump it when `LocationPage.tsx` content changes).
- **Call-tap counter:** a delegated listener (`src/utils/callTapTracking.ts`) beacons
  `{cta, path}` for every `tel:` tap to `POST /api/call-tap`.
  - `server.mjs` + `server/callTap.mjs` handle it: same-origin only, 20 taps per IP
    per 10 minutes, a 512-byte body cap, a strict `cta` pattern, and unknown paths
    logged as `(other)`.
  - It logs one line per tap: `{"event":"call_tap","cta":"…","path":"…"}`. No
    cookies; no IP or user agent is logged.
  - Count taps in Railway's logs by filtering on `call_tap`. A `tel:` link without
    `data-cta` reports its region: `untagged-navbar`, `untagged-footer` or
    `untagged-page`.
  - A site-wide cap of 120 taps a minute bounds log volume, even if someone
    forges IP headers by hitting the Railway domain directly.
  - Every `tel:` link now has its own `data-cta`, so the region fallback only
    catches links added later without one.
- **CSP enforced** (`Content-Security-Policy`, no longer report-only).
  - A scan of every page at desktop and phone widths under the report-only
    policy found one violation: Cloudflare Web Analytics, which Cloudflare
    injects. Its script and beacon hosts are now allowed.
  - Violations are reported to `POST /api/csp-report` (`server/cspReport.mjs`)
    and logged as `csp_violation` lines: directive, blocked origin and path
    (no query), page, disposition. Filter Railway's logs on `csp_violation`
    after each deploy.
  - `report-uri` only: with `report-to` also set, Chrome drops `report-uri`,
    and Reporting API delivery never arrived in local testing.
  - The sink needs a report content type (`application/csp-report`), logs at
    most 3 reports per request, and logs `csp_reports_dropped` (a count) when
    its rate limit refused reports. Treat "no `csp_violation` lines" as clean
    only if there is no dropped line either.
  - Before turning on a Cloudflare feature that injects inline scripts (Rocket
    Loader, Zaraz, Bot Fight Mode JS detections), allow it in `server.mjs`.
- **HSTS stays without `includeSubDomains`** (owner decision).
  - Every subdomain in DNS served valid HTTPS through Cloudflare on
    2026-12-08.
  - Browsers keep the flag for a year, so a lapsed certificate on webmail or
    cpanel would hard-fail.
  - To add it, ramp `max-age` 300 → 86400 → 604800 → 31536000 in `server.mjs`
    while watching certificates.
- Both POST endpoints share `server/smallPost.mjs` and
  `server/requestGuards.mjs`.
  - The body cap returns 413 for chunked bodies too, and every refusal closes
    the connection.
  - The rate-limit key is `cf-connecting-ip` or the rightmost
    `x-forwarded-for`, validated as an IP, with no zone IDs. IPv6 addresses are
    grouped by /64.
  - A client key is recorded only after the site-wide limit passes, so forged
    addresses can't fill the table.
  - Refused taps are logged as `call_taps_dropped`.
  - The server drops requests whose headers take over 10 s, or whose body
    takes over 15 s.
- **Prices agree everywhere.** The lockout, tire-change and boost FAQs on the
  service pages used to say "depends on the time of day". They now quote
  `rates.ts`, with estimate wording and a calculator link.
  - `/services` and `/locations` have a "what it costs" block
    (`PriceSummary.tsx`), also built from `rates.ts`.
  - The calculator's JSON-LD has a `Service` with `Offer`s from the same
    constants (`src/content/priceSchema.ts`).
- **Content:**
  - The scrap page gained two FAQs (non-runners, written-off cars) and a
    clearer "how much will you pay" answer. No price is published.
  - Jump-start gained a battery-vs-alternator FAQ.
  - The battery post cites Transport Canada's winter-vehicle page and has a
    "Reviewed" line.
  - Three accident-page H2s are now questions.
- **Schema:** the About page node has `isPartOf`, `inLanguage` and `breadcrumb`.
  `/contact` has visible breadcrumbs and a BreadcrumbList.
  - `geo` stays at 4 decimals on purpose. The business publishes no street
    address, and a more precise point would work against that.
- **Tap targets:** under `(pointer: coarse)`, breadcrumb links, footer list
  links, small pill buttons and `.tap-target` links are at least 44px tall.
- **Navbar:** at 992–1199px the Home link is hidden (the brand links home) and
  link margins are dropped, so the bar stays on one line.
- **Files:** `blogPosts.ts` (945 lines) is now split:
  - `blog/shared.ts`;
  - `blog/postsPart1.ts`;
  - `blog/postsPart2.ts`.
  `BLOG_POSTS` keeps the same order.
- **Retired share image:** `/social-preview.jpg` (the share image until
  2026-09-30) now 301s to `/og-default.jpg`, so old link previews show an image.
  The list is `RETIRED_FILE_REDIRECTS` in `routes.ts`, checked at build time.
- [x] **Live on 2026-12-08** (deploy of PR #4; PRs #1–#3 never deployed, see
  "Build and serve").
  - Cloudflare was purged.
  - Checked live:
    - the CSP is enforced, with no violations on the console or in the logs;
    - `/social-preview.jpg` 301s;
    - `call_tap` lines arrive.
  - IndexNow accepted the six changed pages.
  - Search Console → Request indexing done for the same six pages:
    - `/tow-cost-calculator`
    - `/accident-recovery`
    - `/blog/ontario-towing-laws-driver-rights`
    - `/services`
    - `/locations`
    - `/blog/dead-battery-vs-bad-alternator`

## Cloudflare settings (2026-12-08)
- **HTML is cached at the edge.** Cache Rule "Cache pages, follow origin
  Cache-Control (not /api/)": `http.host eq "pixeltowing.com"` and the path
  doesn't start with `/api/`.
  - It is eligible for cache. The edge TTL follows the origin's
    `Cache-Control` and bypasses the cache if there is none. The browser TTL
    respects the origin.
  - Pages are kept 5 minutes (`s-maxage=300`); 404s and redirects follow their
    own headers. Browsers still revalidate HTML (`max-age=0`).
  - The server wait for a cached page dropped from about 130–155 ms to 60–70 ms.
  - **After every deploy, purge the cache:** Caching → Configuration → Purge
    Everything. Without the purge, an edge copy of an old page can link to
    `/assets` files the deploy removed, for up to 6 minutes.
- **www → apex in one hop** (2026-12-23). The Single Redirect "www to root (301),
  http and https in one hop" matches `http*://www.pixeltowing.com/*` and sends it to
  `https://pixeltowing.com/${2}`, keeping the query string. Single Redirects run
  before Always Use HTTPS, so `http://www.` no longer goes through `https://www.`
  first (it took two hops until then).
- **Always Use HTTPS: on.** `http://` is redirected at the edge. This is safe
  because the SSL mode is Full, so Cloudflare reaches Railway over HTTPS.
- **Minimum TLS: 1.2** (was 1.0).
- **SSL mode stays Full, not Full (strict).** Railway's docs say so for
  proxied domains: Railway can't always renew a certificate for the custom
  domain and falls back to `*.up.railway.app`, which strict mode rejects
  (error 526).
- **Crawler Hints: on** (2026-12-08, with the owner's OK; it accepts
  Cloudflare's supplemental terms for the feature). When pages change,
  Cloudflare tells IndexNow search engines (Bing and others) for us. Keep
  running `npm run indexnow` after deploys anyway: the edge only learns about
  a change when the changed page is fetched through it.
- Checked and left as is:
  - no AI crawler is blocked;
  - Bot Fight Mode, AI Labyrinth, Rocket Loader and Email Obfuscation are off;
  - robots.txt is the site's own.
  - Crawler "unsuccessful" requests in AI Crawl Control are scanners probing
    `/.env` and `/.git` under bot user agents, and they get 404s.

## Search Console baseline fixes (2026-12-23)
Baseline: Search Console, last 3 months (2026-09-23 → 2026-12-22): 135 clicks, 26.2k
impressions, 0.5% CTR, average position 11.4; all 32 sitemap URLs indexed. The full
baseline (queries, pages, trend) stays off GitHub because this repo is public.
- **TSSEA guide title** now leads with the term people search: "TSSEA Ontario:
  Towing Rules & Your Rights". "tssea", "tssea ontario" and "tssea certificate"
  had about 480 impressions at positions 8–10 and 0 clicks. The description now
  names certificates, which the post already covers. `dateModified` is unchanged
  (the article text didn't change).
- **Responsive images:** `images.ts` gives photos wider than ~700px a 640px copy
  (`*-640w.webp`) in `srcSet`; pages render photos with
  `imgAttrs(image, IMAGE_SIZES.<slot>)`. Homepage cards now load a 36 KB file
  instead of 101 KB (accident photo). A new or replaced large photo needs its own
  640w copy.
- **Favicons:** `/favicon.ico` (16/32/48), `/icon-192.png` and
  `/apple-touch-icon.png` (180), all the truck emblem on black, since the
  wordmark is unreadable at icon size. `/tow.jpg` stays the schema `logo`.
- **Cache:** un-hashed images in `public/` (logo, favicons, share image) are
  cached for a day (`max-age=86400, stale-while-revalidate=604800`) instead of an
  hour. Text files keep an hour.
- `/accident-recovery` H1: a space before the `<br />`, so text extractors no
  longer read "the GTAWe'll".
- Tests import `.ts` files directly, so they need Node 24 (`.node-version`);
  on Node 20 two of them fail with `ERR_UNKNOWN_FILE_EXTENSION`.
- [ ] After deploying: purge Cloudflare, `npm run indexnow`, then Search Console →
      Request indexing for `/blog/ontario-towing-laws-driver-rights`.
- [ ] Compare against the baseline after 4 weeks (late January 2027): TSSEA query
      CTR, and clicks per week (17 a week after the November deploys).

## Private and commercial property towing page (2026-12-24)
- New service page `/services/private-property-towing`, targeting "private property
  towing", "commercial property towing" and "abandoned vehicle removal" in Brampton.
  Linked from `/services`, the footer, `/about`, city pages and the TSSEA guide.
- Process confirmed by the owner: only vehicles left a couple of days or more (no
  immediate removals); local police are contacted for a badge number and told where the
  vehicle is going; free to the property.
- [ ] After deploying: purge Cloudflare, `npm run indexnow`, then Search Console →
      resubmit `sitemap.xml` and request indexing for the new page.
- [ ] Google Business Profile → Services: add "Private property towing", linked to the page.

## Off-site (unchanged, still worth doing)
- Keep Google Business Profile NAP exactly matching the site; add real photos.
- Respond to reviews; ask satisfied customers to review via `/review`.
- Consistent NAP on YellowPages.ca, HomeStars, Yelp, BBB, 411.ca, Canada411.
