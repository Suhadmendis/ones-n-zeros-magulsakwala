# SEO Audit — magulsakwala.lk

**Audited:** 2026-12-15  
**Auditor:** Claude Code

---

## 1. Meta Tags

### Title Tags

| Page | Current Title | Issues |
|---|---|---|
| `/` | `Magul Sakwala — Sri Lankan Marriage Proposals` | 🟡 "Magul Sakwala" not widely known yet — lead with keyword e.g. `Sri Lankan Marriage Proposals \| Magul Sakwala` |
| `/how-it-works` | `How Magul Sakwala Works \| Magul Sakwala` | 🟡 Weak. No keyword. e.g. `How Sri Lankan Matchmaking Works \| Magul Sakwala` |
| `/blog` | `Blog \| Magul Sakwala` | 🟡 Thin. `Sri Lankan Marriage & Wedding Blog \| Magul Sakwala` |
| `/register` | `Register Your Marriage Proposal \| Magul Sakwala` | 🟢 OK |
| `/privacy-trust` | `Privacy & Trust \| Magul Sakwala` | 🟢 OK |
| `/contact-faq` | `Contact & FAQ \| Magul Sakwala` | 🟢 OK |

### Meta Descriptions

| Page | Issues |
|---|---|
| `/` (`Seo.jsx` line 61) | Description is good but could include "Sri Lanka" and "free" to match transactional queries |
| `/how-it-works` | Good — mentions "private Sri Lankan matchmaking process" |
| `/blog` | 🟡 Generic. Should mention main blog topics for click-through |
| `/contact-faq` | 🟡 Weak call-to-action — add "Get answers now" or similar |

### Unresolved Placeholders in `index.html`

🔴 **Critical**: `index.html` (source) lines 67–72 contain literal `%SOCIAL_FACEBOOK%`, `%SOCIAL_INSTAGRAM%`, `%CONTACT_PHONE_SCHEMA%` in the static JSON-LD. The Vite build replaces these correctly in `dist/index.html` via the plugin, but the source file is invalid JSON-LD if served directly. Confirm the build pipeline always runs the replacement step.

---

## 2. Open Graph / Twitter Card

**`index.html` (static fallback for non-JS crawlers):**
- 🟢 `og:title`, `og:description`, `og:url`, `og:image`, `og:type` all present
- 🟢 `og:locale` + `og:locale:alternate` for `si_LK` and `ta_LK` — good
- 🟢 `twitter:card`, `twitter:title`, `twitter:description`, `twitter:image` present
- 🟡 **Missing `twitter:site`** — no `@magulsakwala` Twitter handle wired in `Seo.jsx`. Add when Twitter account exists.
- 🟡 **og:image is 1200×630 PNG (42 KB)** — dimensions are correct. PNG is acceptable but a WebP version would be faster. Not blocking.
- 🟡 **No `og:image:width` / `og:image:height` tags** — Facebook/WhatsApp may need to fetch image to determine size. Add `og:image:width="1200"` and `og:image:height="630"`.

---

## 3. Structured Data (JSON-LD)

**`index.html` static:**
- 🟢 `Organization` schema with `contactPoint`, `areaServed: LK`, `availableLanguage`
- 🟢 `WebSite` schema with `inLanguage`

**`schema.js` — runtime schemas:**
- 🟢 `WebPage` per page — present and correct
- 🟢 `BreadcrumbList` on `/how-it-works`, `/register`, `/contact-faq`
- 🟢 `FAQPage` on `/contact-faq`
- 🟢 `Service` schema on `/` (matchmaking service)
- 🟢 `Article` schema on blog posts (dynamic from DB)

**Issues:**
- 🔴 **`Article` schema (`BlogPost.jsx` line 87–95) uses `author: Organization`** — Google requires `author` to be a `Person` for articles to qualify for rich results. Change `@type` to `Person` or use a real author name.
- 🟡 **`Article` schema missing `dateModified`** — only `datePublished`. Google recommends both.
- 🟡 **`Article` schema missing `publisher`** — should reference the `Organization` node.
- 🟡 **`Article` schema missing `url` and `mainEntityOfPage`** — required for full rich result eligibility.
- 🟡 **`Service` schema missing `name` field** — only has `serviceType`.
- 🟡 **`Organization` schema: `logo` points to `/logo.png`** — verify this is an accessible, properly sized image (should be at least 112×112, prefer 600×60 or similar for Knowledge Panel).
- 🟡 **FAQ schema only has 3 questions** (from content-fallback.json). Too few for meaningful PAA coverage. Expand to 8–10.
- 🟢 Breadcrumb schema correctly reflects URL structure.

