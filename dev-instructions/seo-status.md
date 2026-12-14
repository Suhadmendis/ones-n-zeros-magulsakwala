# SEO Status Audit

Audited: 2026-11-26 | Re-checked: 2026-12-01  
Branch: dev  
Method: One agent reviewed all SEO infrastructure, page metadata, structured data, content signals, and crawlability.

---

~~**[No hreflang Tags — Multilingual Site With No Language Signals]**~~ ✅ Fixed — `Seo.jsx` now emits `<link rel="alternate" hreflang="en|si|x-default">` on every page; `lang` attribute on `<html>` now reflects current locale dynamically.

---

## ⚠️ Partial — Implemented but Incomplete or Incorrect

~~**[Missing LocalBusiness Structured Data]**~~ ✅ Fixed — `index.html:49-70` has `Organization` and `WebSite` JSON-LD schema.

~~**[Google Fonts Missing display=swap]**~~ ✅ Fixed — `index.html:45` already has `display=swap` in the Google Fonts URL.

~~**[Member / Profile Image Alt Text Missing]**~~ ✅ N/A — no member photos are rendered on the home page (private matchmaking model; no photo grids).

~~**[Core Web Vitals — No Skeleton Screens (CLS Risk)]**~~ ✅ Fixed — `src/content-fallback.json` bundled into JS; content renders on first execution with no API round-trip, eliminating CLS from content loading.

---

## ✅ OK — Properly Implemented

| Item | Status |
|---|---|
| Title tags | Each page has a unique, descriptive `<title>` via `Seo.jsx` |
| Canonical URLs | `<link rel="canonical">` on every page via `Seo.jsx` |
| noindex on private pages | `/dashboard`, `/thank-you` are set noindex |
| Sitemap | `vite-plugin-sitemap` generates `sitemap.xml` at build time |
| robots.txt | Present at `public/robots.txt`, allows all crawlers, references sitemap |
| Internal linking | Home links to Register, How It Works, Privacy & Trust, Contact/FAQ |
| OG title + description | `og:title` and `og:description` set on all public pages |
| Twitter card tags | `twitter:card`, `twitter:title`, `twitter:description` set |
| BreadcrumbList schema | JSON-LD breadcrumbs on Register, How It Works, Privacy & Trust, Contact/FAQ |
| Organization + WebSite schema | `index.html:49-70` — JSON-LD with name, url, logo, contactPoint, sameAs |
| Google Fonts display=swap | `index.html:45` — already set, no FOIT |
| 404 page | `NotFound.jsx` returns proper 404 UI (`.htaccess` handles SPA routing) |
| HTTPS-ready | No mixed-content issues in codebase; hosting handles SSL |
| SPA crawlability | `vite.config.js` — `injectInitialContent` plugin inlines `content.php` JSON into HTML at build time |
| og:image on disk | `public/og-image.png` exists (43 KB) |
| logo.png on disk | `public/logo.png` exists (14 KB) |
| Meta description length | Home description is 112 chars — well under 155-char limit |
| Heading hierarchy | `Home.jsx` — single `<h1>` with all `<h2>` semantically nested below |

---

## Priority Fix Order

1. **hreflang** — required for multilingual targeting; `og:locale` alternates exist but `hreflang` attributes are missing
2. **Member image alt text** — affects Google Images indexability and page relevance signals
3. **Skeleton screens** — also fixes UX CLS issue (see ux-issues.md)

---

## Google Indexing — Action Checklist

**Current status (checked 2026-12-05):** Google has not indexed `magulsakwala.lk`. Searching the domain returns an AI Overview stating the site "may currently be inactive or unreachable." Google is surfacing the old `magulsakwala.com` and Facebook page instead.

### Steps to get indexed (do in order)

**1. Confirm the site is live and reachable**
- Visit `https://magulsakwala.lk` in a private browser window (no cache).
- Check that the domain resolves, SSL is valid (no certificate warning), and the page loads content.
- If the domain isn't resolving: check cPanel DNS settings and confirm the deployment has been uploaded.

**2. Set up Google Search Console**
- Go to `https://search.google.com/search-console`
- Add property → choose **URL prefix** → enter `https://magulsakwala.lk`
- Verify ownership. Easiest methods:
  - **HTML file**: download the verification file, upload to the cPanel `public_html` root alongside `index.html`
  - **DNS TXT record**: add via your domain registrar's DNS panel (takes 10–30 min to propagate)

**3. Submit the sitemap**
- In Search Console → left sidebar → **Sitemaps**
- Enter `sitemap.xml` → Submit
- The sitemap is auto-generated at build time by `vite-plugin-sitemap` and covers: `/`, `/how-it-works`, `/register`, `/privacy-trust`, `/contact-faq`
- Confirm `https://magulsakwala.lk/sitemap.xml` is accessible before submitting

**4. Request indexing for key pages**
- In Search Console → **URL Inspection** → paste each URL → click **Request Indexing**
- Priority pages:
  - `https://magulsakwala.lk/`
  - `https://magulsakwala.lk/register`
  - `https://magulsakwala.lk/how-it-works`

**5. Check robots.txt is not blocking crawlers**
- Visit `https://magulsakwala.lk/robots.txt`
- Should contain `Allow: /` and `Disallow: /api/`
- File exists at `public/robots.txt` in the repo — confirm it was uploaded in the last deploy

**6. SPA crawlability — now handled**
- `vite.config.js` → `injectInitialContent` plugin inlines `content.php` JSON into HTML at build time
- Requires PHP server running during `npm run build` — confirm this ran during last production build

**7. Wait and monitor**
- Initial crawl can take 1–4 weeks after requesting indexing
- Check Search Console → Coverage report for crawl errors
- Check Search Console → URL Inspection for indexed status of individual pages

---

## Missing Assets Checklist

| File | Required For | Status |
|---|---|---|
| `public/og-image.png` (1200×630px) | OG social sharing on all pages | ✅ Present |
| `public/logo.png` (min 112×112px) | Organization schema, Knowledge Panel | ✅ Present |
