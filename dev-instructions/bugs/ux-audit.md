# UX Audit — magulsakwala.lk

Thinking like a first-time Sri Lankan user looking for a marriage match.

---

## 1. First Impression / Homepage

**🔴 No testimonials or success stories.**
The homepage has a "Why families trust us" section with 3 principle cards but zero social proof from real users. For a matrimonial service, this is the #1 trust gap. A Sri Lankan family will not register without seeing evidence that it works. Even 2–3 anonymised success quotes would change conversion significantly.

**🔴 "members" section shows contact number but no member count.**
`home-matchmaker` section (`Home.jsx:132–141`) prompts users to contact — but doesn't say how many profiles are on the platform. Users immediately wonder "is anyone actually on this site?" A simple "X registered proposals" counter would help.

**🟡 Steps label and hero steps are inside the hero image area.**
On smaller screens the steps overlay may visually compete with the hero image text. Verify on 375px wide mobile.

---

## 2. Trust Signals

**🔴 No data protection / GDPR-style privacy statement visible before registration.**
Privacy & Trust page exists but is not prominently linked from the registration flow entry point. Users submitting personal and photo data need reassurance before they start, not after.

**🔴 No "who is behind this" transparency.**
No about page, no team page, no founder info. For a Sri Lankan audience dealing with something as serious as marriage, knowing there are real people behind the service is critical. The footer credits "Ones N Zeros" (the dev agency), not the actual business owners.

**🟡 PrivacyTrust page has 3 principle cards but no legal policy.**
No formal Privacy Policy, no Terms of Service page. Users looking for legal protection have nowhere to go.

**🟡 Social media links in footer may be placeholder URLs.**
If these pages don't exist or are empty, clicking them is a trust-negative signal. Verify all 4 social links (Facebook, Instagram, YouTube, TikTok) are live and have content.

---

## 3. Registration Flow

**🔴 Step 2 collects birth time for astrological matching, but no explanation upfront.**
Users reach step 3 and see "Used for astrological compatibility matching" — but nothing on the homepage or how-it-works page prepares them for this. A note should appear earlier so users know astrology is part of the service.

**🟡 After terms are displayed, the user must scroll through them before seeing the checkbox.**
On mobile, terms can be long. No visible "scroll to accept" indicator, and no skip mechanism if the terms fail to load from `/api/terms.php`.

**🟡 Back button styling is inconsistent with the `Button` component.**
`register-back-btn` has no matching style. Minor polish issue.

---

## 4. After Registration (Thank You Page)

**🔴 ThankYou page blocked from direct URL access — redirects to /register.**
`ThankYou.jsx:14`. If a user navigates away and tries to return, they lose their confirmation. No email confirmation is sent. Users who close the tab have no record of their registration reference number.

**🟡 Reference ID shown as `#ID` but no explanation of what to do with it.**
`ThankYou.jsx:28`. Users see a reference number but aren't told: "Quote this when calling us." No copy-to-clipboard affordance.

---

## 5. Navigation

**🟡 Dashboard link appears as the user's name in the header when logged in.**
`Header.jsx:120`. Not obvious that clicking your name takes you to the dashboard. No icon, no "My Profile" label.

---

## 6. Contact & FAQ Page

**🟡 No contact email address shown anywhere on the site.**
Users who want to send a message asynchronously have no option. Needs a real business email (business decision).

---

## 7. Dashboard

**🟡 Dashboard edit form has 14+ fields but no clear sections on mobile.**
`dashboard-section-divider` breaks are present but may not be visible enough on mobile.

**🟡 `about_me` and `partner_expectations` are free-text but only 500 chars.**
Sri Lankan matrimonial context often involves detailed family descriptions. 500 chars may feel insufficient. Business decision required.

---

## 8. Missing Features / Decisions

**🔴 Tamil language not implemented despite being advertised.**
Homepage copy says "Sinhala, Tamil and English speakers welcome" but the locale switcher (`ContentProvider.jsx:61`) only toggles between `en` and `si`. Tamil-speaking users are promised support they won't receive. See Batch 3 decision.

**🟡 No search or filter for diaspora users.**
District dropdown only covers Sri Lankan districts. No way to indicate you're based overseas.

**🟡 No blog posts visible on first visit.**
Blog page shows "No posts yet — check back soon" if the API returns empty. The blog is in the nav, drawing users there, then disappointing them. Either add content or remove the Blog nav link until content exists.

---

## 9. Mobile Experience

**🟡 `--stone-lt` (#A09589) on `--bone` (#F8F7F4) contrast is ~2.8:1 — below WCAG AA (4.5:1) for small text.**
Affects `.field-optional` (10px labels) and `.register-step-label` step names. Fixing requires a design token decision — do not change unilaterally.
