# Work Batches — compiled from all dev-instructions files

**Compiled:** 2026-12-15 · **Status:** PLAN ONLY — nothing here has been implemented  
**Sources reviewed (17 files, incl. `human-centred-ux-remediation.md`):** all of `bugs/` (competitor ×3, google-search-console-findings, language-audit, seo-audit, seo-keyword-targeting, seo-master-plan, technical-audit, ux-audit) and all of `devs/` (architecture, functional-qa, security-privacy, google-indexing, seo-action-plan, seo-keywords).

Each item was checked against the current code. Tags: **[OPEN]** confirmed still true · **[DONE]** already fixed (stale entry — remove from bug file when confirmed) · **[?]** needs live/manual check.
Tell me "do Batch X" (or "X2") and I'll implement only that, test it, and remove the fixed items from the bug files.

---

## Already fixed — stale entries in the bug files (clean up, no code work)
Verified in code: Article `author` is `Person` · `og:image:width/height` present · `robots.txt` has /stats, /dashboard, /verify-email, /forgot-password · homepage H1 is keyword-first ("Sri Lankan Marriage Proposals — …") · locale toggle has descriptive aria-label · HTTPS redirect rule exists first in `public/.htaccess` · Google Business Profile created (verification pending) · GSC bugs 2 and 3 · seo-keyword-targeting bugs 1–5.
→ **Batch 0:** delete these lines from `seo-audit.md`, `language-audit.md`, `google-search-console-findings.md`, `seo-master-plan.md` Phase 1, `seo-action-plan.md` (tick/remove). ~15 min, docs only.

---

## Batch 1 — Small frontend/SEO code fixes (no DB, no content, low risk) ⭐ start here
| # | Change | File(s) | Source |
|---|---|---|---|
| 1.1 | Heading order H1→H3→H2: make steps `<h2>` (CTA stays h2) | `src/pages/HowItWorks.jsx` (lines 45, 53) | seo-audit §4 |
| 1.2 | Blog card images: add `width`/`height` (CSS already has aspect ratio) | `src/pages/Blog/Blog.jsx:73` | seo-audit §7, technical |
| 1.3 | Replace hard-coded English ("Post not found", "Failed to load post", "← Back to Blog", "No posts yet", "Failed to load posts") with `t()` keys | `Blog.jsx`, `BlogPost.jsx` + new keys in `content-fallback.json`/`content-translations.json` | language-audit §8 |
| 1.4 | ThankYou: hard-coded "Create an account to track your proposal", "Need to correct something?/Contact us" → `t()` | `src/pages/ThankYou.jsx:29,36-40` | language-audit, ux §4 |
| 1.5 | Remove false "Sign in to pre-fill your details" claim (form has no prefill logic) | `src/pages/Register.jsx:184` | ux §3 |
| 1.6 | Mobile nav shows two Register buttons (header CTA + menu CTA): hide header CTA on mobile when menu open | `Header.jsx:134,191`, `Header.css` | ux §5 |
| 1.7 | Sitemap priorities (/ 1.0, /register 0.9, how-it-works 0.8, blog 0.7, privacy/contact 0.6) | `vite.config.js:78-90` (plugin supports per-route config) | seo-audit §10, master-plan 5.6 |
| 1.8 | Article schema: add `dateModified`, `publisher`, `url`, `mainEntityOfPage` | `BlogPost.jsx:86-96` | seo-audit §3, master-plan 5.3 |
| 1.9 | Blog post end-of-article CTA → `/register` + link back to home/how-it-works | `BlogPost.jsx` (~line 148) | seo-audit §6, master-plan 5.4 |
| 1.10 | `Service` schema `name`; homepage title/meta tidy | `src/seo/schema.js` | seo-audit §3 |
| 1.11 | Add `alt`-less/aria: visible label on WhatsApp FAB (tooltip/label) | `WhatsAppButton.jsx/.css` | ux §10 |
| 1.12 | Check FAB doesn't cover submit buttons on small screens/keyboard open | `WhatsAppButton.css`, `Register.css` | ux §9 |
**Risk:** low · **Verify:** `npm run lint`, `npm run build`, visual check at 375px.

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

