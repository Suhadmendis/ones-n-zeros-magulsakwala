# Language & Multilingual Audit

**Site:** magulsakwala.lk  
**Date:** 2026-12-15  
**Scope:** English/Sinhala/Tamil coverage, language switcher, SEO signals, cultural fit

---

## 1. Language Switcher

**Status: Exists — EN/Sinhala only**

A locale toggle exists in `src/components/Header.jsx` (line 109–116):
```jsx
<button className="locale-toggle" onClick={toggleLocale}>
  {locale === 'en' ? 'සිං' : 'EN'}
</button>
```

`toggleLocale` in `src/hooks/ContentProvider.jsx` (line 61–67) only toggles between `'en'` and `'si'`. Tamil (`ta`) is **not implemented** as a switchable locale.

🔴 **Critical:** No Tamil language option. The toggle label `'සිං'` is Sinhala script — Tamil-only users who don't read Sinhala cannot identify what the button does.

🟡 **Medium:** The toggle button has no visible label in the current language. When viewing in English, it shows `'සිං'` — an English-reading user who doesn't know Sinhala script won't understand this means "switch to Sinhala." Consider showing `SI | EN` or a globe icon with text.

🟡 **Medium:** No ARIA label describing what language will be switched to. `aria-label="Switch language"` is generic — it should state the target, e.g. "Switch to Sinhala" / "Switch to English".

---

## 2. Sinhala Content

**Status: Comprehensive — well implemented**

`content-translations.json` contains full `content_si` translations for:
- All pages: home, how-it-works, register, contact-faq, privacy-trust, thank-you, auth (sign in/up), header, footer, global (districts, WhatsApp)
- Form labels, error messages, button text, navigation — all translated
- 169 entries total, all have both `content_en` and `content_si`

🟢 **Minor:** Sinhala font (`Noto Sans Sinhala`) is loaded in `index.html` line 53. Good.

🟡 **Medium:** Blog post content (`src/pages/Blog/BlogPost.jsx`) fetches from `/api/blog.php?locale=si` (line 32–33) but it's unknown whether the database actually has Sinhala blog content. If blog posts are English-only in the DB, the locale switch has no effect on blog pages.

🟢 **Minor:** Districts dropdown (`global > districts`) is translated to Sinhala — good UX for users entering location.

---

## 3. Tamil Content

**Status: Missing entirely**

🔴 **Critical:** No `content_ta` field exists anywhere in `content-translations.json`. All 169 translation entries have only `content_en` and `content_si`.

🔴 **Critical:** `ContentProvider.jsx` line 73 only checks `locale === 'si'`. Tamil locale code `'ta'` is never handled:
```js
return (locale === 'si' && entry.si) ? entry.si : entry.en
```
Even if Tamil were added to the toggle, it would fall back to English.

🔴 **Critical:** No Tamil font loaded. `index.html` loads Noto Sans Sinhala but no Noto Sans Tamil. Tamil-script content would render in fallback system font — likely poorly on Windows.

🟡 **Medium:** The site description meta tag claims service is available "in Sinhala, Tamil and English" (index.html line 10, seo/config.js line 7) — but the UI has zero Tamil support. This is a false claim to users and to Google.

🟡 **Medium:** Structured data in `index.html` declares `"availableLanguage": ["si", "ta", "en"]` (line 75) and `"inLanguage": ["en", "si", "ta"]` (line 86) — again technically false since Tamil is not implemented.

---

## 4. English Content Quality

**Status: Good — appropriate tone**

🟢 Content is clear, formal without being stiff, and culturally appropriate for a Sri Lankan matrimonial audience. The emphasis on privacy, family, discretion, and "no swiping" aligns well with the target demographic.

🟡 **Medium:** The term "curated" (used throughout) is slightly Western/marketing in feel. Sri Lankan users may not immediately connect with it. Consider alternatives like "personally selected" or "hand-picked" in some contexts.

🟡 **Medium:** "Mutual consent" (how-it-works step 4) is correct but could feel clinical. Alternative: "Both sides agree."

🟢 Tone is appropriately respectful and conservative — well-suited for family-oriented matchmaking.

---

## 5. hreflang Tags

**Status: Missing**

🔴 **Critical:** No `<link rel="alternate" hreflang="...">` tags exist in `index.html` or rendered by `src/components/Seo.jsx`. Without hreflang, Google cannot understand that this site serves multiple language audiences and cannot serve the correct language version in search results.

Required tags to add:
```html
<link rel="alternate" hreflang="en" href="https://magulsakwala.lk/" />
<link rel="alternate" hreflang="si" href="https://magulsakwala.lk/" />
<link rel="alternate" hreflang="x-default" href="https://magulsakwala.lk/" />
```

Note: Since the site uses client-side locale switching (not separate URLs per language), hreflang is pointing to the same URL — this is acceptable but should still be declared.

---

## 6. HTML `lang` Attribute

**Status: Partially implemented**

`Seo.jsx` (line 24, 39) dynamically sets `<html lang>` via Helmet:
```js
const lang = locale === 'si' ? 'si' : 'en'
<html lang={lang} />
```

`ContentProvider.jsx` (line 58) also sets `document.documentElement.lang = locale` on locale change.

🟢 The `lang` attribute updates correctly when the user switches between EN and SI.

🟡 **Medium:** `index.html` hardcodes `<html lang="en">` (line 2). Before React hydrates, crawlers and assistive technologies see `lang="en"` regardless of content language. For the Sinhala prerendered versions (`dist/_prerender/`), the lang attribute will be `en` since React hasn't run. The prerender script should ideally generate a Sinhala version too.

