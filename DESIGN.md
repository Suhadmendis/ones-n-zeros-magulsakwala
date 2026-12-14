---
name: Magul Sakwala
description: Sri Lanka's private, human-led matchmaking service for contemporary families
colors:
  bone: "#F8F7F4"
  bone-mid: "#EDEBE4"
  bone-rule: "#DDD8D0"
  navy: "#1C2B4A"
  navy-mid: "#2D3F5E"
  green: "#4A7259"
  green-mid: "#6B9A7A"
  stone: "#7A6E62"
  stone-lt: "#A09589"
  success: "#2a7a4b"
  success-bg: "#e9f7ee"
typography:
  display:
    fontFamily: "'EB Garamond', 'Noto Sans Sinhala', Georgia, serif"
    fontSize: "clamp(36px, 24px + 3vw, 72px)"
    fontWeight: 400
    lineHeight: 1.0
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "'EB Garamond', 'Noto Sans Sinhala', Georgia, serif"
    fontSize: "clamp(28px, 20px + 1.5vw, 44px)"
    fontWeight: 400
    lineHeight: 1.08
    letterSpacing: "-0.02em"
  title:
    fontFamily: "'EB Garamond', 'Noto Sans Sinhala', Georgia, serif"
    fontSize: "clamp(20px, 18px + 0.5vw, 28px)"
    fontWeight: 400
    lineHeight: 1.08
    letterSpacing: "-0.01em"
  body:
    fontFamily: "'EB Garamond', 'Noto Sans Sinhala', Georgia, serif"
    fontSize: "clamp(16px, 14.9px + 0.3vw, 17px)"
    fontWeight: 400
    lineHeight: 1.65
    letterSpacing: "0em"
  label:
    fontFamily: "'Josefin Sans', system-ui, sans-serif"
    fontSize: "11px"
    fontWeight: 400
    lineHeight: 1.2
    letterSpacing: "0.16em"
rounded:
  default: "2px"
spacing:
  1: "4px"
  2: "8px"
  3: "12px"
  4: "16px"
  5: "24px"
  6: "32px"
  7: "48px"
  8: "64px"
components:
  button-primary:
    backgroundColor: "{colors.navy}"
    textColor: "{colors.bone}"
    rounded: "{rounded.default}"
    padding: "15px 44px"
    typography: "{typography.label}"
  button-primary-hover:
    backgroundColor: "{colors.navy-mid}"
    textColor: "{colors.bone}"
    rounded: "{rounded.default}"
  button-outline:
    backgroundColor: "transparent"
    textColor: "{colors.green}"
    rounded: "{rounded.default}"
    padding: "13px 42px"
  button-outline-hover:
    backgroundColor: "{colors.green}"
    textColor: "{colors.bone}"
    rounded: "{rounded.default}"
  card:
    backgroundColor: "{colors.bone}"
    rounded: "{rounded.default}"
    padding: "32px"
  input:
    backgroundColor: "{colors.bone}"
    textColor: "{colors.navy}"
    rounded: "{rounded.default}"
    padding: "0.85rem 1rem"
---

# Design System: Magul Sakwala

## Overview

**Creative North Star: "The Heritage Hotel"**

Magul Sakwala's visual world is a private club whose members share a cultural inheritance. The palette — cool bone ground, deep navy, and water green — channels the material quietude of a well-appointed boutique property in Colombo: dressed stone floors, teak panels, the filtered light of a garden veranda. Everything is composed, unhurried, slightly formal without being austere.

The typeface pairing makes the same argument. EB Garamond handles both headings and body text — a single classical voice that covers the full editorial range from a 72px hero headline to a 15px trust-card paragraph. Josefin Sans appears only as the system's functional layer: buttons, navigation labels, field labels, metadata. The rule is simple: one serif family for meaning, one geometric sans for function. The boundary between them is strict and never blurred.

Density is deliberately low. Sections breathe at 5rem vertical padding. The 2px border radius — almost square, never round — signals precision rather than warmth, but the warm bone ground and generous line-heights keep the whole surface from feeling cold. Trust lives in space, not in ornament.

**Key Characteristics:**
- Flat surfaces; depth communicated by tonal layering (bone → bone-mid → bone-rule), not by shadows
- Two typefaces, strictly separated by role: Garamond for content, Josefin Sans for interface chrome
- 2px radius universal: every button, card, input, badge, icon border uses exactly 2px
- Color economy: green appears only on interactive and accent elements (outline button, focus rings, link hover, section rules) — never as background fill
- Bilingual (EN/SI) throughout: Noto Sans Sinhala in every Garamond stack; Sinhala scale is explicitly set smaller (22–40px display vs. 36–72px Latin) to match glyph proportions