## Batch 6 — Technical audit leftovers (`technical-audit.md`)
- 6.1 SPA 404 returns 200 — partly possible with `.htaccess` (prerendered known routes + 404 fallback page); document limit.
- 6.2 CSP header (`public/.htaccess`) — must allow GA/GTM, Google Fonts, OAuth (`accounts.google.com`); start as `Content-Security-Policy-Report-Only`. Overlaps Security S6.
- 6.3 CSRF → moved into Security batch S3.
- 6.4 Mobile nav `tabIndex` — low risk, leave.

## Batch 7 — Off-code / manual tasks (can't be done by me)
Backlinks (target 10): directories (LankaPages, Yamu, LankaBiz, SriLankaYP), Facebook/Instagram/YouTube/LinkedIn profiles + bio links, wedding-vendor partnerships; finish Google Business Profile video verification; GSC **Request Indexing** for key URLs; investigate sitemap 7-vs-6 indexed (inspect each URL); verify HTTP→HTTPS in GSC; confirm footer social URLs live (`src/constants/contact.js`); wait for CWV data; deploy to server after merge to `main`.

---

## Security & privacy batches (from `security-privacy-remediation.md`) — ordered by risk/dependency
Verified starting points in code: `api/db.php` has `ensure_schema()` running CREATE/ALTER on requests · `api/profile-photos.php:82` takes extension from the **original filename** (register.php already uses MIME) · `api/rate_limit.php` uses `sys_get_temp_dir()` and fails open · only `api/terms.php` sends `no-store` · `api/uploads/.htaccess` = deny all (good, but photos are served how? check `profile-photos.php`) · `api/vitals.php` stores raw user agent (500 chars) · register has `termsAccepted` bool only · no tests, no admin interface found.

- **S1 — No-schema hardening (do first, low risk):** MIME-based extension in `profile-photos.php`; image dimension/size caps; `Cache-Control: no-store` + `Pragma` on `profile.php`, `me.php`, `login.php`, `password-reset.php`, `verify-email.php`, `google_auth.php`, `profile-photos.php`; password min/max (128) in `signup.php`/`password-reset.php`; stop raw UA in `vitals.php`; atomic fail-closed `rate_limit.php` + limits on `register.php`, photo mutations, Google auth; `deploy.yml` excludes (`.env`, `.git`, `*.sql`, `*.zip`, `uploads/*`) + a secret-scan step. Note repo contains `api.zip`, `dist.zip` — check for secrets/remove from git.
- **S2 — Privacy page accuracy:** rewrite `PrivacyTrust` content (CMS strings) incl. Google Analytics disclosure, retention, deletion, contact; add version/last-updated. **Needs your retention periods & privacy contact.** GA code untouched.
- **S3 — Session + CSRF + session_version:** `auth_helpers.php` (cookie flags, idle timeout, token), CSRF token endpoint + header check on all POST/PUT/DELETE, `src/hooks/AuthProvider.jsx` + shared API call helper; `users.session_version` (**schema change → needs S5 first or one migration**).
- **S4 — Google OAuth review:** `api/google_auth.php` (97 lines): verify aud/iss/email_verified/sub, no auto-merge on matching email.
- **S5 — Migrations & integrity (Architecture dependency):** `migrations/` folder + runner (extend `api/migrate.php`), move `ensure_schema()` out of request path, FKs (`registrations.user_id`, `registration_photos.registration_id`, `email_verification_tokens.user_id`), indexes, `terms_version/privacy_version` + accepted_at columns, `session_version`, `deleted_at`. **Runs against live DB → needs backup + your go-ahead.**
- **S6 — Deletion & retention:** user "delete my account" endpoint + Dashboard UI (re-auth), cascade + file removal, `api/cleanup.php`/CLI cron with a single retention config (**periods are your business decision**).
- **S7 — Private photos:** `api/photo.php?id=` authenticated serving; move uploads out of web root if cPanel allows; change `Dashboard.jsx` and ThankYou/photo URLs to use it.
- **S8 — Hash reset/verify tokens, enumeration check, audit log table, admin/staff requirement doc, backup doc, CSP (shared with Batch 6.2).**
- **S9 — Duplicate email (`registrations.email` vs `users.email`) normalisation** — last, riskiest, needs data review.

