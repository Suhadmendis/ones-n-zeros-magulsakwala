# Development: Security, Privacy & Personal-Data Remediation

**Type:** Development (large, multi-part)  
**Status:** Recorded — NOT started  
**Recorded:** 2026-12-15

Comprehensive security, privacy and personal-data-lifecycle remediation of the existing Magul Sakwala app (Sri Lankan marriage-introduction service).

## Ground rules (apply to every item)

- Work within the existing architecture and conventions; no unnecessary rewrite, no new frameworks/dependencies unless genuinely required.
- Do not break existing functionality or API contracts; do not change visual design, branding or SEO content.
- **Do NOT touch Google Analytics** (script, measurement ID, gtag config, events) and **do NOT touch Google Search Console** (verification, sitemap/robots behaviour, SEO metadata) — unless a change is strictly required for security. If an analytics event leaks sensitive data, remove only that data.
- Never commit/expose secrets (DB creds, API keys, OAuth secrets, FTP creds, env vars).
- Never put sensitive data in client logs, analytics events, console, URLs or error messages.
- Existing production data must never be destroyed; migrations must be safe (identify schema → migrate → backfill → verify → only then deprecate). No drop/recreate of tables.
- Business/legal decisions must not be invented: build the mechanism as configuration and flag the decision.
- Confirm actual code before each change; the earlier audit may be incomplete.

**Sensitive data:** name, email, phone, DOB, gender, district/location, birth time, photo, height, education, occupation, religion, caste, civil status, description, partner expectations, auth info, correspondence/internal review info.

## 1. Audit first
Inspect before editing: `api/db.php`, `auth_helpers.php`, `login.php`, `register.php`, `password-reset.php`, `google_auth.php`, `profile.php`, `profile-photos.php`, `terms.php`, `vitals.php`, `api/.htaccess`, `.github/workflows/deploy.yml`, `index.html`, `src/hooks/AuthContext.js`, `src/hooks/useAuth.js`, registration/profile UI, privacy/terms UI, any admin/staff code, `.env.example`, `.gitignore`.
Search the repo for: DB queries, auth/session, uploads, password handling, email verification, reset, OAuth, cookies, localStorage/sessionStorage, personal-data logging, analytics events, external requests, photo URLs, admin access, endpoints, schema creation/migrations, secrets.
End with a concise audit summary: issues found / fixed / intentionally unchanged / remaining risks / manual deploy steps.

## 2. Profile photo security (`api/profile-photos.php`)
- Don't trust filename/extension; extension from detected MIME. Allow only `image/jpeg`, `image/png`, `image/webp` (finfo, server-side).
- Random cryptographic internal filename; never the original name.
- Validate MIME, size, image validity, sane dimensions, upload error status; reject malformed/polyglot files where practical; conservative max size.
- Don't expose the upload dir publicly: prefer storage outside web root; otherwise no script execution + no direct browse/download.
- Add authenticated `GET /api/photo.php?id=…`: authenticate, authorize (photo belongs to a permitted profile), no physical paths, correct `Content-Type`, `X-Content-Type-Options: nosniff`, appropriate `Cache-Control`, no path traversal, never accept a client path. Preserve legitimate public/internal photo access via authorization-controlled mechanism.
- Delete physical files on profile delete; remove old files on replace/remove (no orphans).

## 3. Rate limiting / registration abuse
- Server-side limits on `register.php` (by IP, email/account, optional global): flooding, DB spam, storage exhaustion, repeated uploads, email abuse.
- Current limiter uses local temp files and can fail open → harden (atomic, concurrency-safe; filesystem OK as interim on single-server cPanel; use shared store if one exists).
- CAPTCHA/Turnstile only if it fits cleanly; no third-party service just for the sake of it.
- Also protect: login, password reset, Google auth, email verification, profile/photo mutations. Don't weaken existing login/reset protections.

## 4. Upload / storage quotas
Per-photo size limit, max photos per profile, per-user total storage limit, registration-level upload limit. Reject before writing to disk; failed uploads leave no temp files.

## 5. Account & profile deletion
User-initiated deletion with re-authentication. Cover: `users`, `registrations`, `registration_photos`, physical files, email-verification tokens, password-reset tokens, associated private data. Use transactions; no orphans; never delete unrelated accounts. If soft delete is used: `deleted_at`, deletion state, scheduled permanent deletion — personal data must not be kept indefinitely.

