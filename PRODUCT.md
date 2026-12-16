# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

**Primary:** Single adults (men and women) seeking a serious marriage partner. Typically 25–45, educated, with family values. Some register independently; many are guided or accompanied by family in the decision.

**Secondary:** Parents and family members who search on behalf of a son or daughter, evaluate the service's credibility, and are active participants in the matching process — not passive observers.

Both audiences require privacy, dignity, and legitimacy. Neither wants the experience to feel casual, public, or algorithmic.

**Reach:** Sri Lanka (on-island) and diaspora (UK, Australia, Canada, USA, Gulf). Multi-community: Sinhala, Tamil, and Sri Lankan Muslim.

## Product Purpose

Magul Sakwala is a private, human-led matchmaking service. A real matchmaker reviews every profile, exercises judgment, and personally facilitates introductions between families. It is not a matrimonial website or dating app — there are no public profiles, no browsing, no algorithmic suggestions.

The acquisition funnel is: homepage establishes trust → registration form collects background → human matchmaker curates compatible introductions → families meet.

Success means a registrant trusts the service enough to submit their details, the matchmaker delivers a vetted, compatible introduction, and the families agree to meet.

## Positioning

The human matchmaker is the differentiator no mass platform (Shaadi, Matrimony.com) can truthfully copy. Magul Sakwala operates more like a private concierge: the matchmaker holds the relationship, surfaces only relevant introductions, and stands behind each one with personal judgment. This is premium privacy and human curation at a category where the alternative is public profiles and inbox noise.

## Operating Context

- Service is **active and growing** — real registrations, real matches being made.
- Revenue model: free registration; fee charged when a match is introduced.
- Decisions involve the whole family; the design must earn the parent's comfort as much as the individual's.
- Trust and word-of-mouth matter — referral from known families is a primary acquisition channel.
- Registration is a significant emotional step; the experience must feel safe, respected, and unhurried.
- Primary access: mobile (personal browsing) and desktop (family computers). Both are production surfaces.
- Language: English UI with Sinhala (සිංහල) toggle; Tamil keyword coverage via blog and SEO.
- Horoscope/jathaka compatibility is a known cultural factor relevant to matches; it is part of the matching process behind the scenes.

## Capabilities and Constraints

- **Stack:** React 19, Vite 8, plain JS (no TypeScript). PHP backend (PDO + MySQL) in `api/`. Hosted on cPanel via FTP deploy.
- **Auth:** Email/password + Google OAuth. Email verification required. Forgot-password flow exists.
- **Pages/routes:** `/` (home), `/how-it-works`, `/blog`, `/blog/:slug`, `/privacy-trust`, `/contact-faq`, `/register` (multi-step), `/sign-in`, `/sign-up`, `/dashboard`, `/thank-you`, `/forgot-password`, `/verify-email`.
- **Registration form:** Multi-step, collects personal background, family details, preferences. Submits to `api/register.php`.
- **Dashboard:** Registered users view and edit their profile, upload photos (up to 4).
- **Blog:** CMS-backed blog via `api/blog.php`; content managed in DB.
- **Content system:** All UI copy lives in the DB (`content` table), fetched via `api/content.php`. Bilingual (EN/SI) throughout.
- **No public profiles** — the service is closed and curated. Members do not browse each other.
- **Assets on hand:** Logo (`public/logo.png`), OG image (`public/og-image.png`), hero photography, member placeholder photos, welcome illustration.

## Brand Commitments

- **Name:** Magul Sakwala — "Magul" (wedding / auspicious occasion) + "Sakwala" (universe / world) in Sinhala.
- **Voice:** Warm, dignified, reassuring. Never transactional, urgent, or aggressive.
- **Visual register:** The Heritage Hotel world — cool bone ground (`#F8F7F4`), deep navy (`#1C2B4A`), water green (`#4A7259`), warm stone. EB Garamond serif headings, Josefin Sans labels. 2px border radius throughout. No gradients. See DESIGN.md.
- **Cultural positioning:** Contemporary Sri Lankan. Honors cultural context (community, family, ritual) without retreating to heritage clichés (red-and-gold, lotus motifs). Modern families with traditional values.

## Evidence on Hand

- Active user registrations (service is live).
- SEO keyword research compiled (`dev-instructions/seo-keywords.md`) — covers primary, long-tail, city, Sinhala, Tamil, and blog keywords.
- UX issues log (`dev-instructions/ux-issues.md`) and bugs backlog (`dev-instructions/bugs-and-missing-pieces.md`).
- No published testimonials or case studies yet — do not fabricate them.

## Product Principles

1. **Privacy is the product.** Every surface must reinforce that personal details are held in confidence, not broadcast.
2. **Family is a stakeholder.** Design for the parent's comfort as much as the individual's.
3. **Trust before conversion.** Earn confidence first; the registration ask comes after the site has proven the service's credibility.
4. **Human over algorithmic.** The matchmaker's judgment is the differentiator — surface it in copy, structure, and tone.
5. **Contemporary Sri Lankan.** Honor cultural context without retreating to heritage clichés; modern families with traditional values.

## Accessibility & Inclusion

WCAG AA minimum. Multi-generational audience includes older parents — legible body text (≥16px), sufficient contrast, forgiving tap targets on mobile. Multi-community: design and copy must feel equally appropriate for Sinhala, Tamil, and Muslim users.
