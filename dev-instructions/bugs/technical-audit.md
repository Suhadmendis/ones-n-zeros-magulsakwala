# Technical Audit — magulsakwala.lk

**Date:** 2026-12-15  
**Scope:** Performance, Technical, Security, Accessibility, Code Quality  
**Fixed 2026-12-15:** `decoding="async"` conflict on hero image, `X-Frame-Options` + `Permissions-Policy` headers, `console.warn` DEV-gated, `og:image` dimensions in static HTML, blog post hero image `loading="lazy"`, `<main id="main-content">` + skip link, locale toggle `aria-label` + `title`, LCP preload hint in Home via Helmet, React `ErrorBoundary` wrapping app root, `api/db_inspect.php` + `api/export_content.php` confirmed CLI-only guard.

---

## Performance

### 🟡 No `<link rel="preload">` for LCP hero image
`index.html` has no preload hint for the hero banner. `fetchPriority="high"` is set on the `<img>` in `src/pages/Home.jsx:75` but the browser still has to discover it after parsing JS. Add a `<link rel="preload" as="image">` for the hero webp to the HTML `<head>` for a faster LCP.

### 🟡 Google Fonts blocks render
`index.html:52–55` loads Google Fonts via `<link rel="stylesheet">`. Even with `preconnect`, this is a synchronous render-blocking request. The URL includes `&display=swap` which is good, but the stylesheet itself still blocks. Consider self-hosting fonts or using `font-display: optional` to eliminate layout shift.

### 🟡 Noto Sans Sinhala loaded on every page
`index.html:53` loads Noto Sans Sinhala (weights 400–700) for all users, even those never switching to Sinhala. This font is large. It should only load when the `si` locale is active, or be lazy-loaded on locale switch.

### 🟢 Bundle size is acceptable
Total JS: ~392 KB raw (gzip ~106 KB). Code-splitting is working — per-route chunks are small (1–18 KB each). React vendor chunk is 225 KB raw (72 KB gzip) which is normal. No action needed.

### 🟢 Images are WebP, responsive, and sized
Hero banner: `magulsakwala-home-banner-960.webp` (67 KB) and `magulsakwala-home-banner-1672.webp` (163 KB). `srcSet` and `sizes` are set correctly in `src/pages/Home.jsx:67–69`. Good.

### 🟡 `decoding="async"` conflicts with `fetchPriority="high"` on hero image
`src/pages/Home.jsx:75` — `fetchPriority="high"` signals the browser should load this image urgently, but `decoding="async"` tells the decoder to run off the main thread and not block rendering. The combination is contradictory: `fetchPriority="high"` with `decoding="sync"` or omitting `decoding` entirely would be more consistent for an LCP candidate.

### 🟡 Blog card and post images have no `width`/`height` attributes — CLS risk
`src/pages/Blog/Blog.jsx:68` and `src/pages/Blog/BlogPost.jsx:128` — `<img>` elements for blog images have no `width`/`height` set. The browser cannot reserve layout space before images load, causing Cumulative Layout Shift. Blog post hero image also has no `loading="lazy"` (`BlogPost.jsx:128`) so it loads eagerly even on slow connections.

### 🟢 Prerender working
All 6 public routes have prerendered HTML in `dist/_prerender/`. `.htaccess` serves them to crawlers. Good.

### 🟡 Content not inlined at build time (this deploy)
`vite.config.js:21–51` — the `inject-initial-content` plugin requires `php -S localhost:8000` to be running during build. This build ran without it. Googlebot will not see dynamic content in the initial HTML payload. Fix: always start PHP server before production builds, or add it to the build script.

---

## Technical

### 🟡 SPA 404 returns HTTP 200
`.htaccess:30` falls through to `index.html` for all unknown routes — no `ErrorDocument` returning a real 404. React's `<NotFound>` page renders with a 200 status. Googlebot handles `noindex` correctly, but some link-checkers and monitoring tools will miss broken links.

### 🟡 No `<link rel="preload">` for the main JS entry
The built `dist/index.html` uses `<link rel="modulepreload">` for vendor chunks, but not for page-specific chunks. This is fine in most cases but could be improved for the home page route.

### 🟢 React Router + `.htaccess` SPA routing is correct
All routes fall back to `index.html`. `/api/*` passes through. Pre-rendered pages are served first to crawlers. No issues.

### 🟢 PDO used throughout — no SQL injection risk
All DB queries in `api/register.php`, `api/login.php`, etc. use prepared statements with named placeholders. No string interpolation into SQL found.

### 🟢 Session cookie security is correct
`api/auth_helpers.php:7–15` — `httponly: true`, `samesite: Lax`, `secure` tied to HTTPS. Good.