## Colors

A three-role palette: the bone ground carries the whole surface; deep navy anchors text, headers, and primary actions; water green marks interaction and accent. The stone family provides the supporting mid-tone voice for secondary text.

### Primary
- **Warm Parchment** (`#F8F7F4`): Page and component background. The lightest surface; used on `<body>`, header, mobile nav panel, cards, and inputs. Never used as text.
- **Muted Parchment** (`#EDEBE4`): Slightly elevated surface. Trust section background, terms block background, auth form panels; one tonal step above bone, same family.
- **Parchment Rule** (`#DDD8D0`): Borders, dividers, input borders at rest, card borders at rest. Quiet enough to recede; present enough to structure a form.

### Secondary
- **Deep Sapphire** (`#1C2B4A`): Primary text, header background (via primary button), footer background, h1–h4, card border on hover, trust-card top rule (2px). The darkest value; it reads as near-black in context.
- **Sapphire Mid** (`#2D3F5E`): Button hover state only. One step lighter than navy; provides perceptible hover feedback without a brightness jump.

### Tertiary
- **Water Green** (`#4A7259`): Outline button color and hover fill, focus ring color (`outline: 2px solid`), selection highlight, text link hover, back-to-top button hover, decorative section rule on trust cards. Used on ≤10% of any screen; its rarity is the signal.
- **Green Mid** (`#6B9A7A`): Reserved; not currently used in components. Available for hover states if green gains a secondary application.

### Neutral
- **Warm Stone** (`#7A6E62`): Secondary text: nav links at rest, field labels, tagline text, card body copy, lede italics. The workhorse tone; never used for primary actions.
- **Stone Light** (`#A09589`): Tertiary text: placeholders in selects, metadata, muted detail. Lighter than Stone; still passes AA at 17px+ on bone.
- **Success Green** (`#2a7a4b`): Confirmation states only (form success, email verification). Distinct enough from Water Green that it reads unambiguously as "done".
- **Success Surface** (`#e9f7ee`): Background chip for success messages. Paired only with Success Green text.

### Named Rules
**The Water Green Discipline.** Green appears on interactive affordances and accent marks, never as a background fill on text sections. Its presence is a signal — focus ring, action link, section separator — not atmosphere. When in doubt, use navy.

**The Bone Hierarchy Rule.** Three bone values (`#F8F7F4`, `#EDEBE4`, `#DDD8D0`) communicate elevation by tonal proximity: page → panel → border. No shadows are needed to separate surfaces at the same layer.

## Typography

**Display/Body Font:** EB Garamond (with Noto Sans Sinhala, Georgia, serif fallback)
**Label/Interface Font:** Josefin Sans (with system-ui, sans-serif fallback)

**Character:** A classical-modern pairing with clean editorial authority. Garamond's calligraphic weight contrast and old-style figures give headings warmth and age; at body sizes its even texture reads cleanly at 1.65 line-height. Josefin Sans's geometric structure keeps labels and buttons from competing with the editorial voice — it recedes into function.

### Hierarchy
- **Display** (weight 400, `clamp(36px, 24px + 3vw, 72px)`, line-height 1.0, tracking −0.02em): Hero headlines on the home page. Bone or navy depending on background.
- **Headline** (weight 400, `clamp(28px, 20px + 1.5vw, 44px)`, line-height 1.08, tracking −0.02em): Section headings (`h2`). Navy on bone; bone on navy.
- **Title** (weight 400, `clamp(20px, 18px + 0.5vw, 28px)`, line-height 1.08, tracking −0.01em): Card headers, sub-section headings (`h3`).
- **Body** (weight 400, `clamp(16px, 14.9px + 0.3vw, 17px)`, line-height 1.65): All running text. 65–72ch comfortable maximum. Navy on bone; stone for secondary/supporting paragraphs.
- **Italic Body** (same scale, `font-style: italic`): Lede text, sub-headlines beneath headings, taglines, hero subtext. Stone on bone, bone-72% on navy.
- **Label** (Josefin Sans, weight 400, 11px, tracking 0.16em, `text-transform: uppercase`): Button text, nav links, field labels, footer metadata. Never used for body-length copy.

### Named Rules
**The One-Family Rule.** All reading copy — headings, body, italics, footnotes — uses EB Garamond. Josefin Sans is for interface chrome only: buttons, labels, nav, form field labels, copyright. The moment a paragraph or card body tries Josefin Sans, the entire tonal register of the page breaks.

**The Weight Restraint Rule.** Font weight stays at 400 throughout. No bold headings, no 700-weight CTAs. Hierarchy is expressed through size, tracking, and italic — not boldness.

