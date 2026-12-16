# Work Batches — compiled from all dev-instructions files

**Compiled:** 2026-12-15 · **Status:** PLAN ONLY — nothing here has been implemented  
**Sources reviewed (17 files, incl. `human-centred-ux-remediation.md`):** all of `bugs/` (competitor ×3, google-search-console-findings, language-audit, seo-audit, seo-keyword-targeting, seo-master-plan, technical-audit, ux-audit) and all of `devs/` (architecture, functional-qa, security-privacy, google-indexing, seo-action-plan, seo-keywords).

Each item was checked against the current code. Tags: **[OPEN]** confirmed still true · **[DONE]** already fixed (stale entry — remove from bug file when confirmed) · **[?]** needs live/manual check.
Tell me "do Batch X" (or "X2") and I'll implement only that, test it, and remove the fixed items from the bug files.

---

## ✅ Batch 0 + Batch 1 — Done (2026-12-17)

Cleaned stale entries from seo-audit.md, language-audit.md, google-search-console-findings.md, seo-master-plan.md, ux-audit.md. Code fixes: HowItWorks h3→h2, blog card/post width+height, blog/BlogPost hard-coded strings → t(), ThankYou button+correction text → t(), Register pre-fill claim removed, sitemap per-route priorities, Article schema dateModified/publisher/url/mainEntityOfPage, blog post end-of-article register CTA, WhatsApp FAB visible hover label.

## Batch 2 — Content & copy (CMS strings; writes content to live DB → needs your OK)
Content lives in 3 places: `src/content-fallback.json`, `content-translations.json`, and the production `content` table (loaded via `api/import_content.php` / `php tools/db.php`). Code reads the DB first, fallback second.
| # | Change | Source |
|---|---|---|
| 2.1 | **Sinhala gaps:** 49 dashboard + 28 auth strings have empty `si` — translate (needs reviewer) | verified now |
| 2.2 | FAQs 3 → 8–10 (EN+SI): timeline, free?, privacy, diaspora, communities, genuineness, what's shared, religion/caste | ux §6, seo §13, master-plan 5.2 |
| 2.3 | Contact page: add WhatsApp button + email (contact page currently phone-only: `ContactFaq.jsx:49`) — **needs the real business email** | ux §6/8 |
| 2.4 | Registration page: "takes ~3 minutes", "photos optional — add later from dashboard", earlier note on birth time/astrology, rename step "Details" → clearer label | ux §3 |
| 2.5 | "Free" messaging on CTAs; timeline "what happens after I register"; ThankYou: what to do with reference ID | ux §4, §8 |
| 2.6 | Dashboard: explain 4-photo cap and which is the main photo; consider 500→ larger text limit (**business decision**) | ux §7 |
| 2.7 | Thin-page copy: expand home / how-it-works / privacy-trust toward 200–300 words | seo §13 |
| 2.8 | Wording options ("curated", "mutual consent") — optional | language §4 |
**Decisions needed:** business email, success-story/testimonial content (real only), member counter yes/no, who-is-behind-us/about info.

## Batch 3 — Tamil support (feature; needs decision first)
Currently Tamil is advertised (meta, JSON-LD `availableLanguage`, og:locale) but not implemented. **Decide:** (a) build Tamil, or (b) remove the Tamil claims.
- (a) Build: `ContentProvider.jsx` locale `ta` + 3-way toggle in `Header.jsx` (+ `Header.css`); lazy-load Noto Sans Tamil (same pattern as the Sinhala font I just added); `content_ta` for ~259 strings (**needs a native translator**); `Seo.jsx` lang `ta`; Tamil WhatsApp prefill; DB `content` table needs a `ta` column or JSON shape change (`api/content.php`, `import_content.php`, `seed_content.php`).
- (b) Remove: edit `index.html` JSON-LD, `src/seo/config.js`, meta descriptions, homepage copy "Sinhala, Tamil and English".
Source: language-audit §3, ux §8.

