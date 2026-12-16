# SEO Master Plan — magulsakwala.lk

**Created:** 2026-12-15  
**Based on:** Google Trends research, GSC audit, GA4 audit, competitor analysis (matchmaker.lk, poruwa.lk, mindada.lk)  
**Current status:** Phase 1 complete (2026-12-15). Phase 2 (landing pages) is next.

**Phase 1 done:** H1 keyword fixed, all meta descriptions unique + keyword-rich, "matchmaking" replaced with "marriage proposals" sitewide, page titles keyword-first, robots.txt updated, Article schema author fixed, og:image dimensions added, HTTPS redirect verified.

---

## Keyword Strategy (from Google Trends LK data)

These are the ONLY terms Sri Lankans actually search. Use these exact phrases everywhere.

### Primary targets (highest volume, use in H1 + title + meta)
| Keyword | Priority | Where to use |
|---|---|---|
| `marriage proposal sri lanka` | #1 | Homepage H1, title, meta, body |
| `matrimony sri lanka` | #2 | Register page, Tamil content |
| `marriage proposal in sri lanka` | #3 | Blog posts, body copy |
| `sri lankan marriage proposals` | #4 | Homepage subtitle, how-it-works |

### Rising opportunity (low competition, grab now)
| Keyword | Trend | Action |
|---|---|---|
| `magul karada` | +60% | Sinhala blog post |
| `maalai matrimony` | +150% | Tamil matrimony page |
| `srilankan matrimony tamil` | +50% | Tamil landing page |

### STOP using these (wrong for Sri Lanka)
| Wrong term | Why | Replace with |
|---|---|---|
| `matchmaking` | Sri Lankans search this for a TV show, not matrimony | `marriage proposals` |
| `matchmaking service` | Near-zero intent | `marriage proposal service` |
| `matchmaking website` | Near-zero intent | `matrimony site` / `marriage proposal site` |

---

## Phase 1 — Quick Wins (Week 1, ~4 hours total)

These require code changes only. No new content. Highest ROI.

---

### Task 1.1 — Fix homepage H1 (30 min)
**File:** `src/pages/Home.jsx` (around line 81)  
**Problem:** H1 "Find a match built on trust, not browsing." has zero keywords.  
**Fix:** Change to keyword-first H1, keep brand tone in subtitle.

```
H1:  "Sri Lankan Marriage Proposals — Private, Curated, Trusted"
H2 (keep existing tone):  "Our team handles every introduction quietly and carefully."
```

Or alternatively:
```
H1:  "Find Your Sri Lankan Marriage Proposal"
Subtitle: "A private introduction service for families serious about marriage."
```

---

### Task 1.2 — Fix all 6 meta descriptions (1 hour)
**File:** `src/seo/config.js`  
**Problem:** All pages share same description. Google ignores them.

Replace with these exact descriptions per page:

**Homepage (`/`)**
```
Sri Lanka's private marriage proposal service. Trusted introductions for Sinhala, Tamil and Muslim families. Register free — your details stay private until you agree.
```

**How It Works (`/how-it-works`)**
```
How Magul Sakwala connects Sri Lankan families for marriage proposals in 3 steps. Register, get reviewed, then meet matches privately. Free to register.
```

**Register (`/register`)**
```
Register your Sri Lanka marriage proposal with Magul Sakwala. Free profile review. Your photos and contact details shared only after both sides agree to an introduction.
```

**Blog (`/blog`)**
```
Advice on Sri Lankan marriage proposals, wedding traditions, and finding the right life partner. Guides for local families and diaspora.
```

**Privacy & Trust (`/privacy-trust`)**
```
How Magul Sakwala protects your privacy. No public profiles, no strangers browsing your details. Your information is shared only after mutual consent.
```

**Contact & FAQ (`/contact-faq`)**
```
Common questions about Magul Sakwala's Sri Lanka marriage proposal service. Contact us via WhatsApp, email or the form. We reply within 24 hours.
```

---

### Task 1.3 — Fix page titles (30 min)
**File:** `src/seo/config.js`

| Page | Current | Fix to |
|---|---|---|
| `/` | `Magul Sakwala — Sri Lankan Marriage Proposals` | `Sri Lankan Marriage Proposals \| Magul Sakwala` |
| `/how-it-works` | `How Magul Sakwala Works \| Magul Sakwala` | `How Our Sri Lanka Marriage Proposal Service Works \| Magul Sakwala` |
| `/blog` | `Blog \| Magul Sakwala` | `Sri Lankan Marriage & Wedding Advice Blog \| Magul Sakwala` |
| `/register` | `Register Your Marriage Proposal \| Magul Sakwala` | `Register Your Sri Lanka Marriage Proposal — Free \| Magul Sakwala` |

