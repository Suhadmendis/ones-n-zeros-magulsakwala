# Technical Audit — magulsakwala.lk

**Date:** 2026-12-15  
**Scope:** Technical, Security, Accessibility

---

## Technical

### 🟡 No CSRF protection on state-changing API endpoints
`api/login.php`, `api/register.php`, `api/signup.php` accept POST with no CSRF token check. `SameSite: Lax` partially mitigates cross-site form POST but does not cover all scenarios (e.g. fetch from another origin). Consider adding a CSRF token or switching `SameSite` to `Strict`.

---

## Accessibility

### 🟡 Mobile nav items use `tabIndex={isOpen ? 0 : -1}`
`src/components/Header.jsx` — manually managing tabindex. Works correctly now but fragile if non-interactive items are added to the nav in future. Low risk.

---
