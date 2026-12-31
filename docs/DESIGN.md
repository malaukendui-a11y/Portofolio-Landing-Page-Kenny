---
title: "DESIGN — Ananda Kenny Portfolio"
subtitle: "Design Preference, Tokens & Motion Specification · v1.1"
author: "Owner: Ananda Kenny Esqiel Bisaratua · Drafted with Claude"
date: "28 October 2026 (v1.1) · first issued 25 October 2026"
---

# 1. Design intent

**One sentence:** an editorial, monochrome portfolio with one warm accent, a giant typographic hero where the owner's portrait sits *inside* his own name, and a single piece of glass that bends the letters.

**Three words:** confident · precise · warm.

**Who it must impress:** a recruiter scanning for 45 seconds on a laptop, and a freelance client judging whether this person ships polished work. Every visual decision below serves legibility first, then atmosphere.

# 2. Reference and differentiation rules

## 2.1 Reference

*Alexfolio* — Framer template by Volt.Supply, distributed via Craftwork (live preview: `td-alexfolio.framer.website`). Measured from the live site on 25 Oct 2026, desktop 1440:

- Hero: light photographic background, white name ticker (Inter Display 228 px / weight 500 / tracking −4 % / line-height 0.8), the subject cut out and layered *over* the text; roles bottom-right (32 px / 600); socials bottom-left.
- Sections: near-black surface `#121111`, white text, secondary grey `#A7A0A0`, accent `#F05038` used only for `//` labels, highlighted words and counters.
- Type: Inter Display (headings), Inter (body), DM Mono (years, markers). Scale: 18 / 32 / 54 / 228.
- Components: stacked service cards with a huge outlined numeral; project cards = image left, meta panel right (mono year, title, description, tag list); testimonial counter `01/03`; mirrored "Reach Out" hero as footer.
- Motion: infinite marquee, sticky stacked cards (previous dims/scales), scroll reveals, row hover.

## 2.2 What we adopt (structure)

Section order and rhythm; hero concept (ticker + layered portrait); `//` label system; mono year tags; project card anatomy; stacked cards; mirrored footer hero; generous radii and pill buttons.

## 2.3 What we must change (mandatory differentiation)

| Reference | Ours | Why |
|---|---|---|
| Accent orange-red `#F05038` | **Terracotta family** (`accent-400/500/600` below) | Brand continuity with Kenny's existing identity; avoids template recognition |
| White ticker on a photo background | **Near-black ticker on warm paper** (`paper-100`), no photo background | Kenny's portrait is colour on a plain surface; dark clothing (a dark suit since M4b) needs a light ground |
| Flat 2-layer depth (photo / text / cutout) | **Three layers + one 3D glass element** that refracts the ticker | The hybrid-3D signature of this build |
| Testimonials section | **QA Evidence** section | Honest content; QA is the differentiator |
| Services for a designer | **What I Do**: QA & Testing / Web Development / Product & Project Management | Kenny's actual offer |
| Single display face | Inter Display for the ticker, but **DM Mono carries more weight** (section labels, status badges, counters, nav meta) | A recognisably different typographic voice at small sizes |
| Generic "Get in touch" | **Reach Out with two routes**: recruiter (CV + email) and client (WhatsApp) | Dual audience |

Never copy the reference's images, copy, code or exact spacing values. Measurements above are for calibration, not reproduction.

# 3. Design tokens

All tokens live in `app/globals.css` as CSS custom properties and are mirrored in Tailwind v4 `@theme`. Components use tokens only — no raw hex in components.

## 3.1 Colour

| Token | Hex | Use | Contrast check |
|---|---|---|---|
| `ink-900` | `#121111` | Dark section surface | — |
| `ink-800` | `#1A1918` | Cards on dark | — |
| `ink-700` | `#2A2827` | Dividers on dark, hover rows | — |
| `paper-100` | `#E6E3DE` | Hero & Reach Out surface (warm paper) | — |
| `paper-50` | `#F2F0EC` | Cards on paper, lightbox chrome | — |
| `text-on-dark` | `#F5F3F0` | Primary text on `ink-*` | 17:1 on ink-900 |
| `muted-on-dark` | `#A7A09E` | Secondary text on dark | 7.3:1 on ink-900 |
| `text-on-paper` | `#121111` | Primary text on paper | 15:1 on paper-100 |
| `muted-on-paper` | `#5E5856` | Secondary text on paper | 5.6:1 on paper-100 |
| `accent-400` | `#D9634B` | Accent text/icons **on dark** | 5.2:1 on ink-900 (AA) |
| `accent-500` | `#C2503B` | **Hover** state of filled accent buttons, badges, large accent type (≥ 24 px) | 4.0:1 on ink-900 (AA large only — never under 16 px label text at rest) |
| `accent-600` | `#A04035` | **Fill of filled accent buttons** (label `text-on-dark`), accent text **on paper**, pressed states | 5.8:1 with text-on-dark (AA) · 5.1:1 on paper-100 (AA) |
| `accent-glow` | `rgba(217, 99, 75, 0.18)` | Soft radial glow behind the glass element | — |
| `success` | `#4F9D69` | "Open to work" dot only | — |

