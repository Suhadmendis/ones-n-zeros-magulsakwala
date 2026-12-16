# SEO Action Plan — magulsakwala.lk

**Goal:** Appear on Google page 1 for "marriage proposal sri lanka" and related terms.  
**Current state:** 5 impressions, 0 clicks, 3 months. Zero backlinks. Not ranking for any competitive keyword.

---

## To-Do List

### A — Deploy (Claude does this)

- [ ] Deploy today's SEO code changes to the server
  - MarriageAgency schema type added
  - serviceType fixed ("Matchmaking" removed — means TV show in LK)
  - Free offer (price: 0) added to service schema
  - X-Frame-Options + Permissions-Policy security headers
  - Hero image decoding conflict fixed
  - "Free — no payment required" note now shows on Register CTA
  - og:image dimensions added to static HTML

### B — Request Indexing (do in GSC — takes 5 mins)

Go to: search.google.com/search-console → URL Inspection → paste each URL → click "Request Indexing"

- [ ] `https://magulsakwala.lk/`
- [ ] `https://magulsakwala.lk/how-it-works`
- [ ] `https://magulsakwala.lk/register`
- [ ] `https://magulsakwala.lk/privacy-trust`
- [ ] `https://magulsakwala.lk/contact-faq`
- [ ] `https://magulsakwala.lk/blog`

### C — Google Business Profile ✅ Done (pending verification)

- [x] Created profile: "Magul Sakwala", category "Marriage Counsellor" (closest Google offers), service area: Sri Lanka
- [x] Phone: 077 277 4022, Website: https://magulsakwala.lk
- [x] Service: "Marriage Proposal Service" (custom)
- [x] Business description added (keyword-optimised, 521 chars)
- [ ] **Verify listing** — Google only offers video verification for LK. Record ~2 min video on phone showing: location, device logged into GBP/site, proof of management. Upload via Google Maps app → Business Profile → Get verified.

**Why:** Instant Google Maps presence + Knowledge Panel + counts as a backlink from Google itself.

### D — Social Media Profiles (free, ~1 hour)

Create profiles on each platform — even a minimal profile with name + website URL counts as a backlink:

- [ ] Facebook page: facebook.com/magulsakwala
- [ ] Instagram: instagram.com/magulsakwala
- [ ] YouTube channel (even with no videos)
- [ ] Add magulsakwala.lk to bio/website field on each

**Why:** 3–4 backlinks from high-authority domains. Google discovers them within days.

### E — Blog Posts (Claude writes, needs SSH tunnel + DB connection)

Once SSH tunnel is running (`ssh -L 3307:localhost:3306 -N -f magulsak@209.42.255.1`):

- [ ] Write + insert: "magul karada" Sinhala blog post
  - Target: "magul karada" (+60% trending, near-zero competition)
  - ~400 words in Sinhala + English
- [ ] Write + insert: Liyathambara comparison post
  - Target: "best marriage proposal site Sri Lanka", comparison searchers
  - ~500 words English
- [ ] Write + insert: Tamil matrimony post
  - Target: "Tamil matrimony Sri Lanka", "maalai matrimony" (+150% trending)
  - ~400 words English + Tamil phrases in body

### F — Sri Lankan Business Directories (free, ~2 hours)

Submit the site to each directory. Free listings, each = one backlink:

- [ ] LankaPages.com — lankapages.com/add-business
- [ ] Yamu.lk — yamu.lk (contact to add listing)
- [ ] LankaBiz — lankabiz.lk
- [ ] General matrimony directories (search "matrimony site directory")

**Target:** 10 quality backlinks before expecting competitive keyword rankings.

---

## What to Expect After

| Action | Expected result | Timeline |
|---|---|---|
| Deploy code changes | Google picks up MarriageAgency schema | 1–2 weeks after indexing |
| Request indexing | Updated schema reaches Google | Hours–days |
| Google Business Profile | Appears in Maps + Knowledge Panel | 1–2 weeks after verification |
| Social profiles | 3–4 new backlinks | Days |
| Blog posts (3) | New indexed pages, impressions for long-tail keywords | 2–4 weeks |
| Directory listings | 5–10 backlinks, domain authority starts building | 4–8 weeks |
| **Combined effect** | Start appearing for "marriage proposal sri lanka" | 2–3 months |

---

## Why We're Not Ranking Now

Google has 3 signals that determine ranking: **relevance** (keywords/schema), **authority** (backlinks), **trust** (age + signals).

- Relevance: fixed today with schema + keyword changes
- Authority: **0 backlinks** — this is the main blocker
- Trust: site is new (2026), takes time

No amount of on-page SEO fixes a zero-backlink site for competitive terms. Steps C, D, F above directly fix the authority gap.
