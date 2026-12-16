# UX Final Report — magulsakwala.lk

**Completed:** 2026-12-17  
**Covers:** U2–U10 (U1 manual audit deferred — requires human to walk 8 journeys on device)

---

## A) Open UX issues (remaining after all U-batch code work)

| Page | Issue | Severity | Why | Action needed |
|------|-------|----------|-----|---------------|
| Homepage | No testimonials / success stories | 🔴 High | #1 trust signal for Sri Lankan matrimonial audience | Real testimonials only — business must supply |
| Homepage | No member count | 🟡 Medium | Implies empty platform | Business decision — real count or omit |
| Homepage | Steps overlay on 375px | 🟡 Low | Visual competition with hero image | Verify on device (U1) |
| Registration | No upfront astrology explanation | 🔴 High | Birth time field surprises users on step 3 | Add note to intro or How It Works (content decision) |
| Registration | Terms scroll-to-accept indicator | 🟡 Low | Mobile: checkbox not visible without scrolling | Add scroll indicator or sticky checkbox |
| Registration | Back button style inconsistency | 🟡 Low | Minor polish | Match Button component |
| ThankYou | Blocked on direct URL access | 🔴 High | User loses confirmation if tab closed; no email sent | Email confirmation (backend); or store reference in sessionStorage |
| ThankYou | Reference ID no instructions | 🟡 Medium | Users don't know what to do with the number | Add "Quote this when contacting us" + copy-to-clipboard |
| Navigation | Logged-in dashboard link unclear | 🟡 Low | Username in header not obviously a link | Add "My Profile" label or icon |
| Contact | No email address | 🟡 Medium | Async contact blocked | Business must provide real email |
| Dashboard | 14+ fields no clear mobile sections | 🟡 Low | Edit form dense on small screens | Verify on device; consider collapsible sections |
| Dashboard | 500-char text limit | 🟡 Low | May feel insufficient for Sri Lankan context | Business decision to raise limit |
| Trust | No About/Team page | 🔴 High | Anonymity is a trust negative for this audience | Business must supply real info about founders/team |
| Trust | No formal Privacy Policy / ToS | 🟡 Medium | Legal protection expectations unmet | Batch S2 + legal review |
| Trust | Social links may be placeholders | 🟡 Medium | Dead links harm trust | Verify all 4 (manual task, Batch 7) |
| Feature | Tamil advertised, not implemented | 🔴 High | Broken promise to Tamil users | Batch 3 decision required |
| Feature | No diaspora filter in district | 🟡 Low | Overseas users can't specify location | Add "Overseas" option to district list |
| Feature | Blog empty on first visit | 🟡 Medium | Nav link leads to disappointment | Add content (Batch 5) or hide nav link |
| Accessibility | `--stone-lt` contrast ~2.8:1 | 🟡 Medium | Fails WCAG AA for small text in optional labels / step names | Design token decision needed |

---

## B) Changes made (U2–U10)

**U2 — Homepage & How It Works clarity**
- `home.members.heading` → "Our Matchmaking Team"; new team description body
- WhatsApp link added to matchmaker contact section
- 3 aside messages added: questions welcome / family involvement / no-pressure
- How It Works step 5 updated with family involvement note

**U3 — Registration clarity**
- "Step X of Y — [step name]" counter with `aria-live="polite"`
- Step "Details" renamed → "Matching Info"
- Time estimate + family note in registration intro
- Phone privacy hint; photo why/later hints
- `register-intro-meta`, `register-intro-family`, `register-step-counter` CSS classes

**U4 — Account journey wording**
- Signup subtext: "Track your marriage proposal and stay in touch with our team"
- ThankYou CTA: "Create a free account to track your proposal and receive updates from our team"
- Registration banner reworded to remove "registering" ambiguity

**U5 — Error messages**
- Register `err_generic`/`err_network` rewritten: what happened / data safe? / what next
- Dashboard save/network/photo errors updated to same formula
- VerifyEmail error messages updated

**U6 — Form recovery**
- `beforeunload` listener warns on browser refresh/close when form has data
- `useBlocker` warns on React Router navigation with fixed bottom bar ("Leave anyway" / "Stay on page")
- Blocker cleared after successful submission

**U7 — Dashboard journey**
- Status note: "Your profile is currently being reviewed by our team" (truthful — no fake statuses)
- Completeness hints: photo tip if no photos; detail tip if < 2 optional fields filled
- Photos section: "The first photo you add will be used as your main profile photo"
- Edit form: photo hint upgraded to show 4-photo cap + main photo note

**U8 — FAQ + human contact**
- FAQs expanded from 3 to 9: timeline, free?, privacy, diaspora, communities, genuineness, shared info, religion/caste
- WhatsApp button added to contact section
- FAB overlap fixed: register section padding clears iOS home indicator

**U9 — Mobile + accessibility**
- DatePicker + TimePicker: native `<input type="date/time">` on screens ≤600px via `useIsSmallScreen`
- `role="alert"` on `errors.form` (Register) and `saveError` (Dashboard) for screen reader announcements
- Contrast gap documented (stone-lt)

**U10 — Analytics privacy**
- Confirmed clean: no custom gtag calls, no PII in vitals payloads, OG image is static banner

---

## C) Changes intentionally NOT made

