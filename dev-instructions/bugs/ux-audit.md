# UX Audit — magulsakwala.lk

Thinking like a first-time Sri Lankan user looking for a marriage match.

---

## 1. First Impression / Homepage

**🔴 No testimonials or success stories.**
The homepage has a "Why families trust us" section with 3 principle cards but zero social proof from real users. For a matrimonial service, this is the #1 trust gap. A Sri Lankan family will not register without seeing evidence that it works. Even 2–3 anonymised success quotes would change conversion significantly.

**🔴 "members" section shows contact number but no member count.**
`home-matchmaker` section (`Home.jsx:132–141`) prompts users to contact — but doesn't say how many profiles are on the platform. Users immediately wonder "is anyone actually on this site?" A simple "X registered proposals" counter would help.

**🟡 Hero CTA says "Register" but doesn't say it's free.**
`cta_free_note` token exists in content (`Home.jsx:84`) and renders only if the content key is set. Confirm this is populated and visible in the CMS.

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
`Register.jsx:323` hint says "Used for astrological compatibility matching" but only once you reach step 3. A note about astrological matching should appear much earlier (homepage or how-it-works) so users know this is part of the service.

**🔴 No indication of how long registration takes before starting.**
4 steps, but no time estimate shown. "Takes about 3 minutes" on the register intro would reduce abandonment significantly.

**🟡 Step 3 requires photo upload but doesn't tell users they can skip and add later.**
No option to skip and add later (dashboard allows this later, but users don't know that). Should clearly say "you can add more photos from your dashboard after registration."

**🟡 "Already have an account? Sign in to pre-fill your details" banner is misleading.**
`Register.jsx:174` — the register form has no logic to pull authenticated user data into the fields. This message is incorrect.

**🟡 After terms are displayed, the user must scroll through them before seeing the checkbox.**
On mobile, terms can be long. No visible "scroll to accept" indicator, and no skip mechanism if the terms fail to load from `/api/terms.php`.

**🟡 Step label "Details" is vague for a step that collects birth time and photo.**
Something like "Matching Info" or "Horoscope & Photo" would better set expectations.

**🟡 Back button styling is inconsistent with the `Button` component.**
`register-back-btn` has no matching style. Minor polish issue.

---

## 4. After Registration (Thank You Page)

**🔴 ThankYou page blocked from direct URL access — redirects to /register.**
`ThankYou.jsx:14`. If a user navigates away and tries to return, they lose their confirmation. No email confirmation is sent. Users who close the tab have no record of their registration reference number.

**🟡 Reference ID shown as `#ID` but no explanation of what to do with it.**
`ThankYou.jsx:28`. Users see a reference number but aren't told: "Quote this when calling us." No copy-to-clipboard affordance.

**🟡 "Create an account to track your proposal" CTA is too weak.**
Creating an account is presented as optional and after the fact. Many users won't bother. Needs stronger framing: "Create a free account to log in and check your proposal status."

---

## 5. Navigation

**🟡 Header on mobile: Register button appears twice when menu is open.**
`Header.jsx:131–133` renders a `Register` button in the header always (even on mobile). Inside the mobile nav there is also a `Register` button. Two Register buttons visible simultaneously on mobile when menu is open.

**🟡 Dashboard link appears as the user's name in the header when logged in.**
`Header.jsx:120`. Not obvious that clicking your name takes you to the dashboard. No icon, no "My Profile" label.

---

## 6. Contact & FAQ Page

**🔴 Only 3 FAQs, all loaded from CMS.**
`ContactFaq.jsx:13–16`. If the CMS content is sparse, the FAQ page is very thin. At minimum, expected questions: "How is my profile shared?", "Is registration free?", "How long does matching take?", "Who can see my photo?"

**🔴 Contact section only offers a phone call.**
`ContactFaq.jsx:49–51`. Phone-only contact excludes users who prefer text or WhatsApp. The global WhatsApp button is not contextually linked from the contact page.

**🟡 No contact email address shown anywhere on the site.**
Users who want to send a message asynchronously have no option.

---

## 7. Dashboard

**🟡 Dashboard edit form has 14+ fields but no clear sections on mobile.**
`dashboard-section-divider` breaks are present but may not be visible enough on mobile.

**🟡 Photos capped at 4 with no explanation of why.**
`Dashboard.jsx:306`. Users aren't told that only the first photo is shown as their main profile photo. No indication of which photo is "primary."

**🟡 `about_me` and `partner_expectations` are free-text but only 500 chars.**
Sri Lankan matrimonial context often involves detailed family descriptions. 500 chars may feel insufficient.

---

## 8. Missing Features

**🔴 No pricing information anywhere.**
No mention of cost on any page. Users will assume there's a hidden charge. If it's genuinely free, say so loudly on every CTA.

**🔴 No timeline expectation.**
"What happens after I register?" is the first question every user has. No page or section addresses how long matching takes.

**🔴 No WhatsApp contact from the Contact page.**
The floating WhatsApp button is global but invisible on the Contact/FAQ page where users specifically want to reach out.

**🔴 Tamil language not implemented despite being advertised.**
Homepage copy says "Sinhala, Tamil and English speakers welcome" but the locale switcher (`ContentProvider.jsx:61`) only toggles between `en` and `si`. Tamil-speaking users are promised support they won't receive.

**🟡 No search or filter for diaspora users.**
District dropdown only covers Sri Lankan districts. No way to indicate you're based overseas.

**🟡 No blog posts visible on first visit.**
Blog page shows "No posts yet — check back soon" if the API returns empty. The blog is in the nav, drawing users there, then disappointing them. Either add content or remove the Blog nav link until content exists.

---

## 9. Mobile Experience

**🟡 WhatsApp FAB may overlap form submit buttons on small screens.**
Fixed position bottom-right. On very small screens or when the keyboard is open, it can obscure submit buttons.

**🟡 DatePicker and TimePicker may not trigger native pickers on mobile.**
Check that `DatePicker.jsx` and `TimePicker.jsx` degrade to native `<input type="date">` / `<input type="time">` on touch devices. Custom pickers often fail on iOS.

---

## 10. Accessibility

**🟡 `WhatsAppButton` has no visible text label — icon only.**
`aria-label` is set for screen readers, but sighted users with no context don't know what the green circle does until they hover.
