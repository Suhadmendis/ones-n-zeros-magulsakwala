# Architecture Map — magulsakwala.lk

**Written:** 2026-12-17 (A1)  
**Purpose:** Current-state map to guide A2–A9 work. Read before touching any backend file.

---

## Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19, Vite 8, React Router v7, plain JS (no TypeScript) |
| Backend | PHP 8, fat-endpoint files, PDO + MySQL, no framework |
| Database | MySQL on cPanel (`magulsak_db` at `209.42.255.1:3306`) |
| Auth | PHP sessions (`session_start()` via `auth_helpers.php`) |
| Email | PHP `mail()` — in `signup.php`, `password-reset.php`, `register.php` |
| File storage | Local filesystem — `uploads/` on cPanel web root (publicly accessible) |
| External | Google OAuth (`oauth2.googleapis.com/tokeninfo`), GA/GTM |

---

## Flow

```
Browser
  │── React SPA (Vite build in dist/)
  │     ├── ContentProvider (loads /api/content.php → localStorage cache)
  │     ├── AuthProvider (loads /api/me.php on mount)
  │     └── Page components → scattered fetch() calls → /api/*.php
  │
  └── /api/*.php (PHP endpoints on cPanel)
        ├── require db.php          (db_connect + ensure_schema)
        ├── require auth_helpers.php (start_session, current_user, json_response)
        ├── require rate_limit.php  (MySQL-backed counters)
        ├── Business logic          (validation, DB queries, email, file I/O)
        └── json_response(...)
              │
              ├── MySQL (PDO prepared statements, no ORM)
              ├── Local filesystem (uploads/, cPanel file manager)
              └── External: Google tokeninfo, PHP mail()
```

---

## API endpoints

| File | Method | Purpose | Lines |
|------|--------|---------|-------|
| `content.php` | GET | CMS strings (DB → fallback JSON) | 38 |
| `health.php` | GET | Uptime check | — |
| `me.php` | GET | Current session user | — |
| `login.php` | POST | Email + password login | 58 |
| `logout.php` | POST | Destroy session | — |
| `signup.php` | POST | Create account + send verify email | 104 |
| `verify-email.php` | GET | Consume email verification token | 57 |
| `google_auth.php` | POST | Google OAuth sign-in / account create | 109 |
| `password-reset.php` | POST (2 ops) | Request reset + consume token | 147 |
| `register.php` | POST | Submit marriage proposal (multipart) | 220 |
| `profile.php` | GET + PUT | Read/update own registration | 189 |
| `profile-photos.php` | GET + POST + DELETE | Manage profile photos | 175 |
| `blog.php` | GET | Blog post list + single post | 79 |
| `terms.php` | GET | Registration terms text | — |
| `vitals.php` | POST | Web Vitals telemetry | 46 |
| `contact.php` | — | Contact details (not an API, served as JSON) | — |

**Shared infrastructure:**
- `db.php` — `db_connect()` + `ensure_schema()` (see problem below)
- `auth_helpers.php` — `start_session()`, `current_user()`, `json_response()`, `client_ip()`
- `rate_limit.php` — MySQL-backed rate limiting; fail-closed
- `config.php` — env detection (Darwin = local tunnel; else production)

---

## Database schema (confirmed via ensure_schema())

| Table | Key columns | Notes |
|-------|-------------|-------|
| `registrations` | id, name, email, phone, gender, dob, district, birth_time, photo_path (legacy), user_id, height, education, occupation, religion, caste, civil_status, about_me, partner_expectations, created_at | No `status` column |
| `users` | id, name, email, password_hash, google_id, avatar_url, email_verified | No FK to registrations |
| `registration_photos` | id, registration_id, photo_path, sort_order | No FK (risk) |
| `email_verification_tokens` | id, user_id, token, expires_at, used_at | No FK (risk) |
| `web_vitals` | id, metric, value, rating, page, navigation_type, created_at | Telemetry only |
| `terms` | id, version, body, created_at | Versioned terms |
| `content` | id, page, section, key, en, si | CMS strings |
| `rate_limit_hits` | key, hit_count, window_start | Rate limiter state |

**Missing foreign keys:** `registration_photos.registration_id`, `email_verification_tokens.user_id` — no referential integrity enforcement. Orphaned rows possible (S5).

---

## Frontend structure

