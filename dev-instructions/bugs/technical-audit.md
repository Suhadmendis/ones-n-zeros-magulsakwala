# Technical Audit — magulsakwala.lk

**Date:** 2026-12-15  
**Scope:** Performance, Technical, Security, Accessibility, Code Quality

---

## Performance

### 🟡 Google Fonts blocks render
`index.html:52–55` loads Google Fonts via `<link rel="stylesheet">`. Even with `preconnect`, this is a synchronous render-blocking request. The URL includes `&display=swap` which is good, but the stylesheet itself still blocks. Consider self-hosting fonts or using `font-display: optional` to eliminate layout shift.

### 🟡 Noto Sans Sinhala loaded on every page
`index.html:53` loads Noto Sans Sinhala (weights 400–700) for all users, even those never switching to Sinhala. This font is large. It should only load when the `si` locale is active, or be lazy-loaded on locale switch.

### 🟡 Blog post hero image has no `width`/`height` — CLS risk
`src/pages/Blog/BlogPost.jsx:128` — the featured image has no `width`/`height` attributes. Browser cannot reserve layout space before it loads, causing Cumulative Layout Shift. (Blog card images are OK — `.blog-card__image` uses `aspect-ratio: 16/9` as a CSS container.)

### 🟡 Content not inlined at build time
`vite.config.js:21–51` — the `inject-initial-content` plugin requires `php -S localhost:8000` running during build. If the PHP server is not started first, Googlebot will not see dynamic content in the initial HTML payload. Fix: always start PHP server before production builds, or add it to the build script.

---

## Technical

### 🟡 SPA 404 returns HTTP 200
`.htaccess:30` falls through to `index.html` for all unknown routes. React's `<NotFound>` page renders with a 200 status. Googlebot handles `noindex` correctly, but link-checkers and monitoring tools will miss broken links.

### 🟡 No CSRF protection on state-changing API endpoints
`api/login.php`, `api/register.php`, `api/signup.php` accept POST with no CSRF token check. `SameSite: Lax` partially mitigates cross-site form POST but does not cover all scenarios (e.g. fetch from another origin). Consider adding a CSRF token or switching `SameSite` to `Strict`.

---

## Security Headers

### 🟡 Missing `Content-Security-Policy`
`.htaccess` sets `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, `Permissions-Policy`, and `HSTS`, but no `Content-Security-Policy`. Without a CSP, XSS attacks have no additional browser-level mitigation. Tricky to implement correctly given the inline Google Analytics script — requires `'unsafe-inline'` or a nonce.

---

## Accessibility

### 🟡 Mobile nav items use `tabIndex={isOpen ? 0 : -1}`
`src/components/Header.jsx` — manually managing tabindex. Works correctly now but fragile if non-interactive items are added to the nav in future. Low risk.

---

## Code Quality

### 🟡 `api/vitals.php` ECONNREFUSED during prerender
During `npm run build:prod`, prerender hits `/api/vitals.php` and fails with ECONNREFUSED. Error is handled and does not break the build, but Web Vitals reporting may not work correctly in the prerender environment.