---

### Task 1.4 — Replace "matchmaking" sitewide (1 hour)
**Problem:** "matchmaking" has near-zero search intent in Sri Lanka. It's their word for a TV show.

**Files to search and replace:**
- `src/seo/config.js`
- `src/content-fallback.json`
- `src/pages/Home.jsx`
- `index.html` (JSON-LD serviceType field)

**Replacements:**
| Old | New |
|---|---|
| "matchmaking service" | "marriage proposal service" |
| "matchmaking" (standalone) | "marriage proposals" |
| "Sri Lankan matchmaking" | "Sri Lankan marriage proposals" |
| serviceType: "matchmaking" | serviceType: "MatrimonialService" |

---

### Task 1.5 — Fix robots.txt (15 min)
**File:** `public/robots.txt`  
**Add these Disallow lines** (stops Google wasting crawl budget on private pages):
```
Disallow: /stats
Disallow: /dashboard
Disallow: /verify-email
Disallow: /forgot-password
```

---

### Task 1.6 — Fix HTTPS redirect (15 min)
**Problem:** GSC shows `http://magulsakwala.lk/` appearing in search results alongside HTTPS version.  
**File:** `public/.htaccess`  
**Verify this rule is the FIRST rule and fires before all others:**
```apache
RewriteCond %{HTTPS} off
RewriteRule ^ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]
```

---

### Task 1.7 — Fix Article schema author type (20 min)
**File:** `src/pages/Blog/BlogPost.jsx` (line ~91)  
**Problem:** `author: { '@type': 'Organization' }` disqualifies blog posts from Google rich results.  
**Fix:**
```js
author: {
  '@type': 'Person',
  name: post.author || 'Magul Sakwala Team',
},
```

---

### Task 1.8 — Add og:image dimensions to Seo.jsx (15 min)
**File:** `src/components/Seo.jsx`  
**Add these two meta tags:**
```jsx
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="630" />
```

---

## Phase 2 — Landing Pages (Week 2–3, ~12 hours)

Competitor analysis shows matchmaker.lk has 32 community+city landing pages. That's why they rank. We need these same pages.

Each page needs: unique title, unique H1, 300+ words of content, internal links to /register.

### Task 2.1 — Community landing pages
Create these routes with real written content (300+ words each):

| URL | H1 | Target keyword |
|---|---|---|
| `/buddhist-matrimony` | "Buddhist Marriage Proposals in Sri Lanka" | "Buddhist matrimony Sri Lanka" |
| `/tamil-matrimony` | "Tamil Marriage Proposals in Sri Lanka" | "Tamil matrimony Sri Lanka" |
| `/muslim-matrimony` | "Muslim Marriage Proposals in Sri Lanka" | "Muslim matrimony Sri Lanka" |
| `/catholic-matrimony` | "Catholic Marriage Proposals in Sri Lanka" | "Catholic matrimony Sri Lanka" |
| `/sinhala-matrimony` | "Sinhala Marriage Proposals in Sri Lanka" | "Sinhala matrimony Sri Lanka" |

Each page follows this content structure:
1. H1 with keyword
2. 2-paragraph intro about that community's marriage traditions
3. "How it works" section (3 steps)
4. Privacy guarantee paragraph
5. CTA → /register

**Implementation:** Create a reusable `CommunityMatrimonyPage` component that takes props (community name, description, traditions copy). Wire up routes in `App.jsx`.

---

### Task 2.2 — City landing pages
Lower priority than community pages but important for local SEO.

| URL | H1 | Target keyword |
|---|---|---|
| `/colombo-matrimony` | "Marriage Proposals in Colombo" | "Colombo matrimony" |
| `/kandy-matrimony` | "Marriage Proposals in Kandy" | "Kandy matrimony" |
| `/jaffna-matrimony` | "Marriage Proposals in Jaffna" | "Jaffna matrimony" |
| `/galle-matrimony` | "Marriage Proposals in Galle" | "Galle matrimony" |

Same content structure as community pages. Reuse same component with city props.

---

### Task 2.3 — Trilingual URL structure (copy mindada.lk's winning tactic)
Mindada ranks in Sinhala searches because they have `/si/[page]` URLs that Google indexes separately.

Create Sinhala-language URL mirrors for 3 highest-value pages:
- `/si` — Sinhala homepage
- `/si/register` — Sinhala register page
- `/si/how-it-works` — Sinhala how it works

