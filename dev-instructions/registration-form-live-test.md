# Registration Form — Live End-to-End Test Findings

Tested: 2026-12-05  
Branch: dev  
Method: Browser-automated submissions — 4 test users across different data combinations.

| Run | Name | DOB | District | Birth Time | Outcome |
|---|---|---|---|---|---|
| 1 | Kamal Perera | 1990-05-15 | Colombo | 06:30 | ✅ DB id 4 |
| 2 | Priya Fernando | 1995-08-20 | Galle | 14:15 | ✅ DB id 5 |
| 3 | Suresh Silva | 2012-01-01 (minor) | Kandy | 08:00 | ❌ Blocked by 18+ validation |
| 4 | Nimal Jayawardena | 1990-05-15 | Colombo | 06:30 | ✅ DB id 6 (T&C accepted) |

---

## 🟡 Medium — Friction, Missing Polish

**[Footer Has Unfilled Placeholder Content in English]**  
Footer shows raw placeholder text: "[Address — to be provided by the client]" and "[Phone number — to be provided by the client]". Visible to all EN-locale visitors.  
> Fix: populate actual address and phone in `content` table, or hide those footer columns until content is provided. **Needs client to supply real data.**

---

## 🔵 Low — Minor Gaps

**[No Confirmation Email Sent When Optional Email Is Provided]**  
If a user supplies an optional email, they receive no confirmation copy of their submission.  
> Fix: send a simple confirmation email from `api/register.php` when `email` is non-empty.

---

## ✅ Confirmed Working (Tested)

| Item | Result |
|---|---|
| 18+ age validation | ✅ Both frontend (`validation.js:109`) and backend (`register.php:49`) block minors |
| Birth time format validation | ✅ Backend regex `/^([01]\d|2[0-3]):[0-5]\d$/` enforced (`register.php:62`) |
| Birth time optional | ✅ Now optional — blank submits null to DB; format still validated if a value is provided |
| District server-side validation | ✅ Validated against fixed `$districts` array |
| Optional email (blank allowed) | ✅ Priya Fernando submitted with no email, row saved correctly |
| Photo required | ✅ File input is required; submission blocked without it |
| T&C checkbox required | ✅ Frontend and backend both reject submission if `termsAccepted !== true` |
| T&C checkbox error display | ✅ Checkbox highlighted in pink + error message shown when unticked |
| Bilingual terms display | ✅ EN + Sinhala (utf8mb4) rendered correctly from DB |
| Gender options | ✅ "Male / Female" only — CMS values confirmed correct |

---

## ✅ Implemented This Session

**[Terms & Conditions — Completed 2026-12-05]**  
`terms` DB table created with 5 bilingual entries (EN + Sinhala, utf8mb4). `api/terms.php` serves them as JSON. Register form fetches and renders them in a styled block before the submit button, with a required checkbox. Validation on both frontend (`validation.js`) and backend (`register.php`). Confirmed working end-to-end: unchecked → error shown; checked → submission succeeds (run 4, DB id 6).

**[Registration Form UX Fixes — Completed 2026-12-05]**  
- DatePicker base year changed to `today - 28` (1998) so DOB 1980–2000 is on first or second screen  
- DatePicker panel changed to `position: fixed` — no longer dismissed by page scroll  
- DatePicker arrow key navigation added (Left/Right month, Up/Down year, Escape closes)  
- Birth time made optional across frontend (`validation.js`), backend (`register.php`), and UI hint ("Leave blank if unknown")  
- District dropdown re-select close fixed — `setOpen(false)` unconditional in `Select.jsx`  
- File type enforced client-side: `accept="image/jpeg,image/png,image/webp"` + MIME check before upload  
- File size checked client-side: 5 MB limit with inline error  
- Photo preview enlarged to 120×120px  
- Scroll to first error on form submit (`Register.jsx` + `requestAnimationFrame`)  
- Required field asterisks + legend added to all required fields  
- Register heading CMS English value updated: "Register" → "Submit a Marriage Proposal"  
- Reference number stray space confirmed not present in JSX (was a false positive in test report)

---

## Summary Counts

| Severity | Count |
|---|---|
| 🟡 Medium | 1 |
| 🔵 Low | 1 |
| **Total** | **2** |