## Layout

The layout model is wide-margin editorial. Content sections are padded with `clamp(1.5rem, 5vw, 5rem)` on the left and right — responsive gutters that collapse to 24px on small phones and open to ~80px on large screens. This single clamp handles all outer margins across all sections.

Maximum content widths are set per-section: `max-width: 1320px` for grids (trust, members) centered with `margin: 0 auto`. Single-column form content caps at `640px`. Single-column editorial copy (`60ch`) ensures readable measures.

**Grid system:** No fixed grid. Sections use CSS Grid with `auto-fit, minmax()` or Flexbox depending on the layout pattern. Trust section: `grid-template-columns: repeat(auto-fit, minmax(240px, 1fr))`. Footer: `auto-fit, minmax(160px, 1fr)`. Both collapse to single-column on mobile.

**Vertical rhythm:** Section padding is `5rem` top and bottom (`clamp(3rem, 5vw, 5rem)` on register). Between internal elements, the spacing scale steps from `1.25rem` (field gap) to `1.5rem` (content gap) to `3rem` (heading-to-grid) to `5rem` (section padding). The scale is `4–8–12–16–24–32–48–64px`.

**Responsive breakpoints:** 480px (small phone → compact layout adjustments), 768px (mobile → two-column welcome section), 1024px (desktop nav visible, hamburger hidden).

**Header height:** 72px mobile, 80px desktop (`--header-height`). All page content has `padding-top: var(--header-height)` to account for the fixed header. The hero section pulls back up with a negative margin, then re-adds the offset in its own padding.

## Elevation & Depth

Flat by default. This system uses tonal layering — not shadows — to separate surfaces. The three bone values (`#F8F7F4`, `#EDEBE4`, `#DDD8D0`) carry all structural depth: page background, panel backgrounds, and borders each occupy a distinct step in the ramp.

Shadows appear in two specific structural moments, never decoratively:

### Shadow Vocabulary
- **Scroll shadow** (`0 1px 0 var(--bone-rule), 0 4px 24px rgba(28, 43, 74, 0.06)`): Header on scroll. Applied via `.is-scrolled` class. Signals that content is scrolling beneath the fixed bar.
- **Dropdown shadow** (`rgba(28, 43, 74, 0.12) 0 12px 32px -12px`): Custom select dropdowns. Lifts the list off the page when open.
- **Card ambient** (`rgba(28, 43, 74, 0.08) 0 8px 24px -8px`): Available via `--shadow` token; not currently applied to base cards (which use border instead), but available for promoted surface states.
- **Mobile nav shadow** (`-4px 0 32px rgba(28, 43, 74, 0.1)`): Side-panel overlay. Communicates that the panel floats over the page content.

### Named Rules
**The Flat-by-Default Rule.** Surfaces are flat at rest. Shadows appear only as functional signals: scroll position (header), layering (dropdown), or modal overlay (nav panel). No decorative drop shadows on cards, sections, or buttons.

## Shapes

The form language is nearly square. Every interactive element — buttons, cards, inputs, badges, selects, the locale toggle, the back-to-top button — uses `border-radius: 2px`. This is a deliberate constraint: the 2px value is not "slightly rounded" for softness; it is "precisely cut" for crispness, like a document folder or a press credential. The tiny chamfer distinguishes the system from fully sharp corporate design while refusing any pill-shape warmth.

There are no circles anywhere in the interactive layer. The one exception is member placeholder avatars (`border-radius: 50%`) — these are photographic portraits, not interactive affordances, and their circular treatment is a deliberate genre marker for "person."

Borders are used structurally: 1px solid `--bone-rule` on cards at rest, inputs at rest, and dividers; 2px solid `--navy` as an accent rule on trust card headers (not a border, a visual accent at the top edge of the card copy block).

**The 2px Invariant.** Every surface with a border-radius uses exactly `var(--radius)` (2px). No element in the UI uses a different corner value except the circular avatar. When in doubt, 2px.

## Components

### Buttons
Confident and unhurried. Buttons are wide-padded, label-tracked, uppercase — a formal command, not a conversational nudge.

- **Shape:** Nearly square corners (2px radius via `var(--radius)`)
- **Primary:** Navy fill (`#1C2B4A`), bone text (`#F8F7F4`), `border: 1.5px solid var(--navy)`. Padding 15px 44px. Label font 11px, tracking 0.16em, uppercase.
- **Hover / Focus:** Fill shifts to Navy Mid (`#2D3F5E`); border follows. No scale transform, no box-shadow.
- **Outline:** Transparent fill, Water Green text and border (`#4A7259`), padding 13px 42px (1.5px border consumes the difference). Hover: green fill, bone text.
- **Disabled:** `opacity: 0.5`, `cursor: not-allowed`.

