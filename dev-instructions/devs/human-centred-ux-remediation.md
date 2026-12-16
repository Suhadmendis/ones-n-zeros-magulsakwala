# Development: Human-Centred UX Audit & Remediation

**Type:** Development (large; audit first, then implement)  
**Status:** Recorded — NOT started  
**Recorded:** 2026-12-15

Goal: make the existing app feel like **"a private, thoughtful matchmaking service where a real person helps guide me"** — not "a website with a registration form and a profile". Preserve the visual identity; improve clarity, hierarchy, content, flow, feedback and trust. Not a redesign.

## Hard constraints
- Work within the existing architecture; no rewrite, no new frameworks/libraries.
- Keep typography, palette, spacing, branding, logo, imagery and the calm/premium/minimal look. **No** dating-app patterns, swiping, gamification, loud/flashy/"wedding-themed" styling, glassmorphism, neon, heavy shadows/gradients, extra badges/icons.
- **Do not touch Google Analytics or Google Search Console** (IDs, events, verification, consent implementation). Only check that no sensitive profile data leaks into analytics events; if it does, document and fix the leak only.
- No sensitive data in analytics, SEO metadata, URLs, browser storage, Open Graph, structured data, sitemap, public pages.
- Don't weaken security (sessions, rate limiting, CSRF, passwords, authz, anti-enumeration). Don't delete user data.
- **Do not fake product behaviour:** no invented statuses, matches, staff identities, testimonials, user counts, response times, pricing, guarantees, privacy promises, family workflows, notifications, messaging or approval systems. If ideal UX needs missing backend → identify it, implement only if it fits safely, else improve UX around what exists and document the limit. Use truthful generic wording ("Our matchmaking team") instead of invented people.
- Don't blindly implement this prompt: **verify each issue in the real app first**, then smallest change, then test (desktop + mobile, EN + SI, accessibility, regressions).

## The user should always know
Where they are · why information is asked · who sees it · what happens after submit · what to do next · whether the profile is private · whether family can take part · how to reach a real person.

## 1. Audit first (before editing)
Review: homepage, navigation, header/footer, How It Works, registration, account creation, sign in, password reset, email verification, Google auth, dashboard/profile editing, photo upload, FAQ, privacy, terms, contact/WhatsApp, blog, error/loading/empty/success states, mobile/tablet/desktop, Sinhala vs English, auth transitions, logout, session restoration, refresh, back/forward, form validation, abandonment, API failures. Also: console errors, network failures, broken links, confusing labels, inconsistent terminology, awkward wording, unclear CTAs, cognitive load, missing explanations, inconsistent translations, inaccessible controls, mobile interaction problems, unexpected state changes.

## 2. Homepage
For a stranger in seconds: what it is, who for, how it works, that it's private, that real people are involved, what happens after registering, how to begin, how to contact someone before registering. Improve information hierarchy (not more marketing copy). Show a simple journey: **Register privately → Profile reviewed → Matchmaker considers suitable introductions → You approve → Introduction / family involvement.**

## 3. Make the human matchmaker visible
Communicate: profile is personally reviewed · preferences considered before any suggestion · we contact you when there's a suitable next step · you stay in control. Use "Our matchmaking team" — never invented names/claims.

## 4. Clarify the full lifecycle
Register privately → profile reviewed → team considers possibilities → contacted when relevant → you decide → introduction with appropriate family involvement. **Only show stages the real business process/backend supports.**

## 5. Registration as a sensitive experience
For each field: does the user know why it's asked? Add concise contextual explanations, e.g. **Birth time** ("If you know it, please provide it. It may be useful when considering traditional compatibility" — only if accurate). **Photograph:** why requested, who can see it, whether public, whether required, what kind is appropriate. Never imply privacy guarantees the implementation doesn't provide.

## 6. Reduce registration cognitive load
Review field grouping, labels, helper text, required/optional markers, progress ("Step X of Y" + what each step is), validation, error messages, keyboard navigation, mobile usability, back/next, review step, confirmation. Clearer step names (e.g. About You / Background / Preferences / Review) using the app's existing terminology — no change for style alone.