---

## 4. Heading Hierarchy

| Page | H1 | Issues |
|---|---|---|
| `/` | `Find a match built on trust, not browsing.` | 🟡 H1 has no primary keyword. "Sri Lankan matrimony" or "marriage proposals" not in H1. Hero tagline is brand voice but not keyword-optimised. |
| `/how-it-works` | From `t()` content | 🔴 Steps use `<h3>` with no `<h2>` wrapper parent — jumps H1 → H3. `HowItWorks.jsx` lines 32, 45, 53: H1 → H3 (steps) → H2 (CTA). Hierarchy is wrong. |
| `/contact-faq` | From `t()` | 🟢 H1 → H2 (FAQ items) → H2 (contact) — correct |
| `/privacy-trust` | From `t()` | 🟢 H1 → H2 (principles) — correct |
| `/register` | From `t()` | 🟢 Single H1, no subheadings needed |
| `/blog` | `Blog` | 🟡 H1 is just "Blog" — not keyword-rich. Post cards use `<h2>` — correct. |
| `/blog/:slug` | Post title from DB | 🟢 H1 = post title, H2 = section headings — correct |

---

## 5. Keyword Targeting

Primary keywords from `seo-keywords.md` (section 1) vs actual page content:

| Keyword | H1 | Title | Body |
|---|---|---|---|
| `Sri Lankan matrimony` | ❌ | ❌ | ✅ (meta only) |
| `Sri Lankan marriage proposals` | ❌ | ✅ (homepage title) | ✅ partial |
| `Sinhala matrimony` | ❌ | ❌ | ❌ |
| `Tamil matrimony Sri Lanka` | ❌ | ❌ | ❌ |
| `Sri Lankan matchmaking` | ❌ | ❌ | ✅ partial |
| `private matchmaking` | ❌ | ❌ | ✅ body |

🟡 **H1 on homepage does not contain any primary keyword.** "Find a match built on trust, not browsing" is brand voice but invisible to Google for keyword targeting.

🟡 **`/how-it-works` and `/privacy-trust` pages have zero primary keyword density** — word counts ~93–109 words total, all UI microcopy.

🔴 **Sinhala and Tamil keywords (seo-keywords.md sections 4 & 5) have zero corresponding content pages.** The site has Sinhala UI strings but no Sinhala-language content pages that Google can index and rank for Sinhala search queries.

🟡 **City/regional keywords (section 3)** — no city-specific pages exist. `/register` form has district dropdown but no district landing pages.

---

## 6. Internal Linking

🟡 **Home page links to `/how-it-works` and `/register` only.** No links to `/blog`, `/privacy-trust`, or `/contact-faq` from body content (only via nav).

🟡 **`/how-it-works` page links to `/register` (CTA) only** — no link back to home or to blog.

🟡 **Blog posts have no links to other pages** (no CTAs to `/register`, `/how-it-works`, or related posts). After reading a post, user is offered only "← Back to Blog".

🟡 **No cross-linking between blog posts** — no "related posts" or "you might also like."

🟢 Navigation provides global links to all main pages.

---

## 7. Image SEO

| Image | Alt Text | Issues |
|---|---|---|
| Hero banner (`Home.jsx` line 72) | `alt=""` + `aria-hidden="true"` | 🟢 Correct — decorative image, hidden from AT and crawlers |
| Blog card images (`Blog.jsx` line 69) | `alt={post.featured_image_alt \|\| post.title}` | 🟢 OK — falls back to post title |
| Blog post hero image (`BlogPost.jsx` line 129) | `alt={post.featured_image_alt \|\| post.title}` | 🟢 OK |
| Dashboard photos | `alt="Profile photo"` | 🟢 Private, noindex — not SEO-relevant |

🟢 Hero banner uses `srcSet` with 960w and 1672w WebP — good responsive images.  
🟢 Hero banner has `fetchPriority="high"` — LCP optimised.  
🟡 **No `width`/`height` on blog card images** (`Blog.jsx` line 67–70) — causes layout shift (CLS).  
🟡 **No `width`/`height` on blog post hero image** (`BlogPost.jsx` line 125–130) — CLS issue.  
🟡 **`og-image.png` is PNG (42 KB)** — could be WebP (likely ~15–20 KB). Not crawling-critical but affects share preview load speed.