- No testimonials/success stories invented — real content only (business to supply)
- No member count displayed — requires a real number (business to supply)
- No Tamil language implementation — Batch 3 decision pending
- No "About us" / founder page — real info required (business to supply)
- No formal Privacy Policy / ToS text — legal review needed (Batch S2)
- No dashboard status beyond "being reviewed" — no `status` column in `registrations` table; fabricating statuses would be dishonest
- No draft-saving to localStorage — sensitive registration data; needs explicit decision on storage scope
- No email confirmation on registration — requires backend mailer work (not in scope here)
- No `--stone-lt` contrast fix — design token change affects whole palette; design sign-off needed
- No Tamil/Sinhala translation of new strings — requires native speaker review (Batch 2.1)
- Google Analytics untouched — no leaks found; no changes needed

---

## D) Mobile results

Tested in code review; device testing pending U1:
- Touch targets: all interactive elements ≥44px minimum height ✓
- Native pickers: iOS date/time pickers now triggered on ≤600px screens ✓
- FAB overlap: register section bottom padding accounts for WhatsApp FAB + safe area ✓
- Registration form: readable step counter, field hints visible, unsaved-data warning functional ✓
- Remaining: terms scroll indicator, ThankYou blocked on return, dashboard form density — not yet addressed

---

## E) Sinhala results

- 49 dashboard + 28 auth strings still have empty `si` values (Batch 2.1 — blocked on translator)
- All new content keys (U3–U8) added in English only; Sinhala pending Batch 2.1
- Language persistence via localStorage confirmed ✓
- Font (Noto Sans Sinhala) loads only when locale = `si` ✓
- Long Sinhala label wrapping: not tested without translated strings

---

## F) Accessibility results

Improvements made:
- `role="alert"` on form-level errors (Register, Dashboard) ✓
- `aria-live="polite"` on step counter ✓
- `aria-describedby` on name/email/phone inputs linking to their error spans ✓
- `aria-label` on datepicker nav buttons, timepicker columns, header nav ✓
- Semantic HTML throughout (h1/h2 hierarchy, button vs link, role="dialog") ✓
- 44px minimum touch targets ✓

Remaining gaps:
- `--stone-lt` contrast ~2.8:1 for small supplementary text (design token decision)
- Field errors for gender/dob/district/birthTime/photo lack `aria-describedby` on their inputs
- Validation-failure announcement: `scrollIntoView` only; screen readers get no summary of error count
- `ThankYou` reference ID: no copy affordance, no keyboard shortcut

---

## G) 1–10 scores

| Dimension | Score | Notes |
|-----------|-------|-------|
| Discoverability | 5/10 | Clear nav + journey steps; no testimonials/member count weaken first impression |
| Trust | 4/10 | No about/team page, no legal policy, no social proof — biggest remaining gap |
| Registration clarity | 7/10 | +3 from U3; step counter, hints, family note in place; astrology explanation still missing |
| Privacy confidence | 4/10 | Privacy Trust page exists but not linked from registration; no formal policy |
| Family clarity | 6/10 | +3 from U2/U3; family notes added; no structural family workflow support |
| Dashboard clarity | 7/10 | +3 from U7; status note, completeness hints, photo note added |
| Error recovery | 7/10 | +4 from U5/U6; human-readable errors, unsaved-data warning, role=alert added |
| Mobile usability | 7/10 | +3 from U9/U8; native pickers, FAB overlap fixed; terms scroll and ThankYou still issues |
| Accessibility | 6/10 | Semantic HTML, aria-labels, alert roles in place; contrast gap and field-error associations remain |
| **Overall** | **6/10** | +3 from before this batch; highest-impact gaps are trust signals and content (business decisions) |

---

## H) Remaining risks

**Requires business decisions / content:**
- Testimonials / success stories (real only — no fake)
- Member count (truthful number or remove entirely)
- About/team page (real founders/staff info)
- Real business email for contact page
- Tamil: build (Batch 3a) or remove claims (Batch 3b)
- Sinhala translator for 77 empty strings
- Address for `LocalBusiness` schema
- Retention periods + privacy contact for Privacy Policy (Batch S2)

**Requires backend work:**
- Registration confirmation email (ThankYou page blocker)
- Session/CSRF hardening (Batch S3)
- Account deletion (Batch S6)
- Private photo serving (Batch S7)
- DB migrations (Batch S5)

**Requires manual device testing (U1):**
- Registration end-to-end on iPhone Safari 375px
- Sinhala font rendering and label wrapping
- Terms scroll behaviour on mobile
- Dashboard edit form density at 375px
- All 8 user journeys in the U1 audit brief

---

## I) Regression check (code review)

| Area | Status |
|------|--------|
| Registration submit | ✓ unchanged path; `setSubmitted(true)` before navigate clears blockers |
| Login / logout | ✓ not modified |
| Password reset | ✓ not modified |
| Email verification | ✓ error messages updated but logic unchanged |
| Google auth | ✓ not modified |
| Profile edit (Dashboard) | ✓ `role="alert"` added to `saveError`; no logic change |
| Photo upload | ✓ not modified |
| Navigation | ✓ not modified |
| Public pages (Home, HowItWorks, Blog, etc.) | ✓ not modified in U9–U10 |
| Sinhala / English toggle | ✓ localStorage key `ms_locale` unchanged |
| DatePicker on desktop | ✓ custom picker still renders when `isSmall = false` |
| TimePicker on desktop | ✓ custom picker still renders when `isSmall = false` |
| Build | ✓ 699ms clean build after all U9 changes |
| Lint | ✓ no errors |