🔴 **Critical:** Tamil (`ta`) is never set as the `lang` value — consistent with Tamil not being implemented, but confirms the gap.

---

## 7. Form Fields (Language Coverage)

**Status: Good for EN/SI, absent for Tamil**

All register form fields have Sinhala translations in `content-translations.json` (IDs 39–62):
- Labels, placeholders, error messages, submit button — all translated
- Auth forms (sign in / sign up) similarly complete (IDs 137–164)

🟢 Sinhala-speaking users can complete the entire registration form in Sinhala.

🔴 **Critical:** Tamil-speaking users see English-only forms with no option to switch.

🟡 **Medium:** The `label_birth_time` field (ID 49) label says "Birth Time (optional)" — this is for astrological matching. The Sinhala translation is correct but no tooltip or explanation exists for why birth time is asked. Some users (especially older/more traditional) may be confused or concerned about why this is needed.

---

## 8. Error Messages

**Status: Good for EN/SI**

All validation errors in the register form have Sinhala translations (IDs 55–62). Auth errors (IDs 156–164) also have Sinhala.

🟢 Error messages display in the active locale when in Sinhala mode.

🔴 **Critical (Tamil):** No Tamil error messages exist.

🟡 **Medium:** Blog post error states in `BlogPost.jsx` (lines 63–77) are hardcoded English strings not going through the `t()` translation system:
```jsx
<h1>Post not found</h1>
<p>Failed to load post.</p>
```
These display in English even when the user is in Sinhala mode.

---

## 9. Blog Content Language

**Status: Unknown / likely English-only**

The blog fetches from `/api/blog.php` with a `locale` param. The code supports locale-aware fetching (`BlogPost.jsx` line 32). However:

🟡 **Medium:** Whether any blog posts actually exist in Sinhala in the database is unknown from the frontend code alone. If all blog content is English-only in the DB, Sinhala users get English blog content even in SI mode — a jarring inconsistency.

🔴 **Critical:** No Tamil blog content path exists. Even if Tamil were added to the locale system, the blog API would need Tamil content in the DB.

🟢 **Opportunity:** Blog posts in Sinhala (and eventually Tamil) targeting local search queries ("ශ්‍රී ලංකාවේ මංගල යෝජනා", "magul sakwala") would significantly boost local SEO.

---

## 10. SEO in Local Languages

**Status: Weak**

🟡 **Medium:** OG and Twitter meta tags in `Seo.jsx` (lines 49–63) only output English title/description — no Sinhala/Tamil variants. When users share the site in Sinhala-language Facebook groups, the preview card shows English text.

🟡 **Medium:** OG locale alternates `si_LK` and `ta_LK` are declared (index.html lines 31–32, seo/config.js line 10) but no actual alternate-language page URLs exist — these tags are technically incomplete without corresponding hreflang.

🔴 **Critical (opportunity):** No Sinhala-language keywords appear anywhere in meta tags or page content. Sinhala Google searches for "මංගල යෝජනා", "විවාහ හඳුන්වාදීම", "ශ්‍රී ලාංකික මංගල සේවා" would not surface this site. These are high-intent queries.

---

## 11. WhatsApp / Contact Language

**Status: Partially handled**

`content-translations.json` ID 168: WhatsApp prefill message has both EN and SI versions:
- EN: "Hi Magul Sakwala, I'd like to know more about your service."
- SI: "ආයුබෝවන් මඟුල් සක්වළ, ඔබගේ සේවාව ගැන තව දැනගැනීමට කැමතියි."

🟢 WhatsApp button sends a Sinhala message when in Sinhala mode — good.

🔴 **Critical (Tamil):** No Tamil WhatsApp prefill message.

🟡 **Medium:** Whether the team actually responds in Sinhala (or Tamil) is not stated on the site. Users sending a Sinhala WhatsApp message need confidence the reply will also be in Sinhala. A note like "We respond in Sinhala and English" would add trust.

---

## 12. Cultural Appropriateness

**Status: Good overall**

🟢 The service model (private, curated, family-oriented, no public browsing) is well-matched to Sri Lankan matrimonial culture where family involvement and privacy are paramount.

🟢 "Mutual consent" framing and the emphasis that nothing is shared without agreement aligns with cultural expectations of discretion.

🟡 **Medium:** The site uses "marriage proposals" in its tagline. In Sri Lanka this phrase commonly refers to the formal family-driven proposal process — accurate usage, but worth confirming that the audience interprets it the same way as the team intends (i.e., not engagement rings but matchmaking).

🟡 **Medium:** No mention of religion or caste — intentional design decision (private service handles matching manually), but some users will wonder about this. The FAQ only has 3 questions and doesn't address this common concern for the Sri Lankan matrimonial context.

🟢 No imagery or language that would be culturally jarring. Photo of a Sri Lankan couple in traditional dress on the hero is appropriate.

---

## Summary of Critical Gaps

| Issue | File | Priority |
|-------|------|----------|
| Tamil locale not implemented anywhere | ContentProvider.jsx | 🔴 |
| No Tamil font loaded | index.html | 🔴 |
| Meta/structured data claims Tamil support but it's absent | index.html, seo/config.js | 🔴 |
| No hreflang tags | index.html, Seo.jsx | 🔴 |
| Blog error strings not translated | BlogPost.jsx:63–77 | 🔴 |
| No Sinhala keywords in meta content | seo/config.js | 🔴 |
| Locale toggle unclear to non-Sinhala readers | Header.jsx:115 | 🟡 |
| WhatsApp prefill missing Tamil variant | content-translations.json | 🔴 |
| Religion/caste FAQ question absent | ContactFaq page | 🟡 |
