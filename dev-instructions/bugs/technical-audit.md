# Technical Audit — magulsakwala.lk

**Date:** 2026-12-15  
**Scope:** Performance, Technical, Security, Accessibility, Code Quality

---

## Performance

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