---

## 8. URL Structure

🟢 Clean, hyphenated, descriptive URLs: `/how-it-works`, `/privacy-trust`, `/contact-faq`, `/blog/[slug]`  
🟢 `.htaccess` strips trailing slashes (301 redirect)  
🟢 HTTPS enforced (301 redirect)  
🟡 **`/contact-faq`** — ampersand in display name suggests two separate purposes. Consider whether `/faq` as a standalone page would rank better for FAQ queries. Currently combined.

---

## 9. Canonical Tags

🟢 Canonical set per page via `Seo.jsx` using `absoluteUrl(path)`  
🟢 Static fallback canonical in `index.html` for non-JS crawlers  
🟡 **Canonical for home page is `https://magulsakwala.lk/`** (trailing slash). `.htaccess` does NOT redirect `/` to drop trailing slash (correctly, root is exempt). Both `https://magulsakwala.lk` and `https://magulsakwala.lk/` resolve — confirm server sends consistent canonical.

---

## 10. Sitemap

🔴 **`sitemap.xml` lives in `dist/` only — not in `public/`.** This means it is **not version-controlled** and will be missing if `dist/` is cleaned or if a build is deployed without the vite-plugin-sitemap output. Source-control the sitemap or add it to `public/`.

🟡 **Blog post URLs are not in the sitemap** — dynamic routes from DB are excluded. As blog grows, a dynamic sitemap endpoint (`/api/sitemap.php`) should be added.

🟡 **All URLs have same `priority: 0.7`** — homepage should have `priority: 1.0`, `/register` should be `0.9` (high-value conversion page).

🟡 **`robots.txt` references `https://magulsakwala.lk/sitemap.xml`** — this works as long as the deployed `dist/` includes `sitemap.xml`. Verify after every deploy.

🟢 `robots.txt` correctly disallows `/api/`, `/thank-you`, `/sign-in`, `/sign-up`.  
🟢 Blog, register, how-it-works, privacy-trust all included in sitemap.

---

## 11. robots.txt

```
User-agent: *
Allow: /
Disallow: /api/
Disallow: /thank-you
Disallow: /sign-in
Disallow: /sign-up
```

🟢 Correct — private/auth pages disallowed.  
🟡 **`/dashboard` and `/verify-email` and `/forgot-password` not explicitly disallowed** — they have `noindex` in-page, but listing in robots.txt is belt-and-braces. Low risk since noindex is set.  
🟢 Sitemap declaration present.

---

## 12. Page Speed / Render-Blocking

🟢 Google Fonts loaded with `preconnect` hints (`index.html` lines 50–55)  
🟡 **Google Fonts CSS is render-blocking** — using `<link rel="stylesheet">` synchronously. Add `media="print" onload="this.media='all'"` pattern for non-blocking font load, or use `font-display: swap` in CSS.  
🟡 **GA4 script (`async`)** — loaded correctly with `async` attribute. Not blocking.  
🟢 JS assets are code-split (lazy loaded via `React.lazy` / `Suspense`)  
🟢 Hashed asset filenames with 1-year cache headers in `.htaccess`  
🟢 Gzip compression enabled in `.htaccess`  
🟢 WebP images used for hero banner  
🟡 **`vendor-react-CAJ7mMd7.js` is 225 KB (72 KB gzip)** — unavoidable React bundle. Not actionable without switching framework.

---

## 13. Content Quality / Thin Content

🔴 **All public pages have very thin content:**

| Page | Est. Word Count | Threshold |
|---|---|---|
| `/` | ~197 words | 300+ recommended |
| `/how-it-works` | ~93 words | 300+ |
| `/privacy-trust` | ~109 words | 200+ |
| `/contact-faq` | ~99 words (3 FAQs) | 300+ (needs more FAQs) |

Pages with under 200 words of indexable content rarely rank for competitive queries. The site's design is intentionally minimal but this hurts SEO significantly.

🔴 **`/blog` page has zero indexable content when blog is empty** — if blog is empty, page renders "No posts yet — check back soon." — Google may classify as low-quality page.

---

## 14. Multilingual

🟡 **Sinhala UI exists** (content-fallback.json has `si` locale for all keys) but **no separate Sinhala-language URLs or pages exist**. The site switches locale client-side (JS), which Google cannot index.

🟡 **No `hreflang` tags** — `Seo.jsx` does not emit `<link rel="alternate" hreflang="...">` tags. If Sinhala/Tamil pages are added later, hreflang will be required.