### Cards / Containers
- **Corner Style:** 2px radius
- **Background:** Bone (`#F8F7F4`) on page; Muted Parchment (`#EDEBE4`) on elevated panels (terms block, auth forms, trust section background)
- **Shadow Strategy:** Flat by default (see Elevation). Border provides separation.
- **Border:** 1px solid Parchment Rule (`#DDD8D0`) at rest; shifts to Navy (`#1C2B4A`) on hover
- **Internal Padding:** 20px mobile, 32px (2rem) at 480px+

### Inputs / Fields
- **Style:** Bone fill, Parchment Rule 1px border, 2px radius, Garamond 16px body-weight text
- **Label:** Josefin Sans 11px uppercase, tracking 0.16em, Stone color (`#7A6E62`)
- **Focus:** `outline: 2px solid var(--green)`, `outline-offset: 1px` — Water Green ring, no border shift
- **Hover:** Border shifts to Navy (`#1C2B4A`)
- **Min height:** 44px (accessibility tap target)
- **Error text:** Josefin Sans 11px, tracking 0.1em, Navy at 75% opacity

### Navigation
- **Desktop:** Fixed header on bone ground. Logo: Garamond 20px, Navy. Nav links: Josefin Sans 11px uppercase, tracking 0.16em, Stone at rest → Navy on hover/active. CTA register button (primary style) pushed right with `margin-left: auto`. Locale toggle: 44px minimum tap target, Parchment Rule border, Stone label.
- **Mobile:** Hamburger (3×1.5px Navy spans, 44×44px target) opens a right-panel drawer (`width: min(80vw, 320px)`). Mobile nav links: Garamond 22px, Navy, Parchment Rule bottom border, → Green on hover. Panel background: Bone, border-left: Parchment Rule.
- **Scroll state:** `.is-scrolled` adds the scroll shadow (see Elevation).

### Hero Section
The only section with a photographic background. The image renders at 45% opacity against the navy ground; a directional scrim (`linear-gradient(160deg, navy-72% 0%, navy-55% 60%, navy-72% 100%)`) unifies the composition. All text is bone. The steps panel at the bottom of the hero uses a frosted-glass-adjacent treatment: `background: rgba(248,247,244,0.06)`, `border: 1px solid rgba(248,247,244,0.15)` — the lightest possible container that still reads against a dark background.

### Select (Custom)
Matches input style exactly (Bone fill, Parchment Rule 1px border, Garamond 16px). Open state shows dropdown list with Parchment Rule border, dropdown shadow. Options: Garamond 15px, 10px 12px padding; hover state uses Muted Parchment fill; selected state uses Navy fill, Bone text.

## Do's and Don'ts

### Do:
- **Do** use `var(--radius)` (2px) on every element with a border-radius, without exception outside of circular avatars.
- **Do** keep Josefin Sans strictly for interface chrome: buttons, nav links, field labels, metadata, copyright. Use Garamond for all reading copy.
- **Do** express section elevation through the three bone values (`#F8F7F4` → `#EDEBE4` → `#DDD8D0`), not through new shadows.
- **Do** use Water Green only on interactive affordances (focus ring, outline button, hover link, section accent rule). Never fill a background section with it.
- **Do** set heading weights to 400. Hierarchy comes from size and tracking, not boldness.
- **Do** include Noto Sans Sinhala in every Garamond font stack; it is a first-class script in this product.
- **Do** size Sinhala text 20–30% smaller than the equivalent Latin size to match glyph proportions (`clamp(22px,16px+2vw,40px)` vs. `clamp(36px,24px+3vw,72px)` for display).

### Don't:
- **Don't** use gradients anywhere in the UI. The hero scrim is a functional overlay over photography, not a design element to replicate elsewhere.
- **Don't** introduce a third typeface. The two-family constraint is load-bearing.
- **Don't** apply shadows to cards, sections, or static UI elements. Shadows are reserved for scroll state, dropdowns, and overlay panels.
- **Don't** use circular corners or pill shapes on interactive elements. The 2px radius is an identity marker.
- **Don't** place green text on any background other than bone or navy. It lacks sufficient contrast on mid-tone surfaces.
- **Don't** bold any text in the Garamond stack. Font weight stays at 400 throughout.
- **Don't** use the coral/gold/blush legacy token aliases as new design decisions. They are backward-compatibility shims mapped to the current palette; new code uses the named tokens (`--navy`, `--green`, `--bone`, `--stone`).
