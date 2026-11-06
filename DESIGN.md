---
# DESIGN.md — nitishprasad.com
# Drop this file in the project root. Claude Code: read it before any UI work,
# build to these tokens and rules, and audit your diff against it before finishing.

name: Nitish Prasad — Portfolio
version: 2.0  # "Swiss Motion", shipped 2026-10-23
theme: Swiss editorial grid, black hero stage, one red, 3D motion, evidence-led
implementation: scripts/templates.mjs (markup), site.css (tokens + styles), site.js (motion)

colors:  # palette "Signal"
  paper:        "#FFFFFF"   # page background
  paper-2:      "#F3F3F1"   # alternate section band (case studies, focus)
  ink:          "#0A0A0A"   # primary text on paper; CTA fill on paper
  muted:        "#595959"   # secondary text (≥4.5:1 on paper)
  rule:         "#D2D2D0"   # hairlines between rows, 1px
  stage:        "#0A0A0A"   # hero stage + experience band background
  stage-ink:    "#F5F5F2"   # text on the stage; CTA fill on the stage
  stage-muted:  "#A3A3A0"   # secondary text on the stage
  red:          "#E3131B"   # the ONE accent (#FF3030 on the stage for contrast)

typography:
  display: "Archivo 800, font-stretch 112%, tight negative tracking"  # headlines + big numerals
  body:    "Archivo 400–600"
  mono:    "IBM Plex Mono"  # section numbers, dates, metric labels, meta
  # Type ladder — derive every size from the body size B. No sizes off the ladder.
  scale:
    fine-print: 0.75   # × B
    body:       1.0    # B = 17px desktop, 16px mobile
    subheading: 1.5
    heading:    3.0
    title:      6.0    # hero headline only

spacing:
  unit: 8px            # all spacing in multiples of 8
  section-gap: 96px    # one idea per section; sections breathe
  card-padding: 24px

radius:
  card: 0              # Swiss: sheets and panels are square, framed by 1px ink rules
  button: 999px        # the pill CTA is the only rounded element (chips too)

elevation:
  shadow: none
  # Depth comes from motion (3D tilt, sheets receding), not shadows.
---

# Design system — Nitish Prasad portfolio

## 1. What this site is

A principal-level product manager **and** AI builder, proven by numbers. Two identity
tracks, one page: (a) PM outcomes at Amazon scale, (b) things he has actually built
with AI. Every section earns its place with evidence — a metric, an artifact, or a
shipped product. No adjectives without a number behind them.

## 2. Layout & structure

- **One idea per section, one idea per scroll** (Apple rule). Each section makes a
  single point and lets it land before the next begins.
- **Hero = one idea.** Name, one-line positioning, ONE proof point, ONE primary CTA.
  Not two stat cards competing side by side. Supporting stats live in their own
  band further down.
- **Serial position:** most important content first (hero + strongest case study)
  and last (contact CTA). Nothing critical buried mid-page.
- Bento grids are allowed only as a deliberate composition with varied cell sizes
  and one clear focal cell — never a uniform grid of identical cards.
- Max content width 1120px. Generous whitespace is the luxury signal.

## 3. Color rules

- **One accent per page.** Red is spent on exactly one element: the hero's $40M
  numeral. Links, focus rings and hover states use ink, never red.
- Rhythm: black hero stage → paper → paper-2 case-study band → paper → black
  experience band → paper contact section, so the page ends bright (peak–end).
- The stage is plain black. No grid-line overlays, glows or textures behind the type.

## 4. Typography rules

- Every font size comes off the ladder in the token block (0.75 / 1 / 1.5 / 3 / 6 × B).
- One grotesque (Archivo) for headlines and body; headlines at 800 weight, 112% width.
  Mono (IBM Plex Mono) for section numbers, dates, metric labels and meta lines.
- Flush-left, ragged-right everywhere. Numbered sections (1 Stats, 2 Case studies …)
  sit in the left three columns of the 12-column grid; content in columns 4–12.
- Do NOT default to Inter/Geist/Space Grotesk pairings — that is the generic AI look.

## 5. Components

- **Primary button:** 48px tall pill, ink fill on paper / stage-ink fill on the stage,
  label in sentence case as **verb + object** ("See the work", "Download résumé"),
  semibold body size, 1px edge, and three states — hover (outlined), press (scales
  down), done (dashed outline + swapped label) — so every click visibly answers.
- **Secondary actions** are underlined text links with a static arrow, never a second
  filled button.