## 6. Data retention & automatic cleanup
- One documented config area with configurable periods (clearly marked as **business-policy values, not legal claims**) for: unverified accounts, unused verification tokens, expired reset tokens, abandoned registrations, withdrawn profiles, deleted accounts, old photos, operational/security records, web-vitals data.
- Cron-runnable cleanup: idempotent, logs only non-sensitive info, deletes DB rows + files, never deletes active users.
- Privacy page currently promises limited retention → implementation must actually do it.

## 7. Terms & privacy acceptance records
Add `terms_version`, `terms_accepted_at`, `privacy_version`, `privacy_accepted_at` (not a boolean). Use the actual active version. Don't overwrite historical acceptances when versions change. No unnecessary IP/device fingerprinting (if IP kept, document reason, minimise, protect).

## 8. Privacy notice accuracy
Update existing privacy content to match real behaviour, covering: data collected, purpose, mandatory vs optional, use, profile review, introductions/matches, sharing only after consent, auth providers (Google), hosting/service providers, analytics/tracking, cookies, retention, deletion, access/correction/deletion requests, consent withdrawal, security measures (high level), international/third-party processing, privacy-request contact, policy version / last-updated.
**Known inaccuracy:** page says no third-party analytics, but Google Analytics is installed → fix the *text*, do not touch GA.

## 9. Cache control for private data
`Cache-Control: no-store` + `Pragma: no-cache` on responses with personal/account data: `profile.php`, `me.php`, auth, password-reset, email-verification, photo endpoints, others. Not on public static assets.

## 10. CSRF protection
Server-generated CSRF token validated server-side on authenticated state-changing requests (profile update/delete, photo upload/delete, account changes, logout where appropriate, etc.). Not in URLs; don't rely on SameSite alone; keep existing session architecture. Cookies: Secure, HttpOnly, SameSite=Lax or stricter; regenerate session ID after auth (already done).
*(Supersedes the CSRF item in `bugs/technical-audit.md`.)*

## 11. Password-reset session invalidation
After successful reset: invalidate outstanding reset tokens and all existing sessions for the account (e.g. `users.session_version` stored in session, incremented on reset / security recovery / optional "log out all sessions"). Don't expose the version to clients.

## 12. Password security
Keep `password_hash()`/`password_verify()` (PASSWORD_DEFAULT). Server-side min length and max (~128), sensible normalisation, never truncate silently, never log/store plaintext, never return hashes.

## 13. Google OAuth (`api/google_auth.php`)
Keep Google login. Verify: ID-token signature, audience = expected client ID, issuer, email_verified, required claims, rate limiting, session regeneration, Google `sub` handled securely. Don't auto-merge a password account on matching email unless a secure verified linking flow exists/required.

## 14. Database security (`api/db.php`)
Keep prepared statements; no dynamic SQL from user input. Runtime DB user: SELECT/INSERT/UPDATE/DELETE only (no GRANT OPTION, CREATE USER, DROP, etc.). `ensure_schema()` currently creates/ALTERs on web requests → move to a proper migration/setup mechanism if practical; document how to run it; don't break existing deployments.

## 15. DB relationships / integrity
Add foreign keys + indexes with appropriate `ON DELETE`: `registrations.user_id`, `registration_photos.registration_id`, `email_verification_tokens.user_id`. Safe production migration steps.

## 16. Duplicate account data
`users.email` vs `registrations.email`: derive from the user where practical. Migrate existing data, resolve conflicts safely (no silent overwrite), verify, then deprecate/remove.

## 17. Authorization / IDOR
Every endpoint taking user/registration/photo/token/DB IDs must derive ownership from the session. Test e.g. `GET /api/photo.php?id=1`, `GET /api/profile.php?id=1`, `PUT /api/profile.php?id=1`.

## 18. Error handling / info disclosure
Production errors off. Never expose SQL errors, paths, stack traces, config, DB hosts, unnecessary internal IDs, tokens, session IDs. Server-side logs must never contain passwords, reset/verification tokens, session cookies, full profile records, photos. Generic client errors.

## 19. Session security
Secure/HttpOnly/SameSite cookies, regenerate ID after auth, expiry + idle timeout, invalidate on logout and password reset, fixation protection. Session holds only user ID, security version, minimal auth state.

## 20. Email verification / reset tokens
Cryptographically random, single-use, time-limited, invalidated after use, never logged, expired tokens cleaned automatically. Consider storing token **hashes** if compatible with email links. Preserve anti-enumeration in reset responses.

## 21. Admin / staff access
If an admin interface exists, harden it (individual accounts, strong passwords, MFA where possible, least privilege/RBAC, session timeout, revocation, no shared creds, no direct DB exposure). If none exists, don't build a big one — **document the requirement**.