## Batch 4 — New pages & multilingual URLs (SEO Phase 2; big, content-heavy)
- 4.1 `CommunityMatrimonyPage` reusable component + routes (buddhist/tamil/muslim/catholic/sinhala-matrimony): `src/pages/`, `routePages.js`, `App.jsx`, `vite.config.js` sitemap, `scripts/prerender.mjs` route list, `Footer.jsx` link grid.
- 4.2 City pages (colombo/kandy/jaffna/galle) using same component.
- 4.3 `/si`, `/si/register`, `/si/how-it-works` + `hreflang` in `Seo.jsx` (hreflang only after real separate URLs exist — client-only locale switching can't be indexed).
- 4.4 `/success-stories`, `/trust` (or /about) pages; `LocalBusiness` schema (**needs a real address**); optional per-FAQ standalone URLs.
- 4.5 `.htaccess`/SPA routing + prerender must include every new route.
Source: seo-master-plan Phases 2/5/6, competitor files. **Needs real copy (300+ words/page) — I can draft, you approve.**

## Batch 5 — Blog content & blog tech (needs DB write via `tools/db.php`, live DB)
- 5.1 Posts: "magul karada" (Sinhala), Liyathambara/"best sites" comparison, Tamil matrimony, then the 10-post list in master-plan Phase 3.
- 5.2 Code: related posts, category pages `/blog/category/:c`, dynamic `api/sitemap.php` for posts, bilingual post support check (`api/blog.php`).
- 5.3 Ensure blog isn't prerendered empty ("No posts yet" thin page) — add posts first, or noindex until ≥1 post.
Source: seo-keyword-targeting bugs 6–8, seo-action-plan E, competitor-poruwa.

## ✅ Batch 6 — Technical audit leftovers — Done (2026-12-17)

6.1: `ErrorDocument 404 /index.html` replaces the catch-all RewriteRule fallback — unknown routes now return 404 status while still booting the SPA. Prerendered routes (/, /register, /how-it-works, /privacy-trust, /contact-faq, /blog) return 200; /blog/:slug will soft-404 until prerendering is added in Batch 5. 6.2: `Content-Security-Policy-Report-Only` header added to `.htaccess` covering GA/GTM, Google Fonts, accounts.google.com (OAuth). 6.3 CSRF → S3 (unchanged). 6.4 mobile nav tabIndex — low risk, left as-is.

## Batch 7 — Off-code / manual tasks (can't be done by me)
Backlinks (target 10): directories (LankaPages, Yamu, LankaBiz, SriLankaYP), Facebook/Instagram/YouTube/LinkedIn profiles + bio links, wedding-vendor partnerships; finish Google Business Profile video verification; GSC **Request Indexing** for key URLs; investigate sitemap 7-vs-6 indexed (inspect each URL); verify HTTP→HTTPS in GSC; confirm footer social URLs live (`src/constants/contact.js`); wait for CWV data; deploy to server after merge to `main`.

---

## Security & privacy batches (from `security-privacy-remediation.md`) — ordered by risk/dependency

## ✅ S1 — No-schema hardening — Done (2026-12-17)

MIME-based extension in `profile-photos.php`; image dimension cap (8000px) in `profile-photos.php` + `register.php`; `Cache-Control: no-store` + `Pragma: no-cache` on `profile.php`, `me.php`, `login.php`, `password-reset.php`, `verify-email.php`, `google_auth.php`, `profile-photos.php`; password max 128 chars in `signup.php` + `password-reset.php`; raw UA stopped in `vitals.php` (now null); `rate_limit.php` now fail-closed; rate limits added to `register.php` (5/IP/hr), `profile-photos.php` POST (10/user/hr), `google_auth.php` (10/IP/15min); `deploy.yml` exclusions expanded (`.env`, `.git`, `*.sql`, `*.zip`, `uploads/*`) + gitleaks secret-scan step added; no zip files found in repo.
- **S2 — Privacy page accuracy:** rewrite `PrivacyTrust` content (CMS strings) incl. Google Analytics disclosure, retention, deletion, contact; add version/last-updated. **Needs your retention periods & privacy contact.** GA code untouched.
- **S3 — Session + CSRF + session_version:** `auth_helpers.php` (cookie flags, idle timeout, token), CSRF token endpoint + header check on all POST/PUT/DELETE, `src/hooks/AuthProvider.jsx` + shared API call helper; `users.session_version` (**schema change → needs S5 first or one migration**).
- ✅ **S4 — Google OAuth review — Done (2026-12-17):** Added `iss` check (`accounts.google.com` / `https://accounts.google.com`). Fixed `email_verified` to accept both boolean `true` and string `'true'`. Existing `aud` check and no-auto-merge-on-email-match guard were already correct.
- **S5 — Migrations & integrity (Architecture dependency):** `migrations/` folder + runner (extend `api/migrate.php`), move `ensure_schema()` out of request path, FKs (`registrations.user_id`, `registration_photos.registration_id`, `email_verification_tokens.user_id`), indexes, `terms_version/privacy_version` + accepted_at columns, `session_version`, `deleted_at`. **Runs against live DB → needs backup + your go-ahead.**
- **S6 — Deletion & retention:** user "delete my account" endpoint + Dashboard UI (re-auth), cascade + file removal, `api/cleanup.php`/CLI cron with a single retention config (**periods are your business decision**).
- **S7 — Private photos:** `api/photo.php?id=` authenticated serving; move uploads out of web root if cPanel allows; change `Dashboard.jsx` and ThankYou/photo URLs to use it.
- **S8 — Remaining:** audit log table, admin/staff requirement doc, backup doc. ✅ Token hashing done (2026-12-17): `signup.php`, `password-reset.php` now store `hash('sha256', $token)` in DB; `verify-email.php` and `password-reset.php` lookup by hash — plaintext token never stored. Deploy invalidates active tokens (expire ≤24h). ✅ Enumeration: password-reset step 1 already returns `['ok'=>true]` regardless. ✅ CSP: done in Batch 6.2.
- **S9 — Duplicate email (`registrations.email` vs `users.email`) normalisation** — last, riskiest, needs data review.

## Architecture batches (from `architecture-scalability-remediation.md`) — after S5
- ✅ **A1 — Audit doc + architecture map — Done (2026-12-17):** Written to `dev-instructions/devs/architecture-map.md`. Key findings: `ensure_schema()` runs on every request (highest priority), missing FKs, fat endpoint files, duplicated email sending, no frontend API client, photos publicly accessible.
- **A2** Migrations (= S5).
- **A3 partial** ✅ **Mail service — Done (2026-12-17):** `api/mail.php` with `send_mail(to, subject, body, context)` centralises headers and logging. Used by `signup.php`, `password-reset.php`, `register.php`. Storage interface + config loader deferred (no immediate need); **A4** repositories/services only for the biggest files (`register.php` 206, `profile.php` 187, `profile-photos.php` 158, `password-reset.php` 142); ✅ **A5 — JSON response helper — Done (2026-12-17):** `json_response()` in `auth_helpers.php` now sets `Content-Type: application/json; charset=utf-8` and `X-Content-Type-Options: nosniff` on every response, and uses `JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES`. Shape normalisation (success/error envelope) deferred to A4 (service decomposition); **A6** frontend `src/api/client.js` replacing scattered `fetch` calls; **A7** structured server logging without PII; **A8** deploy pipeline: build → test → deploy → run migrations → health check (`api/health.php`).
- ✅ **A9 — Dependency audit — Done (2026-12-17):** `npm audit fix` resolved all 15 vulnerabilities (5 moderate, 8 high, 2 critical). vite 8.1.4→8.4.4, zod 4.4.3→4.6.7, browserslist, source-map-js and transitive deps updated. Build and lint clean.

## QA batch (from `functional-qa-audit.md`)
- **Q1** Add test runner (Vitest + Testing Library for frontend; PHPUnit or simple PHP scripts for API) and a **separate test database** — do **not** run write tests on the live DB.
- **Q2** Auth flow tests, **Q3** profile/photo tests, **Q4** responsive/console/network pass with Playwright (installed), **Q5** bugs found → file in `bugs/`, fix, report.

---

## UX batches (from `human-centred-ux-remediation.md`) — do alongside/after Batches 1–2
Rule for all U-batches: verify the issue in the real app first; **no invented statuses, staff, stats, prices, guarantees or family workflows**; GA/GSC untouched. Overlap with Batch 1/2 items is merged here — do each item once.
- **U1 — Audit pass (no code):** walk the 8 journeys (new user, existing user, reset, photo, mobile, Sinhala, failure, family member) on desktop + 375px, record findings in `bugs/` (this also seeds QA batch Q5).
- ✅ **U2 — Homepage & How It Works clarity — Done (2026-12-17):** `home.members.heading` → "Our Matchmaking Team"; new `home.members.body` (team description); WhatsApp link added to matchmaker contact section in `Home.jsx`; `home.welcome.aside_1/2/3` added (questions/family/no-pressure messages); `how-it-works.steps.step_5_body` updated to add family involvement note. All keys added to `content-fallback.json`, `api/content-fallback.json`, and `content-translations.json` (IDs 183–189). Note: `members.heading` and `step_5_body` DB values need updating in Batch 2 (DB write required) for live effect.
- ✅ **U3 — Registration clarity — Done (2026-12-17):** Step counter "Step X of Y" added, step "Details" renamed to "Matching Info", time estimate + family note added to intro, phone privacy hint added inline, photo why/later hints added before and after FileInput. New classes `register-intro-meta`, `register-intro-family`, `register-step-counter` added to `Register.css`. Content keys `register.intro.time_estimate/family_note`, `register.form.hint_phone_private/hint_photo_why/hint_photo_later` added (IDs 190–194).
- ✅ **U4 — One coherent account journey — Done (2026-12-17):** `auth.signup.subtext.en` changed from "save and manage your matches" → "Track your marriage proposal and stay in touch with our team" (ID 138); `thank-you.main.signup_cta_text.en` changed from "get matched faster" → "receive updates from our team"; Register.jsx account banner reworded to remove ambiguous "registering" → now says "Create a free account to track your proposal — you can do this after submitting." No backend change.
- ✅ **U5 — Messages — Done (2026-12-17):** Error copy rewritten to "what happened / is my data safe / what next" formula. Register `err_generic`/`err_network` updated in fallback + content-translations.json (IDs 53–54). Dashboard save/network/photo errors updated in `Dashboard.jsx`. VerifyEmail error messages and success copy updated. No new component (single-line pattern already consistent).
- ✅ **U6 — Form recovery — Done (2026-12-17):** Values already preserved on validation failure/back (form state persists across steps). Added `beforeunload` listener (warns on browser refresh/close) and `useBlocker` (warns on React Router internal navigation). Blocker shows a fixed bottom bar with "Leave anyway" / "Stay on page" actions. `submitted` flag clears both blockers after successful form submit. No localStorage (needs decision). Files: `Register.jsx`, `Register.css`.
- ✅ **U7 — Dashboard journey — Done (2026-12-17):** No `status` column in `registrations` — added truthful "being reviewed" note (`dashboard.status.review_note`). Completeness hints show if photos missing or <2 optional fields filled (`photo_tip`, `detail_tip`). Photos section shows "first photo is main profile photo" note (`dashboard.photos.main_note`). Edit form photo hint upgraded to cap+main note (`edit_cap_note`). New CSS classes: `.dashboard-status-note`, `.dashboard-completeness-tips`, `.dashboard-tip`, `.dashboard-photos-note`. Empty/loading states were already complete. Files: `Dashboard.jsx`, `Dashboard.css`, `src/content-fallback.json`, `api/content-fallback.json`.
- ✅ **U8 — FAQ + human contact — Done (2026-12-17):** 9 FAQs (was 3) covering timeline, free?, privacy, diaspora, communities, genuineness, shared info, religion/caste — added to fallback + content-translations.json (IDs 195–206). WhatsApp button added to contact section in `ContactFaq.jsx` (new `.cf-contact-actions` + `.cf-whatsapp-btn` CSS). FAB overlap fixed: `register-section` bottom padding now `max(5rem, calc(76px + env(safe-area-inset-bottom) + 20px))`. FAB hover label already done in Batch 1. Email link skipped — needs real business email. Fixed items removed from `ux-audit.md`.
- ✅ **U9 — Mobile + Sinhala + accessibility sweep — Done (2026-12-17):** DatePicker + TimePicker now render native `<input type="date/time">` on screens ≤600px (using `useIsSmallScreen` hook; CSS `.datepicker-native` / `.timepicker-native` matches field styling). Touch targets already 44px minimum throughout. Language persistence via localStorage already in place. FAB overlap fixed in U8. `errors.form` and `saveError` now have `role="alert"` for screen reader announcements. Contrast gap noted: `--stone-lt` (#A09589) on `--bone` (~2.8:1) used in optional labels — design token decision needed. Long Sinhala labels blocked pending Batch 2.1.
- ✅ **U10 — Analytics privacy check — Done (2026-12-17):** GA is standard page-view only — no custom gtag calls anywhere in React source. `reportVitals.js` sends metric name/value/rating + `window.location.pathname` (not full URL) only. OG image is static `DEFAULT_OG_IMAGE`, not user photos. `/thank-you` registration ID passes via React Router state (not URL params). No PII leaks found.
- ✅ **U11 — Final UX report + 1–10 scores — Done (2026-12-17):** Written to `dev-instructions/devs/ux-final-report.md`. Overall score 6/10 (up from ~3/10). Top remaining gaps: trust signals (no testimonials/about page), Tamil decision, ThankYou blocked, formal privacy policy — all require business decisions or Batch S content work.
Decisions needed first: which dashboard statuses truly exist · is "registering for a family member" supported (field or note only) · draft-saving allowed? · real statements about response time/cost/privacy (none will be invented).

---

## Suggested order
1. **Batch 0 → Batch 1** (safe, quick wins, no decisions); **U1** audit can run in parallel
2. **S1** (real security gain without schema changes)
3. **Q1** (test setup, so later batches are verifiable)
4. **Batch 2** content + **U2–U9** UX work (they share the same files/strings — do together) + **Batch 6/7** in parallel with your manual work
5. **S5 → S3 → S6 → S7 → S2** (schema-dependent, needs backup + approvals)
6. **Batch 3** Tamil (after your decision), **Batch 4/5** pages and posts
7. **Architecture A3–A9**, **S8–S9**

## Decisions I need from you before the matching batch
Tamil: build or drop claims · real business email · address for LocalBusiness · retention periods (S6) · privacy contact · whether to log IPs · testimonials/success stories (real only) · 500-char text limit · OK to write content/migrations to the live DB (or a staging DB) · translator for Sinhala/Tamil strings.
