# Development: Comprehensive Functional QA & Bug Audit

**Type:** Development (QA / audit task) — individual bugs found should be filed in `dev-instructions/bugs/`  
**Status:** Recorded — NOT started  
**Recorded:** 2026-12-15

Verify that Magul Sakwala **actually works for real users**: normal flows, invalid input, edge cases, failures, different screen sizes and states. This is not primarily a security or architecture audit (see `security-privacy-remediation.md` and `architecture-scalability-remediation.md`). Find real bugs, fix genuine ones safely, retest, and report.

## Rules
- Inspect and test before assuming; don't rewrite or redesign; preserve branding, layout, behaviour.
- **No changes to Google Analytics or Google Search Console.** Don't delete user data or expose secrets.
- Don't invent product requirements — document ambiguities instead.
- Fix root causes (not mask them); retest the fix and adjacent features.
- Test success **and** failure paths across frontend, backend, DB and their integration.
- A feature is healthy only when normal case + invalid input + failure case + edge case + refresh/navigation + frontend/backend integration are all considered.

## 1. Map the application first
From the real code (not filenames): React routes, pages, components, forms, navigation, auth flows (registration, login, logout, email verification, password reset, Google auth), profile create/edit, photos, content pages, contact, terms/privacy, authenticated areas, error pages, loading states, API endpoints, backend workflows, DB interactions. Produce a functional map (Visitor → Landing → Registration → Verification → Login → Profile → Edit → Photos → Logout) plus every other major flow.

## 2. Registration
- **Valid:** form loads, fields work, required enforced, submit works, loading state, success + correct next step, DB records created correctly.
- **Invalid:** missing/empty/whitespace-only fields, invalid/malformed email, invalid dates, invalid numbers, out-of-range values, excessively long input, duplicate email/account, invalid terms acceptance, repeated submission — appropriate feedback, no inconsistent state.
- **Edge:** refresh mid-registration, back button, double-click submit, slow API, API failure, network failure.

## 3. Email verification
Link flow works; valid / invalid / expired / already-used token; refresh; user can continue after verifying; verification status shown correctly in UI; repeated attempts. Frontend and backend.

## 4. Login
- **Success:** correct credentials, account state, redirect, auth state, session persistence, refresh, authenticated API calls.
- **Failure:** wrong password, nonexistent account, malformed/empty input, repeated attempts, server failure — UI stays usable with a generic error.

## 5. Logout
Works; session truly invalidated; protected pages inaccessible; stays logged out after refresh; back button doesn't restore authenticated functionality; frontend auth state resets; API calls after logout behave correctly.

## 6. Password reset
Request → receive flow → open page → new password → submit → login with new password; old password stops working. Also: invalid / expired / used / malformed token, weak / overlong / empty password, mismatch (if applicable), refresh, repeated submit, server failure.

## 7. Google authentication
Valid login; existing vs new account behaviour; cancellation; failure responses; loading state; session state; logout afterwards; refresh keeps correct state. Don't change provider config unless a real bug requires it.

## 8. Profile lifecycle
- **Create:** fields load/accept data, required fields, save, persistence, refresh retains.
- **Edit:** each editable field, clearing optional fields, invalid values, max lengths, unusual characters, repeated saves, double submission, failed API request, refresh after save. UI and DB stay consistent.

## 9. Profile data display
Correct, current, well-formatted, not stale after edits, not duplicated/missing, correct after refresh. Check dates, numbers, text, selections; date formatting/timezones, null/empty values, optional fields, long text, special characters, Unicode.

## 10. Photos
- **Upload:** valid photo, invalid file, unsupported type, oversized, multiple, repeated, slow, failed, interrupted.
- **Display:** appears correctly, survives refresh, broken-image handling, loading state, right photo on right profile.
- **Delete:** works, UI updates correctly, confirmed after refresh, deleted photo doesn't reappear. No UI redesign.

## 11. Every form
Find all forms; for each: initial state, required fields, validation, success, failure, loading state, duplicate submission, API error, network error, reset/cancel, success and error feedback. Don't assume forms work from reading code.

## 12. Navigation
Header, footer, buttons, internal links, auth redirects, protected vs public routes, back/forward, direct URL, refresh, invalid URLs, missing pages. Look for 404s, redirect loops, blank pages, wrong redirects, stale auth state, broken routes.

