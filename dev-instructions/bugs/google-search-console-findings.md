# Google Search Console — Live Findings

**Checked:** 2026-12-15  
**Property:** sc-domain:magulsakwala.lk  
**Bugs 2, 3 fixed 2026-12-15. Bugs 1, 4, 5, 6 remain (off-code or traffic-dependent).**

---

## Overview Numbers (3-month window, as of Dec 15 2026)

| Metric | Value |
|---|---|
| Total clicks | **0** |
| Total impressions | **5** |
| Average CTR | 0% |
| Average position | 3.2 (meaningless at 5 impressions) |
| Indexed pages | 6 |
| Not indexed pages | 2 (intentional noindex — /sign-in, /stats) |
| External backlinks | **0** |
| Internal links | 15 |

**Verdict:** Site is essentially invisible. 5 impressions in 3 months means Google is barely showing us in any search result.

---

## Bug 1 — Zero external backlinks (critical)

**Where:** GSC → Links → External links: Total 0  
**Problem:** No external website links to magulsakwala.lk. Zero. Backlinks are Google's primary trust signal. Without any, the site has no domain authority and cannot rank for competitive keywords no matter how good the on-page SEO is.

**Fix — backlink sources to pursue (in order of ease):**
1. Submit to Sri Lankan business directories: LankaPages, Yamu.lk, LankaBiz
2. List on Google Business Profile (free, counts as a backlink from Google properties)
3. Reach out to Sri Lankan bloggers / wedding vendors for mentions
4. Submit to general matrimony site directories
5. Guest post on a Sri Lankan lifestyle or wedding blog with a link back
6. Create social media profiles (Facebook, Instagram, LinkedIn) — each profile = a backlink
7. Add site to Wikipedia's "Sri Lankan matrimonial services" section if one exists

**Target:** Get to 10 quality backlinks before expecting any keyword ranking improvement.

---

## Bug 2 — HTTP version of site appearing in search results

**Where:** GSC → Performance → Pages tab  
**URLs showing impressions:**
- `https://magulsakwala.lk/` — 3 impressions
- `https://magulsakwala.lk/contact-faq` — 3 impressions  
- `http://magulsakwala.lk/` — 2 impressions ⚠️

**Problem:** The HTTP (non-HTTPS) version of the homepage is appearing in Google search results. This means Google's crawl found and indexed it despite the HTTPS redirect. Split impressions between HTTP and HTTPS versions dilute any ranking signal.

**Fix:** Confirm `.htaccess` correctly 301-redirects all HTTP requests to HTTPS. Then submit `https://magulsakwala.lk/` for URL inspection in GSC and request re-indexing of the HTTPS version.

**File:** `public/.htaccess` — verify this rule exists and fires first:
```apache
RewriteCond %{HTTPS} off
RewriteRule ^ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]
```

---

## Bug 3 — /stats page should be blocked in robots.txt

**Where:** GSC → Pages → Excluded by noindex tag → Examples  
**Pages excluded:** `/sign-in` (correct), `/stats` (⚠️ unexpected)  

**Problem:** `/stats` is an admin/analytics page that Google crawled on Dec 5, 2026. It has `noindex` so Google won't index it, but Google is still wasting crawl budget visiting it. It should be blocked in `robots.txt` entirely.

**Fix:** Add to `public/robots.txt` (or `.htaccess` Disallow):
```
Disallow: /stats
Disallow: /dashboard
Disallow: /verify-email
Disallow: /forgot-password
```

**File:** `public/robots.txt`

---

## Bug 4 — Only 2 pages ever appeared in search results

**Where:** GSC → Performance → Pages tab (3 months)  
**Pages with impressions:** homepage (3), /contact-faq (3), http homepage (2). That's it.

**Problem:** Pages like `/register`, `/how-it-works`, `/blog`, `/privacy-trust` have never appeared in a single search result in 3 months. This confirms they have zero keyword signals that match any real search query.

**Fix:** Directly tied to Bugs in `seo-keyword-targeting.md` — fix H1s, meta descriptions, and page titles on all pages to include target keywords. Without keyword signals, Google won't show those pages for any query.

---

## Bug 5 — Sitemap has 7 discovered pages but only 6 indexed

**Where:** GSC → Sitemaps  
**Sitemap status:** Success ✅  
**Submitted:** Dec 5, 2026 | **Last read:** Dec 13, 2026  
**Discovered:** 7 pages | **Indexed:** 6 pages

**Problem:** One page in the sitemap is not indexed. Combined with the noindex on /sign-in and /stats (which shouldn't be in the sitemap), there may be a URL in the sitemap that Google is refusing to index.

**Fix:** Cross-check sitemap.xml contents against what GSC shows as indexed. Remove /sign-in and /stats from sitemap if present. Run URL Inspection on each sitemap URL to identify the unindexed one.

---

## Bug 6 — Core Web Vitals: No data

**Where:** GSC → Experience → Core Web Vitals  
**Status:** "No data" for both mobile and desktop

**Problem:** Google cannot measure real-user performance because there is not enough traffic. This means the site has never appeared in the Top 25 search results for any query with enough volume to generate CWV data. No CWV data = Google cannot evaluate page experience = further ranking disadvantage.

**This is a symptom of the traffic problem, not a code problem.** Fix bugs 1–4 first (backlinks + keyword targeting). Once traffic arrives, CWV data will populate.

---

## Summary — Priority Order

| # | Bug | Priority |
|---|---|---|
| 1 | 0 external backlinks — pursue 10 quality links | 🔴 Urgent |
| 2 | HTTP version appearing in SERPs — verify HTTPS redirect | 🔴 Urgent |
| 3 | /stats not blocked in robots.txt | 🟡 Medium |
| 4 | Only homepage + contact-faq ever appeared in search | 🔴 Fix via keyword bugs |
| 5 | Sitemap page count mismatch (7 discovered, 6 indexed) | 🟡 Investigate |
| 6 | No Core Web Vitals data | 🟢 Resolves with traffic |