### 🟡 No CSRF protection on state-changing API endpoints
`api/login.php`, `api/register.php`, `api/signup.php` accept POST with no CSRF token check. Since sessions use `SameSite: Lax`, cross-site form POST is partially mitigated, but `Lax` does not protect against all cross-site POST scenarios (e.g., fetch from another origin). Consider adding a CSRF token or switching `SameSite` to `Strict`.

### 🟡 `api/db_inspect.php` and `api/export_content.php` exposed
These files exist in `api/` with no apparent auth check visible from filename alone. If they're accessible publicly, they expose schema and content data. Verify they require admin auth or are blocked by `.htaccess`.

### 🟢 Uploaded photos are protected
`api/uploads/.htaccess` contains `Require all denied` — uploaded photos are not publicly accessible via URL. Good.

### 🟢 File upload validation is correct
`api/register.php:82–92` — MIME type verified via `finfo` (not just extension), 5 MB size cap, empty file check. Good.

### 🟢 HTTPS redirect in `.htaccess` is correct
`.htaccess:8–10` — dual check (`%{HTTPS} off` + `X-Forwarded-Proto`) handles both direct TLS and reverse proxy. HSTS header set.

---

## Security Headers

### 🟡 Missing `Content-Security-Policy`
`.htaccess` sets `X-Content-Type-Options`, `Referrer-Policy`, and `HSTS`, but no `Content-Security-Policy`. Without a CSP, XSS attacks have no additional browser-level mitigation. A basic policy would be a significant improvement.

### 🟡 Missing `X-Frame-Options` / `frame-ancestors`
No clickjacking protection header set. Add `Header set X-Frame-Options "SAMEORIGIN"` or use CSP `frame-ancestors 'self'`.

### 🟡 Missing `Permissions-Policy`
No `Permissions-Policy` (formerly `Feature-Policy`) header. Low priority but good practice to restrict camera/mic/geolocation access.

---

## Accessibility

### 🟢 Mobile nav has correct ARIA
`src/components/Header.jsx:109–147` — `aria-expanded`, `aria-controls`, `aria-label` on the toggle button. Focus trap and Escape key handler implemented. `aria-hidden` on the backdrop. Good.

### 🟢 Register form has correct label associations
`src/pages/Register.jsx` — all inputs have `<label htmlFor>`, `aria-describedby` for hints and errors. `role="group"` on photo field. Good.

### 🟢 Hero image is decorative — correctly marked
`src/pages/Home.jsx:72–74` — `alt=""` with `aria-hidden="true"` on background hero image. Correct.

### 🟡 Mobile nav items use `tabIndex={isOpen ? 0 : -1}`
`src/components/Header.jsx:169` — manually managing tabindex. This works but could break if the nav contains non-interactive items in the future. Low risk but worth noting.

### 🟡 `<main>` has no `id` for skip-link target
`src/components/Layout.jsx:7` — `<main>` has no `id`. A skip-link (`<a href="#main-content">Skip to content</a>`) cannot be added without it. Keyboard users cannot skip navigation.

### 🟡 Locale toggle button text is non-Latin for English speakers
`src/components/Header.jsx:115` — when locale is `en`, button shows `සිං` (Sinhala script). Screen readers will announce this, which may be confusing. An `aria-label` like "Switch to Sinhala" would be clearer.

---

## Code Quality

### 🟡 No React Error Boundary
No `ErrorBoundary` component found anywhere in `src/`. If any lazy-loaded route or API hook throws an unhandled error, the entire app will white-screen with no recovery. Add at least one top-level `ErrorBoundary` wrapping `<App>` or the route `<Suspense>`.

### 🟡 `console.warn` fires in production when Google Sign-In is unconfigured
`src/main.jsx:13` — warns if `VITE_GOOGLE_CLIENT_ID` is not set. This will appear in every user's browser console if the env var is missing in production. Gate it on `import.meta.env.DEV`.

### 🟢 No hardcoded secrets in built JS
Phone number and social links are injected at build time from `src/constants/contact.js`. No passwords, API keys, or tokens found in `dist/assets/`.

### 🟢 Code splitting working correctly
All page components are lazy-loaded via dynamic imports. Only the shell (`index-AsOMQr2J.js` + vendor chunks) loads on first visit. Good.

### 🟡 `api/vitals.php` ECONNREFUSED error logged during prerender
During `npm run build:prod`, prerender hits `/api/vitals.php` and fails. The error is handled and doesn't break the build, but it means Web Vitals reporting may not be wired correctly in the prerender environment.