🔴 **Zero Sinhala or Tamil content pages indexed by Google** — the keyword research (`seo-keywords.md` sections 4 & 5) identifies near-zero-competition Sinhala/Tamil keywords, but nothing is indexable today. Even 200-word Sinhala landing pages (`/si`, `/ta`) would capture this traffic.

🟢 `og:locale:alternate` tags for `si_LK` and `ta_LK` are present — signals multilingual intent to social platforms.

---

## 15. Local SEO

🟢 `Organization` schema has `areaServed: LK`  
🟢 `ContactPoint` has `areaServed: LK`  
🟡 **No `LocalBusiness` schema** — if the service has a physical or semi-physical presence in Sri Lanka, `LocalBusiness` with address would improve local search visibility.  
🟡 **Phone number present in schema (`+94-77-277-4022`)** but not structured as `LocalBusiness` — Google Maps/local pack unlikely to show the site.  
🟡 **No city-level pages** — Colombo, Kandy, Jaffna searches cannot be targeted without location-specific pages.  
🟡 **`lang="en"` on `<html>` tag** — even when Sinhala content is active. Should switch to `lang="si"` dynamically (Seo.jsx does set `<html lang={lang} />` via Helmet when locale is `si` — verify this works for the static prerendered versions).

---

## 16. Blog SEO

🟢 Blog post `Seo` component uses post's own `title`, `meta_description`, `slug`, and `featured_image_url` — good dynamic SEO.

🟡 **Blog post URL is `/blog/[slug]`** — verify slugs in DB are keyword-rich (e.g. `poruwa-ceremony-explained`, not `post-1` or UUIDs).

🟡 **No `dateModified` in Article schema** — only `datePublished`.

🔴 **`author` in Article schema is `Organization`, not `Person`** — disqualifies posts from Google's author-based rich results. `BlogPost.jsx` line 91: `author: { '@type': 'Organization', name: post.author }`. Change to `'@type': 'Person'`.

🟡 **No `publisher` in Article schema** — add `publisher: { '@id': ORG_ID }`.

🟡 **Blog card images have no `width`/`height`** — causes CLS (Cumulative Layout Shift) on page load, affects CWV score.

🟡 **Blog list page (`/blog`) fetches posts from API client-side** — if prerendered, it fetches from live API during prerender. If API has no posts yet, the prerendered page will say "No posts yet" and Google will index a thin page.

🟡 **No blog category pages** — categories exist in DB (`post.category`) but no `/blog/category/[category]` route exists. Category aggregation pages help with long-tail keyword capture.

🟢 Blog list links to individual posts with meaningful slugs.

---

## Summary — Priority Issues

| # | Issue | Severity | File |
|---|---|---|---|
| 1 | Sinhala/Tamil content pages don't exist — zero indexed content for native language keywords | 🔴 | — |
| 2 | All pages have thin content (93–197 words) — below ranking threshold | 🔴 | content-fallback.json |
| 3 | `Article` schema `author` is `Organization` not `Person` — disqualifies rich results | 🔴 | BlogPost.jsx:91 |
| 4 | H1 on homepage has zero primary keywords | 🔴 | Home.jsx:81 |
| 5 | `sitemap.xml` not in `public/` — not version-controlled, missing if dist/ wiped | 🔴 | vite.config.js |
| 6 | Heading hierarchy wrong on `/how-it-works`: H1 → H3 → H2 | 🔴 | HowItWorks.jsx:45 |
| 7 | Blog post URLs missing from sitemap — no dynamic sitemap endpoint | 🟡 | vite.config.js |
| 8 | Missing `og:image:width` / `og:image:height` tags | 🟡 | Seo.jsx |
| 9 | `Article` schema missing `publisher`, `dateModified`, `url`, `mainEntityOfPage` | 🟡 | BlogPost.jsx:86-95 |
| 10 | Google Fonts is render-blocking | 🟡 | index.html:52-55 |
| 11 | Blog card images missing `width`/`height` → CLS | 🟡 | Blog.jsx:67 |
| 12 | No `hreflang` tags for Sinhala/Tamil | 🟡 | Seo.jsx |
| 13 | FAQ page only has 3 questions — too few for PAA coverage | 🟡 | content-fallback.json |
| 14 | No city/regional landing pages for local SEO | 🟡 | — |
| 15 | Homepage title leads with brand name, not primary keyword | 🟡 | seo/config.js:5 |