## 22. Audit logging
Log sensitive admin actions (staff profile view/edit/approve/reject, photo access, profile/account deletion, security-setting changes). Minimal metadata only: actor ID, action, target type, target ID, timestamp, result. Protected from normal users; must not become another PII leak.

## 23. Data minimisation
Review every field (esp. birth time, religion, caste, exact location, descriptions, partner expectations). Don't auto-remove core matchmaking fields; mark optional ones, avoid early collection, duplication and purposeless storage. Flag business decisions.

## 24. Web vitals / telemetry (`api/vitals.php`)
Minimise user agent, page URL, IP, timestamps; no profile data; add retention/cleanup consistent with item 6. GA untouched.

## 25. Deployment security (`.github/workflows/deploy.yml`)
Secrets stay in GitHub Secrets; `config.php` stays excluded (strengthen). Ensure `.env`, `.git`, local/test credentials, private uploads, backups, SQL dumps, dev files can't be deployed. Don't alter SEO/public deploy behaviour. Consider an automated secret-detection check that fails the build.

## 26. Security headers
Preserve HSTS, X-Content-Type-Options, X-Frame-Options, Referrer-Policy, Permissions-Policy; improve where safe. Consider CSP carefully — must not break Google Analytics/Tag Manager, Google Fonts, Search Console, OAuth, or app functionality. *(Supersedes the CSP item in `bugs/technical-audit.md`.)*

## 27. Public/private data boundary
No private profile data in HTML source, public JSON, SEO/Open Graph/structured data, sitemap, robots-accessible content, localStorage, public URLs or analytics events. Never index private profiles.

## 28. Backups
Document a secure backup strategy: access-controlled, encrypted where supported, retention limits, not publicly accessible, not in web root, restoration tested; no SQL dumps reachable via the website.

## 29. Security testing (after implementation)
- **Auth:** wrong password, repeated logins, session fixation, logout, reset, token reuse, post-reset session invalidation, email enumeration.
- **Authz:** changed IDs; access/modify/delete another user's profile/photo.
- **Uploads:** PHP-disguised-as-image, SVG (if unsupported), invalid image, oversize, huge dimensions, traversal filename, duplicate, too many, quota exceeded.
- **DB:** SQL injection strings, malformed IDs, unexpected types, missing fields.
- **CSRF:** cross-site state-changing requests.
- **Sessions:** cookie flags, expiry, old session after reset, session after logout.
- **Privacy:** PII in responses, logs, URLs, analytics events, SEO output.
- **Rate limiting:** registration, login, reset, photo-upload flooding.
- **Deletion:** account/profile/photo deletion, orphan cleanup, expired-token cleanup.

## 30. Do-not-change list (repeat)
No removal/modification of Google Analytics script, ID, gtag config, or events (except stripping sensitive data). No change to Search Console verification, sitemap/robots behaviour, or SEO metadata.

## 31–32. Code quality & migration safety
Existing style; small understandable changes; prepared statements, strict validation, allowlists, CSPRNG, secure cookies, transactions, explicit authz checks and error handling. Avoid security-through-obscurity, client-only validation, trusting browser IDs/MIME/filenames, plaintext secrets, verbose prod errors, PII logging. Document any manual migration commands.

## 33. Final deliverable (when implemented)
Report covering: 1) security issues found, 2) fixed, 3) privacy issues found, 4) fixed, 5) files changed, 6) migrations, 7) new config/env vars, 8) new cron/cleanup tasks, 9) deployment changes, 10) tests performed, 11) tests not possible, 12) remaining risks, 13) manual pre-production actions, 14) assumptions.

**Production Security Checklist** to deliver:
- [ ] HTTPS  - [ ] secure cookies  - [ ] CSRF  - [ ] rate limiting  - [ ] password security
- [ ] OAuth security  - [ ] authorization/IDOR protection  - [ ] upload security  - [ ] private photo storage
- [ ] account deletion  - [ ] data retention  - [ ] terms-version tracking  - [ ] privacy-version tracking
- [ ] audit logging  - [ ] staff access control  - [ ] database least privilege  - [ ] encrypted backups
- [ ] expired-token cleanup  - [ ] security headers  - [ ] no sensitive logging  - [ ] no sensitive analytics data
- [ ] deployment secret protection  - [ ] security testing  - [ ] incident-response procedure

**Most important:** implement in code, don't just advise; where a business/legal decision is needed, build it configurable and flag it for the owner.

## Decisions to flag to the owner when work starts
Retention periods per category; whether IP is logged for security; which fields are mandatory vs optional; staff/admin model and MFA; CAPTCHA yes/no; whether registration email should be dropped in favour of `users.email`.