## 7. Account vs registration confusion
Inspect registration ↔ account creation ↔ sign-in ↔ email verification ↔ profile. If users can't tell whether to create an account or register first, present **one coherent journey** (the user shouldn't need to understand the DB/account architecture).

## 8. Privacy at the point of collection
Contextual, concise reassurance beside sensitive fields (phone, DOB, birth time, photo, religion, caste/community, location, marital status, description, partner preferences) — e.g. "Your information is kept private and used to help our matchmaking team understand your preferences." Only state what's true; never "nobody will ever see this" unless guaranteed.

## 9. Family UX
Make clear someone can register for themselves, a parent/family member may be involved where supported, and the user's consent/control matter. No separate family accounts unless backend supports them; improve messaging/guidance (e.g. "Registering for yourself or on behalf of a family member?" only if the process can support it without false functionality).

## 10. Dashboard
Should answer "what's happening with my matchmaking journey?" not just show profile fields. Add a status area **only with states that map to real backend/business logic** (candidates: Registration received · Profile submitted · Under review · Awaiting suitable introduction · Introduction available · Action required). No fake statuses.

## 11. Profile completeness
Calm language ("Your profile is nearly complete. Adding a little more may help us understand what you're looking for.") — no percentages/🔥/gamification; only implement scoring if it can be computed accurately.

## 12. Match / introduction UX (if supported)
Deliberate, consent-based: "We found something we think may be suitable." Explain why shown, what's visible vs private, what happens if interested / not interested, family involvement, expected action. No swiping, no dating-app language.

## 13. Error messages
Answer: what happened · is my information safe · what do I do next — e.g. "We couldn't submit your registration just now. Your information has not been submitted. Please try again, or contact us if you'd prefer assistance." Only technically true claims. Never expose SQL/PHP errors, stack traces, paths, DB details, API internals, tokens, session info.

## 14. Form recovery
Keep values on validation failure and on back navigation; warn on unsaved changes; handle refresh; restore unfinished progress **only where safe**; recoverable submission failures. **No sensitive data in insecure browser storage** for convenience.

## 15. Success states
Registration, profile update, photo upload, password reset, email verification, login, logout: say what happened, what happens next, whether the user must do anything (e.g. "Your registration has been received. Our team will review your information and contact you when there is a suitable next step." — only if it matches the real workflow).

## 16. WhatsApp / human contact
Make the existing official WhatsApp channel a meaningful alternative for people with questions, who are uncomfortable with the form, or registering for family. Use only existing verified contact details (`src/constants/contact.js`, `api/contact.php`); invent none.

## 17. FAQ
Prioritise anxiety-reducing questions that the real product can answer: profile public? who sees photo? how matching works? what after registration? can family take part? how is info protected? must I accept an introduction? what if I don't proceed? how does horoscope/compatibility fit? cost? how will you contact me? Don't invent policies, prices or guarantees.

## 18. Mobile-first
Dedicated audit at realistic widths: registration forms, date/time inputs, photo upload, buttons, sticky elements, nav, dropdowns, modals, validation errors, keyboard behaviour, long labels, Sinhala text, scrolling, dashboard cards, confirmation screens.

## 19. Sinhala / English
Audit Sinhala independently: missing/untranslated strings, inconsistent terminology, wrapping, over-wide buttons, truncated labels, line heights, layout shifts, language persistence. Check existing terminology before translating; natural, respectful Sinhala; no inconsistent state when switching.

## 20. Accessibility
Keyboard, focus, labels/associations, semantic HTML, heading hierarchy, contrast, button/link distinction, error announcements, screen readers, touch targets, modals, alt text.

## 21. Brand preservation
Refined · calm · private · mature · Sri Lankan · premium · understated · trustworthy. Improve through **clarity + hierarchy + content + flow + feedback + trust**, not decoration.

## 22. Microcopy audit
Find vague/overly formal/technical/duplicate/inconsistent wording, confusing or pushy CTAs, unclear privacy statements, inconsistent registration/profile/account terms, grammar, awkward SI/EN transitions. Tone: respectful, warm, confident, concise, human — not sales-heavy, corporate, robotic, overly romantic or patronising.

