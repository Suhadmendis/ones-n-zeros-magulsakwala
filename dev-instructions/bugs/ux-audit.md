# UX Audit — magulsakwala.lk

Thinking like a first-time Sri Lankan user looking for a marriage match.

---

## 1. First Impression / Homepage

**🔴 No testimonials or success stories.**
The homepage has a "Why families trust us" section with 3 principle cards (Private, Curated, No Public Profiles) but zero social proof from real users. For a matrimonial service, this is the #1 trust gap. A Sri Lankan family will not register without seeing evidence that it works. Even 2–3 anonymised success quotes would change conversion significantly.

**🔴 "members" section shows contact number but no member count.**
`home-matchmaker` section (`Home.jsx:132–141`) prompts users to contact — but doesn't say how many profiles are currently on the platform. Users immediately wonder "is anyone actually on this site?" A simple "X registered proposals" counter would help.

**🟡 Hero CTA says "Register" but doesn't say it's free.**
`cta_free_note` token exists in content (`Home.jsx:84`) and renders only if the content key is set. If that key is empty in the CMS, the note disappears and users have no indication registration is free. Confirm this is populated and visible.

**🟡 Steps label and hero steps are inside the hero image area.**
On smaller screens the steps overlay may visually compete with the hero image text. Need to verify on 375px wide mobile.

**🟢 "Start Your Journey" CTA in the welcome section links to `/how-it-works`, not `/register`.**
Mismatch between label (journey-starting language) and destination (informational page). Users ready to register expect this to go to the register form.

---

## 2. Trust Signals

**🔴 No data protection / GDPR-style privacy statement visible before registration.**
Privacy & Trust page exists but is not prominently linked from the registration flow entry point. Users submitting personal and photo data need reassurance before they start, not after.

**🔴 No "who is behind this" transparency.**
No about page, no team page, no founder info. For a Sri Lankan audience dealing with something as serious as marriage, knowing there are real people behind the service is critical. The footer credits "Ones N Zeros" (the dev agency), not the actual business owners.

**🟡 PrivacyTrust page has 3 principle cards but no legal policy.**
No formal Privacy Policy, no Terms of Service page (terms are only shown inside the register form). Users looking for legal protection have nowhere to go.

**🟡 Social media links in footer point to `facebook.com/magulsakwala` etc. — these may be placeholder URLs.**
If these pages don't exist or are empty, clicking them is a trust-negative signal. Verify all 4 social links (Facebook, Instagram, YouTube, TikTok) are live and have content.

---

## 3. Registration Flow

**🔴 Step 2 collects birth time for astrological matching, but no explanation upfront.**
`Register.jsx:323` hint says "Used for astrological compatibility matching" but only once you reach step 3. For users who don't use horoscopes, this feels intrusive. For users who do, it needs more weight. A note about astrological matching should appear much earlier (homepage or how-it-works) so users know this is part of the service.

**🔴 No indication of how long registration takes before starting.**
4 steps, but no time estimate shown. "Takes about 3 minutes" on the register intro would reduce abandonment significantly.

**🟡 Step 3 (Details) requires photo upload — but photo is required (`field-required-marker` present).**
Requiring a photo at registration is a commitment barrier. Many users won't have a suitable photo ready on mobile. No option to skip and add later (dashboard allows this later, but users don't know that). Should clearly say "you can add more photos from your dashboard after registration."

**🟡 "Already have an account? Sign in to pre-fill your details" banner (`Register.jsx:174`) — the pre-fill feature doesn't actually work.**
This message implies that signing in will pre-fill the registration form, but the register form has no logic to pull authenticated user data into the fields. This is misleading.

**🟡 Gender dropdown only offers Male/Female.**
`Register.jsx:274–277`. No "Prefer not to say" option. This is a constraint of the matchmaking model, but could alienate some users. At minimum, consider whether this should be noted.

**🟡 After terms are displayed, the user must scroll through them before seeing the checkbox.**
On mobile, terms can be long. No visible "scroll to accept" indicator, and no skip mechanism if the terms fail to load from `/api/terms.php`.

**🟢 Step navigation labels (Personal / Background / Details / Review) are correct but generic.**
"Details" for a step that collects birth time and photo is vague. Something like "Matching Info" or "Horoscope & Photo" would better set expectations.

**🟢 Back button uses plain `← Back` text with no styling class beyond `register-back-btn`.**
Visually inconsistent with the `Button` component. Minor but noticeable polish issue.

---

## 4. After Registration (Thank You Page)