## 13. Loading states
Check what the user sees during: page data load, pending API, login, registration, profile save, photo upload/delete, password reset submit, Google auth. Look for repeatedly clickable buttons, duplicate requests, frozen UI, indefinite spinners, layout jumps, missing indicators.

## 14. Error states
Simulate API 400 / 401 / 403 / 404 / 409 / 429 / 500, network failure, timeout, malformed response. Frontend must not crash, not show raw server errors, give useful feedback, stay usable, allow retry, return to a valid state.

## 15. Double submission & race conditions
Double-click submit/upload, repeated profile save, repeated delete, navigating away or refreshing during a request. Check duplicate records/emails/uploads, inconsistent UI, races, wrong success messages.

## 16. Responsive functional QA
Desktop, tablet, mobile. Real defects only: inaccessible buttons, overflowing forms, cut-off text, oversized modals, unusable navigation, photos breaking layout, bug-caused horizontal scroll, overlapping controls, keyboard problems. Preserve design.

## 17. Accessibility (practical)
Keyboard navigation, focus states, form labels, buttons, links, modal focus, error messages, input associations, semantic structure, meaningful alt text. Fix clear bugs; no redesign.

## 18. Console & network audit
Browser console: JS/React errors, meaningful warnings, failed resource loads, rendering issues. Network: 404s, 500s, failed/duplicate/unnecessary/never-completing requests, wrong methods/payloads, wrong response handling.

## 19. PHP runtime QA
Warnings, notices, undefined variables/indexes, type errors, uncaught exceptions, malformed JSON, wrong HTTP status codes, missing headers, inconsistent response formats. No avoidable runtime warnings in production.

## 20. DB / state consistency
Register → correct user + profile/registration records; edit profile → DB updated → UI reflects; delete photo → DB updated → physical file handled → UI reflects. Look for orphaned, stale, duplicate or partial records.

## 21. Refresh & session state
Refresh at: logged out, logged in, profile page, registration, verification, password reset, after saving profile, after uploading photo, after deleting photo — state must rebuild correctly.

## 22. Edge-case data
Long/short names, Unicode, Sinhala and Tamil text, punctuation, apostrophes, accented characters, very long descriptions, empty optional fields, nulls, boundary dates, unusual valid combinations.

## 23. Public / content pages
Pages load, links work, images load, content renders, missing content handled, navigation works, SEO functionality not accidentally broken (GA/GSC untouched).

## 24. Production build QA
Run the real production build (`npm run build:prod`) and test it, not only dev mode: build errors, meaningful warnings, missing assets, broken imports, env config, runtime failures.

## 25. Regression pass after fixes
Registration, Login, Logout, Verification, Password reset, Google auth, Profile, Photos, Forms, Navigation, Public pages, Responsive UI, API integration.

## 26. Functional vs security
Do both; "secure" or "happy path works" does not mean complete.

## 27. Automated tests
Review existing setup (**none exists today** — no test runner configured). Use existing tools where possible; add meaningful tests for auth, registration, password reset, profile updates, photo operations, key API behaviour, critical frontend flows. No low-value tests for coverage numbers.

## 28. Bug-fix procedure
Reproduce → find root cause → fix root cause → no unrelated refactoring → test fix → test adjacent functionality → document.

## 29. Final bug report (when done)
Per bug: ID, severity (CRITICAL/HIGH/MEDIUM/LOW), affected area, reproduction steps, root cause, fix, files changed, verification. Plus: functional areas tested, tests passed, tests failed, known limitations (confirmed bugs vs environmental limits vs missing external services vs needs manual production verification vs ambiguous product decisions).

## 30. Final health assessment
**FUNCTIONAL HEALTH:** GOOD / GOOD WITH MINOR ISSUES / NEEDS FIXES / NOT READY — then critical, high, medium/low remaining issues and recommended next steps.

## Practical notes for when this starts
- CLAUDE.md says local DB access goes through the SSH tunnel to the **live** production database — QA that writes data (register, delete, upload) must not run against production; use a separate/test database or confirm with the owner first.
- Google auth, email delivery and real browsers may be unavailable in some environments — list these under "could not be tested".