```
src/
  main.jsx               Entry point — StrictMode, providers, router
  App.jsx                Route definitions (React Router), lazy-loaded pages
  routePages.js          Route metadata (path, title, prerender flag)

  hooks/
    ContentProvider.jsx  CMS content fetch + locale toggle + t() function
    ContentContext.js    Context object
    AuthProvider.jsx     Session auth state (me.php on mount)
    AuthContext.js       Context object
    useAuth.js           Hook
    useContent.js        Hook
    useMediaQuery.js     Unused? (DatePicker/TimePicker have own useIsSmallScreen)

  components/
    Header.jsx           Nav, locale toggle, mobile menu
    Footer.jsx           Links, socials, scroll-to-top
    Layout.jsx           Page wrapper (Header + Footer)
    Seo.jsx              React Helmet meta tags
    DatePicker.jsx       Custom + native fallback (≤600px) date picker
    TimePicker.jsx       Custom + native fallback time picker
    Select.jsx           Custom searchable select
    FileInput.jsx        Photo upload input
    WhatsAppButton.jsx   FAB — fixed WhatsApp CTA
    Button, Card, Badge, WaveDivider, ImagePlaceholder, ErrorBoundary

  pages/
    Home.jsx             Homepage (174 lines)
    HowItWorks.jsx       How it works page
    Register.jsx         4-step registration form (477 lines)
    Dashboard.jsx        Profile view + edit + photo management (755 lines)
    SignIn / SignUp       Auth pages
    VerifyEmail          Token consumption
    ForgotPassword       Password reset request + form
    ThankYou             Post-registration confirmation
    Blog / BlogPost      Blog list + single post
    ContactFaq           FAQ + contact
    PrivacyTrust / NotFound

  seo/
    config.js            Site-wide SEO defaults
    schema.js            JSON-LD schemas (Article, Organization, etc.)
    reportVitals.js      Web Vitals → /api/vitals.php

  utils/
    validation.js        Registration form validation (shared)
    lazyWithPreload.jsx  Lazy-load wrapper

  constants/
    contact.js           Phone, WhatsApp URL, social links (keep in sync with api/contact.php)

  theme/
    tokens.css           CSS custom properties (colours, radius, etc.)
```

---

## Identified architecture problems (priority order)

### 1. Schema management runs on every request (CRITICAL — A2 / S5)
`db.php` calls `ensure_schema()` from every endpoint. This runs `CREATE TABLE IF NOT EXISTS` and inline `ALTER TABLE` migrations on every HTTP request. Problems:
- Race condition risk under concurrent load
- No rollback on partial failure
- ALTER statements silently do nothing if already applied — no audit trail
- Migrations are ordered by PHP `try/catch`, not by explicit version
**Fix:** Move to `migrations/` folder, run at deploy only. Remove `ensure_schema()` from request path.

### 2. No foreign keys (MEDIUM — S5)
`registration_photos.registration_id` and `email_verification_tokens.user_id` have no FK constraints. Orphaned photos can accumulate silently.

### 3. Fat endpoint files mixing responsibilities (MEDIUM — A4)
`register.php` (220 lines) does validation + DB insert + file save + email send in one file. Same pattern in `profile.php`, `profile-photos.php`, `password-reset.php`. Hard to test, hard to change one concern without touching others.

### 4. Email sending is duplicated (MEDIUM — A3)
PHP `mail()` called in three separate files (`signup.php:93`, `password-reset.php:136`, `register.php:214`) with duplicated header construction. No central mail service.

### 5. No frontend API client (MEDIUM — A6)
Every page component has its own `fetch('/api/...')` calls with duplicated auth headers, error handling, and response parsing. `Dashboard.jsx` has ~6 separate fetch calls.

### 6. Photos publicly accessible (HIGH — S7)
`uploads/` is under the web root. Any URL to a photo file is publicly accessible without auth. Fix: serve via authenticated `api/photo.php?id=` and move `uploads/` out of web root.

### 7. Session hardening incomplete (MEDIUM — S3)
No idle timeout, no session version for forced logout on password change, no CSRF tokens on mutation endpoints. Depends on S5 for `session_version` column.

### 8. `src/hooks/useMediaQuery.js` may be duplicate
`DatePicker.jsx` and `TimePicker.jsx` both have their own `useIsSmallScreen` hooks. `useMediaQuery.js` exists too. Consolidate (A6 cleanup).

---

## Deploy flow

```
npm run build         Vite → dist/
npm run prerender     Headless Chrome → dist/_prerender/*.html
Upload dist/ + api/   Manual to cPanel web root
php api/migrate.php   (currently: ensure_schema auto-runs; target: explicit migrate step)
```

No CI/CD for automatic deploys. GitHub Actions runs `gitleaks` secret scan on push.

---

## Decisions needed before A2–A9

- **S5 go-ahead:** DB backup + explicit approval to run `ALTER TABLE` / add columns
- **Photo serving (S7):** Can `uploads/` be moved out of web root on cPanel, or is `api/photo.php` the only option?
- **Session shared storage:** Is single-instance cPanel deployment for the foreseeable future? (Affects whether Redis is ever needed)
- **Mail service:** Stay with PHP `mail()` or use an SMTP service (SendGrid, Mailgun)? Affects A3.