**🔴 ThankYou page blocked from direct URL access — redirects to /register.**
`ThankYou.jsx:14`. If a user navigates away and tries to return via browser history or shares the URL, they lose their confirmation. No email confirmation is sent to the user (there's no visible mechanism for this in the frontend). Users who close the tab have no record of their registration reference number.

**🟡 Reference ID shown as `#ID` but no explanation of what to do with it.**
`ThankYou.jsx:28`. Users see a reference number but aren't told: "Quote this when calling us" or "Save this number." No copy-to-clipboard affordance.

**🟡 "Create an account to track your proposal" CTA shown after registration.**
Creating an account is presented as optional and after the fact. Many users won't bother, then can't track their proposal. This upsell needs stronger framing: "Create a free account to log in and check your proposal status."

**🟢 "Need to correct something? Contact us" link at bottom is good — but the subject pre-fill only works if `registrationId` is known.**
If user somehow lands on the page without state (direct URL), the contact link goes to the generic contact page with no subject. The redirect to /register handles this, but worth noting.

---

## 5. Navigation

**🟡 Language toggle button (`Header.jsx:109–116`) shows raw Sinhala characters "සිං" on English.**
Small button in the header with no visible label saying "Language" — unclear what it does for new visitors. Users who don't read Sinhala may not understand this button switches language.

**🟡 Header on mobile: Register button AND mobile nav both appear, plus Sign In link.**
`Header.jsx:131–133` renders a `Register` button in the header always (even on mobile). Inside the mobile nav there is also a `Register` button (`Header.jsx:188`). Two Register buttons visible simultaneously on mobile when menu is open.

**🟡 Dashboard link appears as the user's name in the header when logged in (`Header.jsx:120`).**
Not obvious that clicking your name takes you to the dashboard. No icon, no "My Profile" label.

**🟢 Mobile nav traps focus correctly — good accessibility implementation (`Header.jsx:52–81`).**

---

## 6. Contact & FAQ Page

**🔴 Only 3 FAQs, all loaded from CMS (`ContactFaq.jsx:13–16`).**
If the CMS content is sparse, the FAQ page is very thin. No hardcoded fallback questions visible. Need to verify q1–q3 are actually populated with meaningful content. At minimum, expected questions: "How is my profile shared?", "Is registration free?", "How long does matching take?", "Who can see my photo?"

**🔴 Contact section only offers a phone call.**
`ContactFaq.jsx:49–51`. Phone-only contact excludes users who prefer text (common in Sri Lanka), WhatsApp (the button is there but not on this page), or email. The WhatsApp button appears globally but is not contextually linked from the contact page.

**🟡 No contact email address shown anywhere on the site.**
Users who want to send a message asynchronously (not call, not WhatsApp) have no option. Email contact is a basic expectation.

---

## 7. Dashboard

**🟡 Dashboard edit form has 14+ fields but no clear sections on mobile.**
`EditForm` in `Dashboard.jsx` collects name, phone, gender, DOB, district, birth time, height, education, occupation, religion, caste, civil status, about_me, partner_expectations. That's a long form. The `dashboard-section-divider` breaks are present but may not be visible enough on mobile.

**🟡 Photos capped at 4 with no explanation of why.**
`Dashboard.jsx:306`. Users aren't told that only the first photo is shown as their main profile photo. No indication of which photo is "primary."

**🟡 `about_me` and `partner_expectations` are free-text but only 500 chars.**
Sri Lankan matrimonial context often involves detailed family descriptions. 500 chars may feel insufficient. The char counter is shown, which is good.

**🟢 Edit form does not include email field.**
Users cannot change their email from the dashboard. If they set email during registration, it cannot be updated. No sign this is intentional (profile.php PUT doesn't include email in the payload `Dashboard.jsx:277`).

---

## 8. Missing Features (Expected by Users)

**🔴 No pricing information anywhere.**
Is registration free? Is matching free? Do families pay a fee? No mention of cost on any page. Users will assume there's a hidden charge. If it's genuinely free, say so loudly on every CTA.

**🔴 No timeline expectation.**
How long does it take to get matched? Days? Weeks? Months? No page or section addresses this. "What happens after I register?" is the first question every user has.

**🔴 No WhatsApp contact from the Contact page.**
The floating WhatsApp button is global but invisible on the Contact/FAQ page where users specifically want to reach out.

**🟡 No search or filter for diaspora users.**
The site targets "Sri Lanka and the diaspora" but there's no way to indicate you're based overseas, or to look for matches in a specific country. District dropdown only covers Sri Lankan districts.

**🟡 No blog posts visible on first visit.**
Blog page shows "No posts yet — check back soon" if the API returns empty. The blog is in the nav, drawing users there, then disappointing them. Either add content or hide the Blog nav link until content exists.

**🟡 No sitemap page or sitemap link for users.**
Minor but useful for users who get lost.

**🔴 Tamil language not implemented despite being advertised.**
The meta description and homepage copy say "Sinhala, Tamil and English speakers welcome" but the locale switcher (`ContentProvider.jsx:61`) only toggles between `en` and `si`. There is no Tamil locale. Tamil-speaking users (Jaffna, Batticaloa, Up-Country, diaspora) are promised support they won't receive.

**🟡 Sinhala content gaps in registration form.**
`terms_heading.si`, `terms_agree.si`, and `terms_agree_error.si` are all empty strings in `content-fallback.json`. Sinhala-language users see English text on the most critical step (terms agreement). `reference_prefix.si` and `signup_cta_text.si` on the thank-you page are also empty.

---

## 9. Mobile Experience

**🟡 WhatsApp FAB (`WhatsAppButton.jsx`) may overlap footer content on small screens.**
Fixed position bottom-right. On very small screens or when the keyboard is open, it can obscure form submit buttons. No z-index context visible.

**🟡 DatePicker and TimePicker are custom components — may not trigger native pickers on mobile.**
Check that `DatePicker.jsx` and `TimePicker.jsx` degrade to native `<input type="date">` / `<input type="time">` on touch devices. Custom pickers often fail on iOS.

**🟢 `fetchPriority="high"` on hero image is correctly set for LCP.**

---

## 10. Accessibility

**🟡 Language toggle button has `aria-label="Switch language"` but no visible text.**
Acceptable, but needs tooltip/title for sighted users who don't understand the Sinhala characters.

**🟡 `WhatsAppButton` has no visible text label — icon only.**
`aria-label` is set, which is correct for screen readers, but sighted users with no context don't know what the green circle does until they hover.

**🟢 Form fields use `aria-invalid` and `aria-describedby` correctly throughout Register and Dashboard forms.**

**🟢 Mobile nav implements focus trap and Escape key dismissal correctly.**

---

## 11. Error & Loading States

**🟡 Blog error state shows bare "Failed to load posts" string (`Blog.jsx:33`).**
No retry button. User is stuck with no action to take.

**🟢 Dashboard has retry button on error state (`Dashboard.jsx:706–715`).**

**🟢 Spinner component in Dashboard uses `aria-busy` and `aria-label` correctly.**
