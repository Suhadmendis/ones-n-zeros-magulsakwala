# UX Issues — User Perspective Audit

Audited: 2026-11-26 | Re-checked: 2026-12-01  
Branch: dev  
Method: Four agents walked through public pages, registration form, auth flow, and UI components as first-time users.

---

## Summary Counts

All known UX issues resolved.

| Severity | Count |
|---|---|
| **Total** | **0** |

---

## ✅ Fixed

| Item | Fixed in |
|---|---|
| Birth Time Field Has No Explanation | `Register.jsx` — hint text added |
| Phone Number Format Not Explained | `Register.jsx` — format example hint added |
| Email Field Marked Optional Silently | `Register.jsx` — "(optional)" label + hint |
| No Loading Indicator During Form Submission | All forms — submit button text fallbacks |
| No "Back to Edit" / Account CTA From ThankYou | `ThankYou.jsx` — sign-up CTA block added |
| Date Picker "Today" Button Silent Failure | `DatePicker.jsx` — disabled + dimmed when out of range |
| No "Remove Photo" Confirmation | `FileInput.jsx` — confirm dialog before clear |
| Social Footer Icons Are Dead | `Footer.jsx` — converted to `<a>` links |
| No Route-Level Loading Indicator | `App.jsx` — spinner added to RouteFallback |
| No Redirect or Confirmation After SignUp | `SignUp.jsx` — redirects to `/sign-in` with banner |
| Forgot Password Link Missing on SignIn | `SignIn.jsx` — link added |
| Google OAuth Error Message Too Technical (SignIn) | `SignIn.jsx` — humanized error map |
| Password Strength Hint Is Static | `SignUp.jsx` — real-time strength bar |
| No Account Dashboard / Profile Page | `Dashboard.jsx` created |
| No 404 Page | `NotFound.jsx` created |
| District Dropdown No Server-Side Validation | `api/register.php:55` — validates against fixed `$districts` array |
| No prefers-reduced-motion Support | `Header.css` + `Footer.css` — `@media (prefers-reduced-motion: reduce)` added |
| Hamburger Menu Focus Not Trapped | `Header.jsx:52-72` — focus trap + Escape/Tab cycling implemented |
| No Email Verification After Sign-Up | `api/signup.php` — sends verification email via `mail()` with 24h token; `VerifyEmail.jsx` handles verification; `AuthProvider.jsx` shows "check your email" screen |
| Post Sign-Up Redirect Is Confusing | `SignUp.jsx` — now shows verification screen instead of redirecting to sign-in |
| FileInput Has No Client-Side File Size Check | `FileInput.jsx` — `file.size > 5MB` check with inline error before upload |
| No Drag-and-Drop on FileInput | `FileInput.jsx` — `onDragOver`/`onDrop` handlers; `is-dragging` visual class |
| Select Component Has No Keyboard Search / Type-Ahead | `Select.jsx` — 500ms debounced buffer; first match focused on keydown |
| DatePicker Has No Keyboard Navigation | `DatePicker.jsx` — Left/Right month, Up/Down year, Enter select, Escape close |
| TimePicker Has No Keyboard Navigation | `TimePicker.jsx` — Up/Down scroll focused column, Escape close |
| No Focus Rings on Custom Inputs | `DatePicker.css`, `TimePicker.css`, `Select.css`, `FileInput.css` — `:focus-visible` outline added |
| Required vs Optional Fields Inconsistent | `Register.jsx` — `* Required field` legend + asterisk markers on all required labels |
| No Trust Signals on Auth Forms | `SignIn.jsx` + `SignUp.jsx` — Privacy & Trust link added below submit button |
| Forgot Password — No Timing Expectation Set | `ForgotPassword.jsx` — success message now includes "Check your inbox — the link expires in 1 hour." |
| Password Error Does Not Repeat Requirements | CMS DB row `auth/form_errors/password_weak` updated: "Password must be at least 8 characters with a letter and a number." |
| Session Expiry Is Silent | `AuthProvider.jsx` — 401 responses set `sessionExpired` state + redirect to `/sign-in?session=expired`; `SignIn.jsx` reads query param and shows banner |
| Social Icons in Footer Below 44px Touch Target | `Footer.css` — `padding: 2px` on `.site-footer-social-icon` (effective 44×44px) |
| Locale Toggle Below 44px Touch Target | `Header.css` — `.locale-toggle` changed to `min-width: 44px; min-height: 44px` |
| Member Photo Cards Lack Context | `Home.jsx` — member photo objects now include descriptive `alt` text |
| Google OAuth Error on SignUp Still Shows Raw Key | `SignUp.jsx` — `FORM_ERROR_MESSAGES` map converts `google_verify_failed` to human-readable string |
| No "Back to Edit" From ThankYou Page | `ThankYou.jsx` — "Need to correct something? Contact us" link added with prefilled subject |
| No Scroll-to-Error on Form Submit | `Register.jsx` — `requestAnimationFrame` scrolls first `.field-error` into view after validation |
| Empty Dashboard for New Users | `Dashboard.jsx` rebuilt — no-registration shows CTA; existing profile shows full view + edit with multi-photo |
| All Content Depends on API — No Fallback Text | `src/content-fallback.json` — full content snapshot bundled into JS; `ContentProvider.jsx` seeds from it on first load, API fetch updates in background |
| SPA Render Blocks Content on Slow Connections | Resolved by content fallback — text renders immediately on first JS execution, no blank state |
| Register Form Has No Step Progress Indicator | `Register.jsx` — 4-step form with animated stepper (Personal → Background → Details → Review); per-step validation before advancing |
| Footer Phone Number Not Clickable | `Footer.jsx` — hotline wrapped in `<a href="tel:...">` |
| Gold Text on Dark Footer Background Fails Contrast | Resolved by token refresh — footer links use `rgba(248,247,244,0.72)` on `#1C2B4A` navy ≈ 6.7:1 contrast ratio, passes WCAG AA |
