# Work Batches — open items only

**Last updated:** 2026-12-17  
**Completed batches removed** — see git log for history of what was done.

---

## Batch 2 — Content & copy (CMS strings; writes content to live DB → needs your OK)
Content lives in 3 places: `src/content-fallback.json`, `content-translations.json`, and the production `content` table (loaded via `api/import_content.php` / `php tools/db.php`). Code reads the DB first, fallback second.
| # | Change | Source |
|---|---|---|
| 2.1 | **Sinhala gaps:** 49 dashboard + 28 auth strings have empty `si` — translate (needs reviewer) | verified now |
| 2.2 | FAQs EN+SI: 9 FAQs already in fallback — need SI translations + DB write | ux §6, seo §13 |
| 2.3 | Contact page: add email link — **needs the real business email** | ux §6/8 |
| 2.4 | Registration page: earlier note on birth time/astrology | ux §3 |
| 2.5 | "Free" messaging on CTAs; ThankYou: what to do with reference ID | ux §4, §8 |
| 2.6 | 500→ larger text limit (**business decision**) | ux §7 |
| 2.7 | Thin-page copy: expand home / how-it-works / privacy-trust toward 200–300 words | seo §13 |
| 2.8 | Wording options ("curated", "mutual consent") — optional | language §4 |
**Decisions needed:** business email, success-story/testimonial content (real only), member counter yes/no, who-is-behind-us/about info.

## Batch 3 — Tamil support (feature; needs decision first)
Currently Tamil is advertised (meta, JSON-LD `availableLanguage`, og:locale) but not implemented. **Decide:** (a) build Tamil, or (b) remove the Tamil claims.
- (a) Build: `ContentProvider.jsx` locale `ta` + 3-way toggle in `Header.jsx` (+ `Header.css`); lazy-load Noto Sans Tamil; `content_ta` for ~259 strings (**needs a native translator**); `Seo.jsx` lang `ta`; Tamil WhatsApp prefill; DB `content` table needs a `ta` column or JSON shape change (`api/content.php`, `import_content.php`, `seed_content.php`).
- (b) Remove: edit `index.html` JSON-LD, `src/seo/config.js`, meta descriptions, homepage copy "Sinhala, Tamil and English".

## Batch 4 — New pages & multilingual URLs (SEO Phase 2; big, content-heavy)
- 4.1 `CommunityMatrimonyPage` reusable component + routes (buddhist/tamil/muslim/catholic/sinhala-matrimony): `src/pages/`, `routePages.js`, `App.jsx`, `vite.config.js` sitemap, `scripts/prerender.mjs` route list, `Footer.jsx` link grid.
- 4.2 City pages (colombo/kandy/jaffna/galle) using same component.
- 4.3 `/si`, `/si/register`, `/si/how-it-works` + `hreflang` in `Seo.jsx`.
- 4.4 `/success-stories`, `/trust` (or /about) pages; `LocalBusiness` schema (**needs a real address**).
- 4.5 `.htaccess`/SPA routing + prerender must include every new route.
**Needs real copy (300+ words/page) — draft available on request.**

## Batch 5 — Blog content & blog tech (needs DB write via `tools/db.php`, live DB)
- 5.1 Posts: "magul karada" (Sinhala), Liyathambara/"best sites" comparison, Tamil matrimony, then the 10-post list in master-plan Phase 3.
- 5.2 Code: related posts, category pages `/blog/category/:c`, dynamic `api/sitemap.php` for posts, bilingual post support check (`api/blog.php`).
- 5.3 Ensure blog isn't prerendered empty — add posts first, or noindex until ≥1 post.

## Batch 7 — Off-code / manual tasks (can't be done by me)
Backlinks (target 10): directories (LankaPages, Yamu, LankaBiz, SriLankaYP), Facebook/Instagram/YouTube/LinkedIn profiles + bio links, wedding-vendor partnerships; finish Google Business Profile video verification; GSC **Request Indexing** for key URLs; investigate sitemap 7-vs-6 indexed (inspect each URL); verify HTTP→HTTPS in GSC; confirm footer social URLs live (`src/constants/contact.js`); wait for CWV data; deploy to server after merge to `main`.

---

## Security & privacy batches

- **S2 — Privacy page accuracy:** rewrite `PrivacyTrust` content (CMS strings) incl. Google Analytics disclosure, retention, deletion, contact; add version/last-updated. **Needs your retention periods & privacy contact.** GA code untouched.
- **S3 — Session + CSRF + session_version:** `auth_helpers.php` (cookie flags, idle timeout, token), CSRF token endpoint + header check on all POST/PUT/DELETE, `src/hooks/AuthProvider.jsx` + shared API call helper; `users.session_version` (**schema change → needs S5 first**).
- **S5 — Migrations & integrity:** `migrations/` folder + runner (extend `api/migrate.php`), move `ensure_schema()` out of request path, FKs (`registrations.user_id`, `registration_photos.registration_id`, `email_verification_tokens.user_id`), indexes, `terms_version/privacy_version` + accepted_at columns, `session_version`, `deleted_at`. **Runs against live DB → needs backup + your go-ahead.**
- **S6 — Deletion & retention:** user "delete my account" endpoint + Dashboard UI (re-auth), cascade + file removal, `api/cleanup.php`/CLI cron with a single retention config (**periods are your business decision**).
- **S7 — Private photos:** `api/photo.php?id=` authenticated serving; move uploads out of web root if cPanel allows; change `Dashboard.jsx` and ThankYou/photo URLs to use it.
- **S8 remaining:** audit log table, admin/staff requirement doc, backup doc.
- **S9 — Duplicate email (`registrations.email` vs `users.email`) normalisation** — last, riskiest, needs data review.

---

## Architecture batches (after S5)

- **A2** Migrations (= S5).
- **A3 remaining** — storage interface (local FS abstraction), config loader.
- **A4** — repositories/services for biggest files (`register.php` 220, `profile.php` 189, `profile-photos.php` 175, `password-reset.php` 147).
- **A6** — frontend `src/api/client.js` replacing scattered `fetch` calls (also needed before S3 CSRF tokens).
- **A7** — structured server logging without PII.
- **A8** — deploy pipeline: build → test → deploy → run migrations → health check (`api/health.php`).

---

## QA batches

- **Q1** Add test runner (Vitest + Testing Library for frontend; PHPUnit or simple PHP scripts for API) and a **separate test database** — do **not** run write tests on the live DB.
- **Q2** Auth flow tests, **Q3** profile/photo tests, **Q4** responsive/console/network pass with Playwright (installed), **Q5** bugs found → file in `bugs/`, fix, report.

---

## UX batches (remaining)

- **U1 — Audit pass (no code):** walk the 8 journeys (new user, existing user, reset, photo, mobile, Sinhala, failure, family member) on desktop + 375px, record findings in `bugs/`.

---

## Decisions still needed

Tamil: build or drop claims · real business email · address for LocalBusiness · retention periods (S6) · privacy contact · testimonials/success stories (real only) · 500-char text limit · OK to write content/migrations to the live DB (or a staging DB) · translator for Sinhala/Tamil strings.
