# Bugs & Missing Pieces — User Perspective Audit

Audited: 2026-11-26 | Re-checked: 2026-12-01  
Branch: dev  
Method: Two agents walked through every page, form, and API flow as a first-time human user.

---

## Summary Counts

All known bugs resolved.

| Severity | Count |
|---|---|
| **Total** | **0** |

---

## ✅ Fixed

| Item | Fixed in |
|---|---|
| Login Flow — Google-only users get "invalid credentials" | `api/login.php` — returns `use_google_login` error |
| Social Footer Icons Are Dead | `Footer.jsx` — converted to `<a>` links |
| No Redirect or Confirmation After SignUp | `SignUp.jsx` → redirects to `/sign-in` with banner |
| ThankYou Page Loses Registration Data | `Register.jsx` + `ThankYou.jsx` — passes and shows `#id` |
| No Content Load Error State | `ContentProvider.jsx` — error screen + Retry button |
| No Route-Level Loading Indicator | `App.jsx` — spinner added to RouteFallback |
| Birth Time Field Has No Explanation | `Register.jsx` — hint text added |
| Email Field in Registration Marked Optional Silently | `Register.jsx` — "(optional)" label + hint |
| Phone Number Format Not Explained | `Register.jsx` — format example hint added |
| No "Forgot Password" / Password Reset Flow | `api/password-reset.php` (new) + `ForgotPassword.jsx` (new) |
| No Account Dashboard / Profile Page | `Dashboard.jsx` + `Dashboard.css` (new), header user name links to `/dashboard` |
| No 404 Page | `NotFound.jsx` (new), `path="*"` now renders it |
| Register vs SignUp Journey Is Unclear | `Register.jsx` account banner + `ThankYou.jsx` sign-up CTA |
| Register Form Has No Step Progress Indicator | `Register.jsx` — 4-step form (Personal → Background → Details → Review) with animated stepper; `Register.css` — progress track + bubble styles |
| Google OAuth Silent Failure — Missing Client ID | `main.jsx` — console.warn guard added |
| No Loading Indicator During Form Submission | All forms — submit button text fallbacks added |
| Google OAuth Error Message Too Technical (SignIn) | `SignIn.jsx` — `GOOGLE_ERROR_FALLBACKS` map + humanized message |
| Forgot Password Link Missing on SignIn | `SignIn.jsx` — link added above submit |
| Password Strength Hint Is Static | `SignUp.jsx` — real-time weak/medium/strong bar |
| Date Picker "Today" Button Silent Failure | `DatePicker.jsx` — disabled + dimmed when out of range |
| No "Back to Edit" / Account CTA From ThankYou | `ThankYou.jsx` — sign-up CTA block added |
| Birth Time Accepts Invalid Times | `api/register.php` — hours ≤23, mins ≤59 guard |
| Logout May Fail Silently | `api/logout.php` + `AuthProvider.jsx` — failure logged |
| Password Strength Backend Not Enforced | `api/signup.php` — letter+digit complexity required |
| Name Min-Length Not Enforced on Backend | `api/signup.php` — min 2 chars enforced |
| Password Strength Mismatch Between Frontend and Backend | `validation.js:65-67` + `api/signup.php:29-30` — both enforce letter+digit; end-to-end match confirmed |
| No "Remove Photo" Confirmation | `FileInput.jsx` — `window.confirm` before clear |
| Google Account Merge — No Notification | `api/google_auth.php` returns `merged: true`, `SignIn.jsx` shows banner |
| password_resets Table Missing | `api/password-reset.php` — `ensure_password_resets_table()` creates it on first call |
| Google Account Merge — No Notification on SignUp | `SignUp.jsx` — reads `merged: true` from Google auth response, shows merge notice banner |
| Google OAuth Error Message Too Technical (SignUp) | `SignUp.jsx` — `FORM_ERROR_MESSAGES` map converts `google_verify_failed` to human-readable string |
| Name Max-Length Not Enforced on Backend | `api/signup.php` — `strlen($name) > 80` returns `name_too_long` |