- **Stat rows:** number in display type at heading size (odometer roll-up), label bold,
  basis in mono fine print; one stat per row.
- **Case-study sheets:** paper panel, 1px ink frame, square corners, mono context line,
  title → one-line tension → three metrics max (Miller's Law) → link.
- **Case-study pages:** 3D title, "Case study 2 of 4" breadcrumb, Proof metrics, chapters
  with a sticky contents list showing "3 of 5", next-case panel, contact section.
- **Chips/tags:** mono, hairline border, no fill. One style for all tags.
- Touch targets ≥44px everywhere (inline links inside sentences excepted).

## 6. Motion

Motion is a signature of this design, but content never depends on it: every page is
complete without JavaScript, and `prefers-reduced-motion` turns all of it off.

- **Hero:** headline words hinge up on load; the headline is a 3D slab that tilts toward
  the pointer (desktop only) and tips back as the hero scrolls away. Its extruded side
  only shows while tilting. The hero numeral rolls up as an odometer.
- **Reveals:** rows flip up from a hinge as they enter; section rules draw left to right;
  the certification badge flips like a coin. Each runs once.
- **Scroll-linked:** case-study sheets stack and recede in 3D; the timeline rule draws as
  you scroll; screenshots straighten from a tilted plane.
- Never decorative loops. Every interaction responds within 400ms (Doherty Threshold).

## 7. The laws — enforceable checks

Before finishing any page, verify:

1. **Von Restorff** — exactly one highlighted element per screen.
2. **Hick's Law** — choices per screen minimized; nav ≤5 items.
3. **Miller's Law** — grouped content in chunks of ≤5; ≤3 metrics per case study.
4. **Fitts's Law** — primary actions big (48px), close, far from destructive ones.
5. **Jakob's Law** — standard patterns: nav top, contact at end, résumé as PDF link.
6. **Progressive disclosure** — case-study detail behind the link, not on the home page.
7. **Recognition over recall** — labeled links, visible options, no mystery icons.
8. **Goal gradient / Zeigarnik** — reading progress or section numbering on long
   case-study pages ("2 of 4") to pull the reader through.
9. **Peak–end** — one delightful peak (the strongest metric, presented big) and a
   clean, bright ending (light-band contact section).
10. **Postel's Law** — the contact form/email link accepts anything gracefully;
    output (résumé, case studies) is clean and consistent.

## 8. Anti-patterns — never ship these

- Harsh or rainbow gradients, radial glow orbs, dot-grid backgrounds
- Stock icon sets used unthinkingly; sparkle icons; emojis as UI icons
- Three identical feature cards in a row; uniform bento grid with no focal point
- Fake or inflated testimonials; checkmark-bullet feature lists
- Purple-and-black default scheme; neon or pastel washes with no intent
- Drop shadows on everything; identical corner radius regardless of nesting
- Hover animations with no purpose; animated arrows and motion decoration
- Blank loading states; missing résumé/contact/legal basics

## 9. Responsive

- Mobile first: hero title drops to 3× B, sections stack, stat band becomes
  one stat per row. Nothing horizontal-scrolls. Tap targets stay ≥44px.
- The one-accent rule and one-idea-per-section rule do not relax on mobile.

## 10. Redesign directives (content & structure changes to make)

1. **Retitle the hero.** "I own the strategy and build 0→1 products" — the old
   "Senior Product Manager at Amazon" undersold both tracks, and "Principal-track"
   read as "not principal yet". (Shipped 2026-10-23.)
2. **Hero gets one proof point** ($40M incremental sales), one CTA ("See the work").
   Move the Amplify 45→5 min stat into the stats band.
3. **Add a Builder section** — Sprout Math, the Kiara study app, Jev/model-routing
   experiments. This is the differentiator for the AI-builder track; it is currently
   missing from the page entirely.
4. **Demote the career timeline** below the case studies; it is a scan, not a story.
5. **Keep the Claude Certified Architect badge** but move it into the Builder
   section, where it supports the track instead of floating at the bottom.
6. **End on the light band:** résumé download + hello@nitishprasad.com, one CTA.

## 11. Agent prompt guide

- Read this file before writing UI code; tokens above override your defaults.
- When a rule here conflicts with your instinct, the rule wins; when two rules
  conflict, choose the one that reduces cognitive load.
- After building, audit the diff against §7 and §8 line by line and fix violations
  before reporting done. State which palette, type sizes, and components you used.