Rule: accent appears on at most **three** elements per viewport. If a screen has more, remove some.

## 3.2 Typography

Fonts (self-hosted, OFL): **Inter Display** (display & headings), **Inter** (body/UI), **DM Mono** (labels, meta, badges, counters).

| Style | Font / weight | Desktop (1440) | Mobile (390) | Tracking / leading |
|---|---|---|---|---|
| `display-ticker` | Inter Display 500 | `clamp(96px, 15.8vw, 228px)` | 96 px | −0.04em / 0.8 |
| `statement` | Inter Display 600 | 54 px | 32 px | −0.03em / 1.05 |
| `h2` | Inter Display 600 | 32 px | 26 px | −0.033em / 1.25 |
| `h3` | Inter Display 600 | 22 px | 20 px | −0.02em / 1.3 |
| `body-lg` | Inter 400 | 18 px | 17 px | 0 / 1.6 |
| `body` | Inter 400 | 16 px | 16 px | 0 / 1.6 |
| `label` | DM Mono 500 | 13 px, uppercase | 12 px | +0.08em / 1.2 |
| `meta` | DM Mono 400 | 14 px | 13 px | 0 / 1.4 |
| `outline-numeral` | Inter Display 600, 1.5 px stroke, no fill | 240 px | hidden | −0.05em |

Section label pattern: `//  LABEL` in `label` style, accent colour. Highlighted words inside a `statement` use `accent-400` (dark) or `accent-600` (paper), never bold.

## 3.3 Spacing, radii, layout

- Base unit 8 px. Section padding: 160 px top/bottom desktop, 96 px tablet, 72 px mobile.
- Page gutter: 40 px desktop, 24 px tablet, 20 px mobile. Max content width: none (full-bleed), inner text measure ≤ 68ch.
- Grid: 12 columns, 24 px gap at 1440.
- Radii: cards 24 px, images inside cards 16 px, badges 999 px (pill), buttons 999 px, lightbox 12 px.
- Borders on dark: 1 px `ink-700`. No drop shadows except the lightbox (0 24px 64px rgba(0,0,0,.5)).

## 3.4 Motion tokens

| Token | Value | Use |
|---|---|---|
| `ease-out` | `power3.out` | Reveals, hovers |
| `ease-expo` | `expo.out` | Hero entrance, card stacking |
| `dur-fast` | 0.25 s | Hover, toggle |
| `dur-base` | 0.6 s | Reveal of a block |
| `dur-slow` | 1.0 s | Hero entrance, loader exit |
| `stagger` | 0.06 s | Lines / list items |
| `marquee-speed` | 1 full loop / 40 s desktop, 28 s mobile | Ticker |
| `duration-logo-tile` | 2.5 s per 76 px tile pitch (≈ 30 px/s), any width | Tools & stack logo rows (§4.4a): a row's loop lasts its tile count × 2.5 s |

Reduced motion (`prefers-reduced-motion: reduce`): reveals become instant (opacity only, 0.2 s), marquee is static (name shown once), stacked cards become a plain list, glass element becomes a static image, Lenis disabled.

# 4. Section specifications (desktop 1440 → notes for mobile)

## 4.1 Navigation

Sticky, transparent over the hero, gains `ink-900/80` backdrop blur after 80 px of scroll. Left: `© Ananda Kenny` (body, 18 px). Centre: Work · About · Contact. Right: `EN / ID` toggle (mono) and a pill button **Download CV** (filled `accent-600` with `accent-500` on hover on dark, `ink-900` on paper). Mobile: brand + hamburger; the menu is a full-screen `ink-900` overlay with the same links and the CV button.

## 4.2 Hero (paper surface)

Layer order, back to front:

1. `paper-100` surface with a soft radial white glow centred behind the portrait (≈ 60 % opacity at centre, 0 at 520 px) and a faint `accent-glow` behind the glass element.
2. **WebGL canvas** (desktop only): name ticker as drei `Text` in Inter Display, colour `ink-900`, size matching `display-ticker`, scrolling right-to-left; the **glass element** floating over the left third, refracting the letters as they pass. (HTML ticker fallback when the canvas is not active.)
3. **Portrait cutout** `kenny-hero-formal@2x.webp` (1070 × 1600, the formal portrait since M4b), height ≈ 86 % of viewport, horizontally centred at 56 % of the width, anchored to the bottom edge; the soft alpha fades at its bottom edge and, on both sides, above the shoulder tips (M4b batch 2, checklist C-01) are part of the asset.
4. UI: bottom-left social list (LinkedIn, GitHub, WhatsApp — `body`, with an `—` dash prefix); bottom-right two roles (`h2` size 32 px / 600, right-aligned: *Junior QA Engineer* / *Junior Software Engineer*, in both languages since v1.1 content; the longer roles were measured (TC-126): clear of the portrait at 1440 and 390; at 1024×768 they cross the portrait's faded lower edge (as the old roles did) and keep ≥ 6.8:1 ink contrast); top-right under nav: availability pill `● Open to work · Oct 2026` (mono, success dot).
5. Bottom-left corner: `//  INTRO` label as the scroll cue, matching the reference's transition into the next section.

Mobile: ticker at 96 px as HTML marquee, portrait height ≈ 55 % of viewport, roles stacked under the portrait, social list collapses into icons. No WebGL.

## 4.3 Intro (dark)

Label `//  INTRO`. Statement (54 px) with 2–3 accented phrases, as shipped in v1.1 content: *"I’m an Information Systems graduate **learning software engineering** — I build with AI and **test everything like a user would**."* Followed by a 2-line paragraph (`body-lg`, `muted-on-dark`, max 60ch) and two pill buttons: **See my work** (filled accent) and **Download CV** (outlined; the English label reads "Download CV (Indonesian)" since v1.1 content, as the CV is Indonesian only). Statement reveals line-by-line (SplitText, `stagger`).

## 4.4 What I Do (dark, stacked cards)

Three cards, each `100vh` tall, sticky at `top: 0`, stacking: as card *n+1* scrolls up, card *n* scales to 0.96 and fades to 55 %. Card anatomy: huge outlined numeral `01` left (240 px, stroke only), title at `statement` size (54 px, 32 px mobile), description `body-lg muted`, then a numbered list of 4–7 items with hairline dividers and right-aligned mono indices `01…07`. Row hover: text shifts 8 px right, index turns accent.

Content (v1.1 content): **01 Quality Assurance & Testing** (manual & UAT, test case design, regression, bug reporting in Jira, exploratory, automated tests with Playwright and Vitest in my own projects; no API testing) · **02 Web Development** (landing pages, company profiles, dashboards, Next.js/React, Supabase, deployment on Vercel and Cloudflare Pages, AI-assisted development with Claude Code and Codex, performance and accessibility checks: seven items) · **03 Product & Project Management** (SRS, PRD & design documents, UI design in Figma and Google Stitch, backlog & milestones, stakeholder coordination, QA planning and sign-off).

Short windows: on stacking widths shorter than 860 px (53.75rem) the rows are 8 px shorter and the list starts 16 px higher, so card 02 fits below its sticky top (TC-092; tightest 7 px at 1024×768). 1440×900 is unchanged.

Mobile: cards stack normally (no sticky), numeral hidden, list unchanged.

## 4.4a Tools & stack (dark, logo cloud; v1.1)

Right after What I Do, before Projects (`#stack`; not in the nav). Layout after the 21st.dev "Logo Cloud" by @clevision (MIT; the idea only, no code taken: DECISIONS 2026-11-27), in the site's tokens. Label `//  TOOLS & STACK` (ID `//  TOOLS & TEKNOLOGI`), then a visible `h2` *"Tools I build, test and ship with."* (ID *"Tools yang saya pakai untuk membangun, menguji, dan merilis."*); both reveal like the other sections.

One card: `ink-800`, 1 px `ink-700` border, 24 px radius, no shadow, padding 20 px (32 px from 768). In it, top to bottom:

1. **Head**: `@malaukendui-a11y` (body 600, the GitHub profile in a new tab) and, in mono `muted-on-dark`, "{total} contributions on GitHub in the last year · As of {date}" (ID "… kontribusi di GitHub dalam setahun terakhir · Per {date}"), dates as "27 Nov 2026" / "27 Nov 2026".
2. **Contribution graph**: the real public graph, a snapshot (`content/github-contributions.json`, `pnpm stack:contributions`; no fetch at build or run time). 7 rows (Sunday to Saturday) × the weeks, month labels above from fixed lists (EN Jan … Dec with "Sep"; ID Jan Feb Mar Apr Mei Jun Jul Agu Sep Okt Nov Des), square cells 10–20 px that fill the card between those bounds, 3 px gaps, 3 px radius (`radius-cell`). Level 0 `ink-700`; levels 1–4 `accent-400` mixed into `ink-700` at 28 / 52 / 76 / 100 %. The graph is one `role="img"` with the summary as its name; the cells are decorative. Under it, a mono `muted-on-dark` caption line: the hint "Hover or tap a square to see that day." until a square is hovered (or tapped), then "3 contributions on 7 May 2026" / "1 contribution on …" / "No contributions on …" (ID "3 kontribusi pada 7 Mei 2026", "Tidak ada kontribusi pada …"); a mouse leaving the graph brings the hint back. No tooltip. A mono legend "Less ▢▢▢▢▢ More" ("Sedikit … Banyak") on the right. A card too narrow for 10 px cells (below an 800 px window: 686 px of graph + gutters + card padding) scrolls the graph inside the card, starting on the latest week; that scroller is then focusable and named.
3. A hairline across the full card width.
4. **Two logo rows**: row 1 Build + Test (13 logos) runs left, row 2 Deploy + Design + AI + Tools (10) runs right, on the `marquee-track` loop at `duration-logo-tile` (≈ 30 px/s; each copy of a row repeats its logos until it is wider than a 2560 px window's card, so the loop never shows a gap). Tiles 64 × 64 px, `ink-900`, 1 px `ink-700` border, 16 px radius (`radius-tile`), 12 px apart; logo 32 px, monochrome `currentColor`, `muted-on-dark`, `text-on-dark` (and a `muted-on-dark` border) on hover; the tool's name as the tile's `title`. Row ends fade with a mask (6 %). Logos, not monograms or names: Simple Icons (CC0 as a package; Git CC BY 3.0 and JavaScript MIT) and devicon (MIT), copied into `content/stack-icons.ts` by `pnpm stack:icons` and served as one static same-origin sprite, `/stack-logos.svg`, that each tile draws with `<use>`; Google Stitch, in no licensed set, is a neutral stitched square (not Google's logo).
5. **Pause / Play**: a small mono pill under the rows on the right, "Pause" / "Play" (ID "Jeda" / "Putar"), `aria-pressed`, at least 44 px tall (WCAG 2.2.2). Hovering a row pauses that row; the rows also pause off-screen and in a hidden tab.

Accessibility: each row is a `role="group"` named "Build and test tools" / "Deploy, design, AI and everyday tools" (ID "Tools untuk membangun dan menguji" / "Tools untuk rilis, desain, AI, dan sehari-hari"); only the first copy of each logo is exposed (`role="img"` with the tool's name), every repeat is `aria-hidden`.

Reduced motion: no animation and no fade; each row is a static wrapped grid with every logo once (all 23 visible at 390 and 1440); the Pause button is not shown; the graph and its caption work as above.

## 4.5 Projects (dark, stacked cards)

Label `//  SELECTED WORK`. One card per project (§6 of the PRD); since v1.1 content there are six, in order: PintuKos, This portfolio, Trading Compass, Malau, Kos & Kontrakan and the research card. Sticky-stacked like Services with a 24 px offset per card. Card anatomy (grid 7/5 from 1280 px, 5/7 from 1024 to 1279 px for a card with images, so a two-CTA row fits one line in either language there; M4b batch 2): left — cover image (the first of 2–4, 16 px radius; click opens the lightbox with all of them, whose captions are the images' alt text), or, for a project with `video` (only This portfolio, v1.1), a muted 16:9 loop in the same button and frame: no controls, `preload="none"`, over a still from the loop (a lazy, decorative `next/image` with the covers' `sizes`, not a `poster` attribute), the video invisible until it first plays, plays only while on screen in a visible tab, a 44 px icon-only Pause / Play toggle in the cover's bottom-right corner (`aria-pressed`, label "Pause video" ⇄ "Play video"); under reduced motion only the still and no toggle; under Save-Data, or when the browser refuses autoplay, the still with the toggle offering Play (`docs/DECISIONS.md` 2026-11-28, cover video); right — `(2026)` mono year, **status badge** (mono pill: `LIVE` accent, `IN QA` paper outline, `IN DEVELOPMENT` / `IN DESIGN` / `PLANNED` muted), title `h2` 32 px, a short description (one or two sentences), role line (mono), tag list with hairline dividers (two ruled columns from 1024 px), CTA row per the PRD rules (PintuKos: "Open app · invite only", then "Preview"; the Indonesian row still wraps from 1280 px to about 1300 px; This portfolio: "Preview", then "GitHub", the site's first linked repository). A stuck card must fit below its sticky top at 1440×900, 1366×768, 1280×800 and 1024×768 in both languages, or its bottom (the CTA row) never shows while the cards stack (M4b, TC-092; tightest since v1.1 content: 21 px, English at 1024×768).

Research card uses the same anatomy with a PDF icon and "Read the paper (PDF)".

## 4.6 QA Evidence (paper)

A deliberate surface switch to paper to signal "documents". Label `//  QA EVIDENCE`. Left column: a short statement about the Bank Mandiri experience (no confidential detail). Right column: a 3-up grid of evidence screenshots from PintuKos (Trading Compass until M4b) — **CI run** (GitHub Actions), **E2E report** (Playwright, 45 passed) and **UAT sheet** (85 steps) (M4b batch 2) — each contained whole and centred in a uniform 4:3 frame (`rounded-image`, hairline border) on `paper-100`, so the three titles start at the same height (M5, owner choice), each opening the lightbox with its caption; title (`h3`) under each tile, caption in mono. The tile's accessible name is the image's alt, its title.

## 4.7 Experience & Education (dark)

Two-column timeline with a hairline spine; each entry: mono date range, `h3` title, body description. Entries: Bank Mandiri (QA Tester — Project Kopra), Universitas Gunadarma (B.IS) and, since v1.1 content, a self-study entry in the Education column under the degree (same entry pattern, no location, no bullets; org "Self-directed" / "Otodidak"). Campus photos optional as a small 3-up strip under Education.

## 4.8 Certifications (dark)

**Coverflow** (`components/ui/CoverflowCarousel`, v1.1; owner decision 2026-11-14, ported from the 21st.dev "Coverflow Carousel" by Ruixen, MIT). The six certificates (v1.1 content), newest first, sit on a ring that folds away from the centre. This is the layout at every width: the v1.0 card grid (up to four certificates in a row) is gone.

- **Settings** (`lib/coverflow.ts`): rotate 44°, depth 0.6, perspective 3, falloff 0.56, fade 0.1, gap 0.05, loop on.
  - With six certificates and loop on, the card half a turn away is faded out, so five show at a time (v1.1 content; with four, three showed, accepted by the owner).
  - Tilt and recession ease off with distance (`ramp = distance ^ 0.56`), the tilt is capped at 82°, and a release settles with an exponential ease.
- **Cards:** portrait 3 : 4, `clamp(148px, 22vw, 260px)` wide, in `ink-800` with a 1 px hairline and the `image` radius.
  - The centre card's border is `muted-on-dark`. No shadows.
  - Each card shows its certificate whole (`object-contain`, inset 6 %, never cropped), because the scans mix portrait and landscape.
  - Behind it sits a **blurred copy of the same certificate**: bled 12 % past the card's edges, `blur(22px) saturate(1.15) brightness(0.9)`, chosen in the approved demo over a paper mat and the component's dark card.
- **Caption** under the ring, centred, for the centre card:
  - title (`h3`), then issuer · period (mono, `meta`);
  - rows with hairline dividers: the certificate number or a verify link, then the scope (`meta-sm`, mono labels);
  - it fades in on change (0.25 s);
  - its height is reserved for the tallest caption, so the dots never move.
- **Controls:**
  - two 44 px round arrows over the ring's edges;
  - six dots (one per certificate) with 44 px targets: inactive dots in `muted-on-dark` (WCAG 1.4.11), the current one a wider `text-on-dark` pill;
  - drag or swipe sideways; a flick carries at most two cards, and a release held still does not throw;
  - a click on the centre card opens the lightbox (F-08), a click on a side card turns it to the centre;
  - the ring itself is one Tab stop: ← → step, Enter opens the centre card, and focus returns there when the lightbox closes;
  - vertical scrolling and pinch-zoom stay the browser's.
- **Reduced motion:** the ring jumps instead of easing, a release never throws and the caption does not fade. The tilt and depth stay, because they are layout.

## 4.9 Reach Out (paper — mirror of the hero)

Giant ticker **"Reach Out —"** in `ink-900`, left block: **Email** `malaukendui@gmail.com` (copy button), **WhatsApp** `+62 877-2005-2003` (opens `wa.me` with a prefilled line), **Location** East Jakarta · on-site / hybrid / remote. Three CTA pills: **Email me** (recruiters, filled), **Download CV** (recruiters, outlined, a `download` link shown only while `site.cvUrl` is set; M4b batch 2, PRD F-09; English label "Download CV (Indonesian)" since v1.1 content) and **Chat on WhatsApp** (clients, outlined), which stays last so Tab from it reaches the polaroid line. Right block: the polaroid line, then social links and a circular back-to-top button.

**Polaroid line** (`components/ui/PolaroidLine`, replaces the footer portrait): six square photos on `paper-50` prints with a blank lip (no titles or captions), pegged to a sagging string at 42 % ink. It starts on the third photo so the line looks full at load. Counter `03 / 06`, a pause/play toggle and two arrows, all 44 px round buttons, sit bottom-right. Drag with one finger or the mouse, click a print, arrows or ←/→ move the line, clamped at both ends; a pinch belongs to the browser and zooms the page. Autoplay advances every 4.5 s, wraps 06 → 01, runs only on screen and waits for hover and keyboard focus; the toggle stops it until pressed again. Height is reserved: `clamp(400px, 58vh, 600px)` at md+, `clamp(360px, 52svh, 480px)` below. Below md the carousel sits between the ticker and the contact block. Reduced motion: prints hang still, no autoplay and so no toggle, no scale/filter transition, and the line jumps to its target instead of springing; every other control keeps working.

Exceptions for this component only: the accent pegs may exceed the three-accent limit of §3.1, and the prints carry soft ink shadows despite §3.3 / §10, because a print on a string has to read as an object.

## 4.10 Footer (dark, compact)

`© 2026 Ananda Kenny` · *Built with Next.js, GSAP & React Three Fiber, with Claude Code* (v1.1 content) · language note · nav links repeated in mono.

# 5. Components

- **Pill button**: 48 px height, 24 px horizontal padding, `body` 16 px/500; filled (`accent-600` fill, `accent-500` on hover, label `text-on-dark` on dark / `ink-900` on paper) and outlined (1 px current colour). Hover: background inverts (or lightens to `accent-500` for the accent fill) over `dur-fast`; arrow icon slides 4 px.
- **Status badge**: DM Mono 12 px uppercase, 1 px border, 999 px radius, 6×12 px padding.
- **Tag**: mono 13 px, hairline divider rows (not chips) to match the reference's list rhythm.
- **Lightbox**: full-screen `ink-900/95`, image max 90vw × 85vh, caption bottom-left in mono, close top-right, arrows on sides; focus trapped; Esc closes.
- **Toast**: bottom-centre, `paper-50` on dark, 2.5 s.
- **Language toggle**: `EN / ID` in mono; active language `text`, inactive `muted`; animates underline.

# 6. 3D glass element — specification

**Concept:** a single glass form floating in the hero's left third, in front of the WebGL name ticker and behind the portrait cutout. As the letters scroll beneath it they bend and smear with slight chromatic fringing. It drifts slowly, tilts toward the cursor, and rotates a few degrees with scroll. It is calm, not showy.

**Form:** a *lens* — a flattened sphere (`sphereGeometry` scaled 1 : 1 : 0.45) or a rounded superellipsoid. **Not a torus** (that is the reference demo's exact shape).

**Material:** drei `MeshTransmissionMaterial` with starting values: `transmission 1`, `thickness 0.45`, `roughness 0.08`, `ior 1.32`, `chromaticAberration 0.035`, `anisotropy 0.1`, `distortion 0.12`, `distortionScale 0.3`, `temporalDistortion 0.1`, `backside true`, `samples 6`, `resolution 512`, `color #ffffff` with a 2 % terracotta tint (`#fff3ef`). Tune with Leva in development only; remove Leva from production. *As built (M3):* with `backside` the tint applies at both surfaces, so the material uses `#fff9f7` per surface and the lens shows `#fff3ef` overall; values live in `lib/three/glass.ts`, tuning in `docs/DECISIONS.md`.

**Lighting:** drei `Environment` built from `Lightformer`s, no file and no preset (zero downloads, CLAUDE.md rule 10): a warm key above-left, a neutral fill on the right and a thin rim strip; one soft `directionalLight` from top-left for a highlight on the rim.

**Animation:** drei `Float` (`speed 1.2`, `rotationIntensity 0.4`, `floatIntensity 0.6`); pointer parallax ±0.18 rad eased with `damp`; scroll adds up to +12° rotation on Y and a 40 px drift down over the hero's height.

**Ticker in WebGL:** drei `Text` with the Inter Display woff, same tracking as the HTML version, duplicated for a seamless loop, moved on `useFrame`. A visually-hidden `<h1>` carries the name in the DOM.

**Performance rules:** mount only on desktop (≥ 1024 px, `pointer: fine`, WebGL2 on a real GPU, no reduced-motion, no Save-Data; a software renderer gets the static lens); lazy chunk loaded after first paint via `next/dynamic` with `ssr: false`; `dpr` clamped to `[1, 1.5]`; `frameloop` paused when the hero is < 10 % visible; `powerPreference: "high-performance"`; total 3D chunk + assets ≤ 1.2 MB over the wire. If any of these fail, render the static fallback.

**Static fallback:** a pre-rendered, transparent WebP of the lens alone — its reflections, rim highlights and tint, without letters — exported from the dev scene at 2× (`/public/3d/hero-glass-fallback@2x.webp`) and placed where the 3D lens floats, over the HTML marquee, which keeps moving underneath. Used below 1024 px, on touch screens, under reduced motion, without WebGL and after any 3D failure. A baked copy of the letters would freeze while the real ones move (M3 decision, `docs/DECISIONS.md`).

# 7. Imagery rules

- Portraits: the hero uses the colour original only (`kenny-hero-formal@2x.webp` since M4b); no alternate treatments are kept. Reach Out shows the polaroid line, not a portrait (§4.9).
- Project screenshots: real UI only, 16:10 crops, no device mockups, no fake data that looks like real users; light drop of 1 px `ink-700` border on dark. **Owner exception (M4b):** design renders are allowed when every image's alt text, and so its lightbox caption, says so ("design render, sample data"). The PintuKos boards are 16:9 renders with phone frames and sample data, because the live app holds real tenants' data behind a login (`docs/DECISIONS.md` 2026-11-13). **Owner exception (v1.1):** the This portfolio cover video is a promo of this site's own production footage on laptop, tablet and phone mockups (`docs/DECISIONS.md` 2026-11-28, cover video: promo); the lightbox boards stay real UI.
- QA evidence (§4.6): real screenshots of the owner's own tooling (the GitHub Actions run, the Playwright report, the UAT sheet), shown whole in uniform 4:3 frames (M5), sample data only, no mockups (M4b batch 2).
- Certificates: the five Gunadarma certificates are rendered from the owner's original e-certificate PDFs (v1.1 content); the RevoU certificate is a photographed original, straightened, no filters. The coverflow's blurred backdrop (§4.8) is a decorative copy behind the certificate; the certificate itself is shown unfiltered and uncropped.
- No stock photos, no illustrations, no icons other than a minimal line set (Lucide) at 1.5 px stroke.

# 8. Responsive behaviour

| Breakpoint | Hero | Cards | Type |
|---|---|---|---|
| ≥ 1440 | WebGL ticker + glass, portrait 86 vh | Sticky stacked | Full scale |
| 1024–1439 | Same, glass slightly smaller | Sticky stacked | `statement` 44 px |
| 768–1023 | HTML ticker, static glass image, portrait 70 vh | Static list, numeral hidden | `statement` 36 px, `h2` 28 px |
| ≤ 767 | HTML ticker 96 px, portrait 55 vh, roles below | Static list | Mobile column |

Touch targets ≥ 44 px. No horizontal scroll at any width (marquee is `overflow: hidden`).

# 9. Accessibility checklist (design-level)

- Contrast per §3.1 tokens; accent never used for body text.
- Focus ring: 2 px `accent-400` outline with 2 px offset on dark, `accent-600` on paper.
- Marquee, glass canvas and decorative numerals are `aria-hidden`.
- Status badges carry text, not only colour.
- Lightbox and mobile menu trap focus and restore it on close.
- All motion respects reduced-motion; no autoplaying video.

# 10. Do / Don't

**Do** keep one accent per viewport region · use mono for anything that is metadata · let whitespace do the work · anchor the portrait to the bottom edge · show status honestly.

**Don't** add gradients to text · use drop shadows on cards · put the accent on body copy · add a second display typeface · ship the Leva panel · show a GitHub button for a private repo · use the reference's torus, orange or photo-background hero.

# Appendix — Asset list

| Asset | File | Notes |
|---|---|---|
| Hero portrait | `public/images/portrait/kenny-hero-formal@2x.webp` | 1070 × 1600 RGBA WebP (139 KB), the formal portrait (M4b), the only tracked portrait; the bottom fade and, since the M4b batch-2 re-export, a fade above the shoulder tips are baked in (outermost columns' alpha at most 6, was 210; checklist C-01) |
| Reach Out polaroids | `public/images/polaroids/polaroid-{01-comprehensive-exam,02-graduation,03-working-laptop,04-nusa-penida,05-touring,06-portrait}.webp` | 1200 × 1200, each under 300 KB; data in `content/polaroids.ts` |
| Project images | `public/images/projects/pintukos-{01-overview,02-payment-flow,03-owner-tools,04-design-system}.webp`, `portfolio-{01-hero,02-certifications,03-phone}.webp` | 1600 × 900 (16:9) WebP; PintuKos 51–89 KB each, design renders with sample data and Indonesian on-board text (exception to §7; M4b); portfolio 39–47 KB each, captured from this site by `node scripts/export-portfolio-shots.mjs` against `next start -p 3100` (v1.1 content); data and bilingual alts in `content/projects.ts` |
| QA evidence | `public/images/qa/pintukos-{ci-run,e2e-report,uat-sheet}.webp` | 1507 × 781, 1026 × 821 and 1640 × 1240 WebP (29, 166 and 53 KB); screenshots from the owner's PintuKos repository (GitHub Actions run, Playwright report, UAT sheet), sample data only, Indonesian UI text on the UAT sheet and the report; data in `content/qa.ts`, titles and captions in `content/en.ts` / `id.ts` (M4b batch 2) |
| CV | `public/cv/kenny-cv-2026-11-id.pdf` | 65 KB Indonesian PDF, one page, the only CV (v1.1 content; the English `-en.pdf` is removed), `site.cvUrl`; every CV link carries `hreflang="id"`; named `kenny-cv-YYYY-MM-<lang>.pdf`, so a new version gets a new file name (M4b) |
| Papers | `public/papers/big-data-altcoin-analysis-2024-public.pdf` | PDF, the research card's paper (a 2024 scientific paper, *Penulisan Ilmiah*); the public edition since 2026-12-31 |
| Fonts | `public/fonts/InterDisplay-{Medium,SemiBold}.woff2`, `Inter-{Regular,Medium}.woff2`, `DMMono-{Regular,Medium}.woff2` | OFL; subset Latin |
| Glass fallback | `public/3d/hero-glass-fallback@2x.webp` | 480 × 480 RGBA, lens only (no letters), 27 KB; `node scripts/export-glass-fallback.mjs` against `next dev -p 3100` (difference matte of the dev scene over black and white) |
| Ticker font (WebGL) | `public/fonts/InterDisplay-Medium-ticker.woff` | 1.8 KB WOFF of Inter Display Medium, only the ticker's glyphs, GPOS `kern` only; subset command in `docs/DECISIONS.md` |
| OG image | `app/opengraph-image.png` + `app/opengraph-image.alt.txt` | 1200 × 630 static PNG (≤ 300 KB) in the hero's language, no photo, no URL; `node scripts/export-og.mjs` captures the dev-only `/dev/og-export` against `next dev -p 3100` (M4a, `docs/DECISIONS.md`); re-exported with the junior roles in v1.1 content (213.5 KB) |
| Certificates | `public/images/certs/cert-gunadarma-{designing-software,desktop-programming,javascript-fundamentals,go-lang-for-beginner,fundamental-web-programming}-v2.webp`, `cert-revou-intro-software-engineering.webp` | Gunadarma: 1000 × 1415 WebP, 75–81 KB each, rendered from the original e-certificate PDFs, two of them new (v1.1 content); RevoU: 1600 × 1134 WebP of the photographed original, unchanged; data in `content/certifications.ts` |
| Monogram | `public/brand/k-monogram.svg` | from `kenny-k-logo.svg`, recoloured to tokens |