## 23. Loading / empty states
Loading profile/photos, saving, uploading, authenticating, submitting, password reset, API errors, no matches, no notifications, no introductions — empty states explain what to expect next.

## 24. Authentication UX
Registration, sign in/out, email verification, password reset, Google auth, session restoration, expired sessions, invalid credentials, account conflicts — better presentation around the secure implementation; no security weakening.

## 25. Performance as UX / public pages / analytics
Initial load, route transitions, image loading, photo upload, API latency, layout shifts, mobile performance — fix obvious inefficiencies only. Public pages clear and consistent; no private data in SEO output. Analytics untouched (leak check only).

## 26. Final QA journeys
A new individual (home → register → confirmation → account/dashboard) · B existing user (sign in → edit profile → save) · C password recovery · D photo (upload → validate → display → delete) · E full registration on phone viewport · F Sinhala journeys · G simulated network/API failure + recovery · H parent/family-member perspective.

## 27. Final report (when done)
A) UX issues (page, issue, severity, why, solution) · B) changes made · C) changes intentionally not made · D) mobile results · E) Sinhala results · F) accessibility results · G) 1–10 scores for discoverability, trust, registration clarity, privacy confidence, family clarity, dashboard clarity, error recovery, mobile usability, accessibility, overall · H) remaining risks (business/backend/content/operational/future) · I) regression check (registration, login, logout, reset, verification, Google auth, profile edit, photo upload, navigation, API, mobile, SI, EN, public pages).

**Final principle:** optimise for how a real person feels, not feature count — *"These people understand this is personal. My information is treated carefully. I know what happens next. I'm not being pushed. I can involve my family. There's a real person behind this."*

---

## Mapping to the codebase (for whoever implements it)
- Homepage/journey/human-team wording: `src/pages/Home.jsx`, `HowItWorks.jsx`, content strings (`src/content-fallback.json`, `content-translations.json`, DB `content` table).
- Registration steps, field hints, privacy notes, photo explanation, family wording: `src/pages/Register.jsx` (+ `Register.css`, `FileInput.jsx`, `DatePicker.jsx`, `TimePicker.jsx`), `api/register.php`, `api/terms.php`.
- Account vs registration confusion: `Register.jsx` banner (line ~184), `SignUp.jsx`, `SignIn.jsx`, `ThankYou.jsx`, `AuthProvider.jsx`.
- Dashboard status/completeness/photo explanations: `src/pages/Dashboard.jsx` (+ `api/profile.php`, `profile-photos.php`). **Check whether any review/status column exists in `registrations` before showing statuses** — none confirmed yet.
- Errors/success/loading: all pages' error handling; `src/components/ErrorBoundary.jsx`; consistent message helper would help.
- FAQ/contact/WhatsApp: `ContactFaq.jsx`, `WhatsAppButton.jsx`, `src/constants/contact.js`.
- Form recovery: Register state (in-memory / `sessionStorage` only for non-sensitive step state; decision needed), `beforeunload` warning.
- Sinhala gaps: 49 dashboard + 28 auth strings have empty `si` (confirmed).

## Overlap with other recorded items
- Already listed in `bugs/ux-audit.md` and `work-batches.md` Batch 1/2 (testimonials, time estimate, photo skip note, pre-fill banner, duplicate Register button, FAQ expansion, WhatsApp on contact page, thank-you reference, step label, photo-cap explanation). **Do those once, not twice.**
- Privacy statements here must match the rewritten privacy page (`security-privacy-remediation.md` §8).
- CSRF/session/rate-limit work changes how forms handle errors (`security-privacy-remediation.md` §10, §3) — build the shared error-message helper once.
- QA journeys overlap `functional-qa-audit.md`.

## Decisions to flag when work starts
Which statuses really exist in the business process · whether family/"on behalf of" registration is supported (needs a field or note) · real response-time/cost statements (none may be invented) · whether to store draft registration data anywhere (and where) · testimonials/success stories (real only).