## Architecture batches (from `architecture-scalability-remediation.md`) — after S5
- **A1** Audit doc + architecture map (docs only).
- **A2** Migrations (= S5).
- **A3** `api/infrastructure/` storage interface (local FS), mail service (centralise email in `signup.php`, `password-reset.php`, `register.php`), config loader; **A4** repositories/services only for the biggest files (`register.php` 206, `profile.php` 187, `profile-photos.php` 158, `password-reset.php` 142); **A5** consistent JSON error/response helper (extend `json_response()` in `auth_helpers.php`); **A6** frontend `src/api/client.js` replacing scattered `fetch` calls; **A7** structured server logging without PII; **A8** deploy pipeline: build → test → deploy → run migrations → health check (`api/health.php`); **A9** dependency audit (`npm audit`).

## QA batch (from `functional-qa-audit.md`)
- **Q1** Add test runner (Vitest + Testing Library for frontend; PHPUnit or simple PHP scripts for API) and a **separate test database** — do **not** run write tests on the live DB.
- **Q2** Auth flow tests, **Q3** profile/photo tests, **Q4** responsive/console/network pass with Playwright (installed), **Q5** bugs found → file in `bugs/`, fix, report.

---

## UX batches (from `human-centred-ux-remediation.md`) — do alongside/after Batches 1–2
Rule for all U-batches: verify the issue in the real app first; **no invented statuses, staff, stats, prices, guarantees or family workflows**; GA/GSC untouched. Overlap with Batch 1/2 items is merged here — do each item once.
- **U1 — Audit pass (no code):** walk the 8 journeys (new user, existing user, reset, photo, mobile, Sinhala, failure, family member) on desktop + 375px, record findings in `bugs/` (this also seeds QA batch Q5).
- **U2 — Homepage & How It Works clarity:** journey strip (Register privately → reviewed → team considers → you approve → introduction/family), "Our matchmaking team" wording, contact-before-registering path. Files: `Home.jsx`, `HowItWorks.jsx`, content strings. (Merges ux-audit §1, Batch 2.5/2.7.)
- **U3 — Registration clarity:** step names + "Step X of Y", required/optional markers, helper text for birth time, photo (why/who sees/required), phone, religion/community, short privacy reassurance per sensitive field, time estimate, "photos can be added later", family/"on behalf of" note (wording only), remove false pre-fill banner. Files: `Register.jsx/.css`, `FileInput.jsx`, content strings. (Merges Batch 1.5, Batch 2.4.)
- **U4 — One coherent account journey:** resolve register vs sign-up vs sign-in confusion (`Register.jsx`, `SignUp.jsx`, `ThankYou.jsx` CTA wording, `AuthProvider.jsx`). Verify flow first; no backend change.
- **U5 — Messages:** shared friendly error/success message helper + rewrite error and success copy for registration, profile save, photo, reset, verify, login/logout (what happened / is my data safe / what next). Files: all pages with `catch`/error states, `ErrorBoundary.jsx`, content strings. (Pairs with Batch 1.3/1.4.)
- **U6 — Form recovery:** keep values on validation failure/back, `beforeunload` unsaved-changes warning, safe refresh handling. **No sensitive data in localStorage**; any draft persistence needs your decision.
- **U7 — Dashboard journey:** status area only if a real status field exists (check `registrations` columns; **likely needs backend/business decision** — otherwise show a truthful "Registration received / being reviewed by our team" note), calm profile-completeness hint (computed from real fields), photo-cap + primary-photo explanation, empty/loading states. Files: `Dashboard.jsx/.css`, `api/profile.php`.
- **U8 — FAQ + human contact:** anxiety-reducing FAQ set (merges Batch 2.2/2.3), WhatsApp + email on contact page, FAB label/overlap fixes (merges Batch 1.11/1.12).
- **U9 — Mobile + Sinhala + accessibility sweep:** touch targets, date/time pickers on iOS, sticky/FAB overlap, long Sinhala labels/wrapping, language persistence, focus/labels/aria-live error announcements, contrast. Depends on Batch 2.1 (Sinhala gaps).
- **U10 — Analytics privacy check:** confirm no profile data in GA events/URLs/OG (read-only unless a leak is found).
- **U11 — Final UX report + 1–10 scores** (format in the dev file).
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