Add `hreflang` tags in `Seo.jsx`:
```jsx
<link rel="alternate" hreflang="en" href={`https://magulsakwala.lk${path}`} />
<link rel="alternate" hreflang="si" href={`https://magulsakwala.lk/si${path}`} />
<link rel="alternate" hreflang="ta" href={`https://magulsakwala.lk/ta${path}`} />
<link rel="alternate" hreflang="x-default" href={`https://magulsakwala.lk${path}`} />
```

---

## Phase 3 — Content / Blog (Ongoing, 2 posts/week)

Poruwa.lk has 438 blog posts = 95% of their indexed pages. That's their entire SEO moat. We need content.

### Priority blog posts to write first (target keywords with high volume + low competition):

| Post title | Target keyword | Approx words |
|---|---|---|
| "Marriage Proposal Sri Lanka — Complete Guide 2026" | `marriage proposal sri lanka` | 1,200 |
| "How to Write a Sri Lankan Marriage Proposal Profile" | `how to write marriage proposal` | 900 |
| "Magul Karada? Online Marriage Proposals vs Traditional Matchmaking" | `magul karada` | 800 |
| "Buddhist Marriage Proposals in Sri Lanka — What Families Look For" | `buddhist matrimony sri lanka` | 800 |
| "Tamil Matrimony in Sri Lanka — Finding the Right Match" | `tamil matrimony sri lanka` | 800 |
| "Best Sri Lankan Matrimony Sites in 2026 — Compared" | `best matrimonial site sri lanka` | 1,000 |
| "Poruwa Ceremony Explained — Sri Lankan Wedding Tradition" | `poruwa ceremony` | 700 |
| "Sri Lankan Wedding Traditions by Community" | `sri lankan wedding traditions` | 1,000 |
| "Red Flags in Sri Lankan Marriage Proposals" | `safe marriage proposal sri lanka` | 700 |
| "How Sri Lankans Abroad Find Marriage Proposals" | `sri lankan matrimony uk` / `australia` | 800 |

**Blog SEO rules for every post:**
- Slug must be keyword-rich (e.g. `marriage-proposal-sri-lanka-guide`)
- First 100 words must contain the target keyword
- H2 subheadings must contain related keywords
- End every post with CTA linking to `/register`
- Add related post links at bottom
- Minimum 700 words — anything shorter won't rank

---

## Phase 4 — Backlinks (Ongoing, critical)

GSC shows 0 external backlinks. This alone explains why we don't rank. Need 10+ before expecting movement.

### Backlink sources — do in this order:

1. **Google Business Profile** (free, do TODAY)
   - Create at business.google.com
   - Category: "Marriage Bureau" or "Matrimonial Service"
   - Add address, phone, website
   - = 1 backlink from Google + local map listing

2. **Social media profiles** (1 hour, do this week)
   - Facebook page: facebook.com/magulsakwala
   - Instagram: @magulsakwala
   - LinkedIn company page
   - Each profile = 1 DA-high backlink
   - = 3 backlinks immediately

3. **Sri Lankan business directories** (2 hours)
   - LankaPages.com
   - Yamu.lk
   - LankaBiz.lk
   - SriLankaYP.com
   - = 4+ backlinks

4. **Wedding vendor partnerships** (ongoing)
   - Contact 5 Sri Lankan wedding photographers, caterers, florists
   - Offer to list them as "trusted partners" on a /vendors page
   - Ask them to link back from their site
   - = 5+ backlinks over time

5. **Blog outreach** (after first 5 posts published)
   - Find Sri Lankan lifestyle bloggers / wedding bloggers
   - Offer a guest post or suggest they link to a relevant article
   - = 2-3 high-quality backlinks

6. **Wikipedia / directories** (1 hour)
   - Check if "Sri Lankan matrimonial services" page exists on Wikipedia
   - Add to any relevant lists on Sri Lanka wedding industry pages

---

## Phase 5 — Technical & Schema (Week 2, ~3 hours)

### Task 5.1 — Fix heading hierarchy on /how-it-works
**File:** `src/pages/HowItWorks.jsx` (line ~45)  
**Problem:** H1 → H3 → H2 (wrong order)  
**Fix:** Steps should be H2, sub-items H3

### Task 5.2 — Add more FAQs to /contact-faq
**File:** `src/content-fallback.json`  
**Problem:** Only 3 FAQs — too few for Google PAA coverage  
**Add at minimum:**
- "How long does the matching process take?"
- "Is Magul Sakwala free to register?"
- "How is my privacy protected?"
- "Can Sri Lankans abroad use this service?"
- "What communities do you serve?"
- "How do I know proposals are genuine?"
- "What information is shared with potential matches?"
(Total: 8-10 FAQs minimum)

### Task 5.3 — Add Article schema fields missing from BlogPost.jsx
**File:** `src/pages/Blog/BlogPost.jsx` (line ~86-95)  
**Add:**
```js
dateModified: post.updated_at || post.published_at,
url: `https://magulsakwala.lk/blog/${post.slug}`,
mainEntityOfPage: {
  '@type': 'WebPage',
  '@id': `https://magulsakwala.lk/blog/${post.slug}`,
},
publisher: {
  '@type': 'Organization',
  name: 'Magul Sakwala',
  '@id': 'https://magulsakwala.lk/#organization',
},
```

### Task 5.4 — Add blog post CTA links to /register
**File:** `src/pages/Blog/BlogPost.jsx`  
Every post should end with a CTA block linking to `/register`. This improves internal linking AND conversion.

### Task 5.5 — Add footer sitemap grid (copy matchmaker.lk tactic)
**File:** `src/components/Footer.jsx`  
Add a grid of links to all community pages and city pages once they exist.  
This passes PageRank to every landing page from every page on the site.

### Task 5.6 — Fix sitemap.xml — move to public/ and set priorities
**Problem:** `sitemap.xml` only lives in `dist/` — lost on clean build.  
**Fix:** Generate from `vite.config.js` to `public/` OR version-control a base sitemap.  
**Priority values to set:**
```
/ → 1.0
/register → 0.9
/how-it-works → 0.8
/blog/* → 0.8
/[community]-matrimony → 0.8
/blog → 0.7
/privacy-trust → 0.6
/contact-faq → 0.6
```

---

## Phase 6 — Trust & Authority (Month 2+)

Mindada's moat is 15,000 Google reviews. We need to build our version.

### Task 6.1 — Create /success-stories page
**What:** A dedicated crawlable page with anonymised couple success stories.  
**SEO value:** Ranks for "magul sakwala success stories" + builds E-E-A-T.  
**Content:** 4-6 stories, each ~100 words. Use first names only.

### Task 6.2 — Create /trust or /about page with credibility signals
**What:** List any awards, media mentions, founder credentials, years in service.  
**SEO value:** E-E-A-T signal — Google rewards sites that demonstrate real-world authority.

### Task 6.3 — Add LocalBusiness schema
**File:** `index.html` (JSON-LD block)  
**Add `LocalBusiness` schema with:**
```json
{
  "@type": "LocalBusiness",
  "name": "Magul Sakwala",
  "url": "https://magulsakwala.lk",
  "telephone": "+94-77-277-4022",
  "areaServed": "LK",
  "address": { ... }
}
```

---

## Competitor Gaps We Must Exploit First

All 3 competitors have these gaps. We can win these immediately:

| Gap | All 3 competitors have it? | Our action |
|---|---|---|
| No meta descriptions | ✅ All 3 missing | Task 1.2 — do immediately |
| No structured data / schema | ✅ All 3 missing | Tasks 1.7, 5.3 |
| No community landing pages | ✅ All 3 missing | Task 2.1 |
| No hreflang | ✅ All 3 missing | Task 2.3 |
| No Open Graph tags (mindada) | ✅ mindada missing | Already have OG — keep them |
| Thin blog (matchmaker: 4 posts, mindada: 0) | ✅ 2 of 3 weak | Phase 3 — write 10 posts |
| No FAQ schema | ✅ All 3 missing | Task 5.2 |
| No city landing pages | ✅ All 3 missing | Task 2.2 |

---

## Summary Roadmap

| Week | Tasks | Estimated hours |
|---|---|---|
| Week 1 | Phase 1 (Tasks 1.1–1.8) — on-page fixes | 4 hours |
| Week 2 | Phase 5 (Tasks 5.1–5.6) — technical fixes + Phase 4 (backlinks start) | 5 hours |
| Week 2–3 | Phase 2 (Tasks 2.1–2.2) — community + city landing pages | 12 hours |
| Week 3+ | Phase 3 — blog posts (2/week ongoing) | 2 hrs/week |
| Month 2 | Phase 2.3 — trilingual URLs | 8 hours |
| Month 2 | Phase 6 — trust pages + LocalBusiness schema | 4 hours |

**Expected timeline to first rankings:** 6–10 weeks after Phase 1 + backlinks complete.  
**Expected timeline to page 1 for long-tail keywords:** 3–4 months with consistent blogging.  
**Expected timeline to compete with matchmaker.lk on primary keywords:** 6–12 months.
