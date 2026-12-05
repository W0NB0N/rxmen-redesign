# RxMen redesign: design system and decisions

This is the working design document for the build in `/site`. It is the companion to `CONTEXT.md`, which covers the brief, the source inventory and the open questions.

**Scope (from the user, 5 Dec 2026):**
- A visual and experiential redesign only. API endpoints, payment and booking integration are out of scope; the existing form JS is kept as it is.
- `new.html` is ignored.
- **No images.** No photographs, raster illustrations or logo files. Every visual is typography or custom inline SVG.
- Keep the content the same. Change the layouts, add visual storytelling, and add premium scrolling and hover interactions throughout.

---

## Phase 0: Brief
- **Subject:** RxMen, a doctor-led, root-cause programme for ED and PE in India.
- **Audience:** Indian men aged roughly 25 to 50 arriving from paid ads (Google Demand Gen), mostly on phones, often anxious and privacy-conscious, and many of them have already tried pills or boosters.
- **Job:** Book the private 40-minute assessment call for ₹49.
- **Assets:** copy only (images excluded by instruction).
- **Constraints:** a static landing page, fast on mid-range Android phones, `noindex`, health-ad policy (no remarketing), dignity and sensitivity.

## Phase 1: Concept

| | A. The root line (brand positioning) | B. The root-cause report (formal) | C. Below the surface (depth) |
|---|---|---|---|
| Idea | A single fine line, drawn by your scroll, runs from "the moment" at the surface down into the roots: the four systems, the nine causes, then the six-step path back up | The page is a private clinical report written for one man, with figures, a chart voice and captions | The page darkens as you descend from symptom to cause, then rises back to light at the plan |
| Anchor | RxMen's own line: "Treat the root cause, not just the moment" | Clinical credibility | Hidden causes |
| Signature | The four-systems root map: a pinned diagram whose branches light up system by system, then all at once | Figures that animate | A colour depth shift |
| O / F / Fe / P | 4 / 5 / 4 / 2 | 3 / 4 / 5 / 3 | 3 / 4 / 4 / 4 |

**Pick: A.** It is built on the brand's own positioning sentence, so it can't be moved to another brand, and it produces decisions for every section. Two things are borrowed: from B, small figure captions that carry real information ("Fig. 2: four systems"); from C, the deep-navy chapters for the systems and root sections, as if we have gone underground.

### Concept card
```
Idea:        The moment is on the surface. The cause is underneath. A root line you draw by scrolling
             shows where ED and PE actually come from, then turns into the path that treats them.
Metaphor:    A root system under a surface line, recorded with the precision of a clinical tracing.
Signature:   The four-systems root map: a sticky SVG diagram (Brain, Blood flow, Nerves, Behaviour,
             all joined to each other and to a centre). Scrolling through four chapters lights each
             system and its connections in turn; the last state lights all four together. Followed by
             the "when one breaks" cascade, where one link snaps and three outcomes fall.
Emotion:     Calm, confident clarity. "Finally, someone explains it."
Motion verb: Trace. Lines draw on like a pen on a chart, strike-throughs trace through quick fixes,
             fills sweep in the reading direction, text rises from its baseline.
Screenshot:  The navy root map, four fine-line illustrations wired together, the active branch
             pulsing royal blue, the system name in huge type beside it.
```

## Phase 2: Art direction

### Palette (built from the original brand values `#072179` and `#1C5BD9`)
| Role | Token | Hex | Use |
|---|---|---|---|
| Ground | `--paper` | `#FFFFFF` | Main ground |
| Ground alt | `--cool` | `#F3F6FC` | Alternate light chapters |
| Ink | `--ink` | `#0A1A4A` | Text, hairlines on light |
| Deep | `--deep` | `#061440` | Underground chapters (systems, causes, final) |
| Brand navy | `--navy` | `#072179` | Panels on deep, cover art |
| Royal (accent) | `--royal` | `#1C5BD9` | CTAs, active states, root pulse. Used with intent |
| Muted | `--slate` | `#4A5675` | Secondary text on light (7:1) |
| Periwinkle | `--peri` | `#A9BAF2` | Lines and secondary text on deep (≥ 8:1) |
| Peri soft | `--peri-soft` | `#E6ECFC` | Tints, bubbles, phase panels |
| Line | `--line` | `#DCE3F1` | Hairlines on light |

There is no warm accent. Form errors use `#C2413A`, for form states only.

### Type
| Role | Family | Why |
|---|---|---|
| Display and UI | **Geist** 400 to 800 (Google) | A Swiss grotesk: precise and clinical. Set heavy and tight, it carries "clinical bold" |
| Human voice | **Newsreader** italic and roman, optical sizes (Google) | The story, patient words, pull quotes, the "not your fault" turn. The warmth layer, never used for decoration on single headline words |
| Data | **Geist Mono** 400 and 500 | Prices, durations, step numbers, figure captions, the SHI score. The chart layer |

Scale: mega `clamp(3rem, 1rem + 7.4vw, 8.25rem)`, xl `clamp(2.4rem, 1.2rem + 4vw, 5rem)`, l `clamp(1.9rem, 1.2rem + 2.2vw, 3.25rem)`, m `clamp(1.25rem, 1.1rem + .6vw, 1.6rem)`, body 17 to 18 px with 1.55 leading.

Tracking runs from −0.045em at mega to −0.01em at m. Prices use tabular figures.

### Grid and rhythm
- 12 columns, gutter `clamp(16px, 2vw, 28px)`, outer margin `clamp(20px, 5vw, 80px)`, maximum width 1440 px.
- Alignment lines at columns 1, 5 and 8. Running text starts on one of them.
- Section padding varies by section: tight (64 px), normal (120 px), airy (180 px), full viewport (sticky stages).

### Shape
Containers have an 18 px radius, controls are fully rounded (pills), and hairlines are 1 px. There are no shadows except one soft shadow on floating UI (the pass, the sheet, the sticky bar).

### Motion language
- Ease: `expo.out` for reveals, `power3.out` for hovers, `expo.inOut` for state swaps. Durations: hover 0.3 to 0.5 s, line reveal 1.1 s with 0.08 s stagger, drawing 1.2 to 2 s.
- **Primary CTA:** a deep-navy fill floods from the pointer's entry point and the arrow travels. On touch, a press fill.
- **Nav:** an underline traces in from the left.
- **Index rows** (struggles, causes, FAQ): a hairline traces under the row and the label slides 10 px.
- **Cards** (covers, messages): lift with a slight tilt toward the pointer.
- **Inline links:** underlined at rest; the underline rises to a band on hover.
- **Idle:** the hero roots carry a slow signal pulse from the surface downwards, and the root map's connections carry a flowing signal. Both are paused off screen and absent under reduced motion.
- **Reduced motion:** no Lenis, no scrubbing, no pulses, every SVG fully drawn, all text visible.

### Composition plan (one layout family per section)
```
01 HERO         Poster + surface
  [wordmark      nav         private  CTA]
  [kicker                               ]
  [H1 mega, cols 1-8         | PASS     ]
  [lede cols 1-5  pillars    | (form)   ]
  ───────── surface line ─────────────────   "the moment" above / "the root cause" below
  [ roots grow down · labels Brain · Blood flow · Nerves · Behaviour ]
  [ next: Pay ₹49 → slot on WhatsApp → talk privately ]

02 TRUST        Data/facts ledger + pull quote
  [40,000+ | 4.9/5 | Doctor-led | Weekly | Discreet]   [serif WhatsApp quote, cols 7-12]

03 STORY        Long-form feature
  [H2 cols 1-7] [narrow serif column cols 5-11, drop cap]
  ["Bas itna hi?" giant serif pull quote, offset]
  [scroll-lit statement: It wasn't my fault...]
  [struggles: hairline index rows]   [You're not alone: dot field + serif line, deep panel]

04 SYSTEMS      Sticky narrative (deep)
  [sticky root map SVG cols 1-7]  [chapters cols 8-12: Brain / Blood flow / Nerves / Behaviour / Together]
  [when one breaks: 4 nodes, link snaps → 3 mini charts]

05 CAUSES       Surface + fan of roots (deep → continues)
  ───── surface: "The hidden root causes" ─────
  roots fan from one point to 9 labels (JS-measured paths) · mobile: trunk + branches
  [statement: No single pill can address all of these root causes.]
  [Fig. 3 explainer video surface]  [inline CTA]

06 QUICK FIXES  Split frame
  [Treats the moment (cool) | Treats the cause (royal)]  rows: strike traces / check draws
  [equation: science + psychology + training = RxMen]

07 EXPERTISE    Asymmetric pair
  [statement cols 1-6] [roster index cols 7-12: who builds it] [done privately list] [press line]

08 PROGRAMME    Sticky timeline
  [sticky: H2 + giant step counter 01→06] [phase A panel: steps 1-2 | gate | phase B: steps 3-6]

09 ARJUN        Case file
  [chart header: representative case · name changed]  [Meet Arjun, 31] [presenting chips]
  [tried (struck) | after (checks)]  [tangle → line illustration]

10 BONUSES      Gallery stack + pass
  [three covers fan open on scroll, Vol. 01-03]  [pass with form]

11 VOICES       Collage
  [featured serif quote] [WhatsApp bubbles staggered] [email card] [audio] [video surface]

12 PROMISE      Dial
  [45-tick dial fills on scroll, "45"]  [promise, the three "No" lines, conditions]

13 FAQ          Two-column accordion
14 FINAL        Footer as finale (deep): mega headline, pass, roots, giant wordmark
```

### Genericness test: what I changed
- A split hero with a photo would be the generic answer. Here the hero is type above a literal surface line with roots growing beneath it.
- Four icon cards would be the generic systems section. Here it is a sticky, interconnected root map.
- A checkmark table would be the generic comparison. Here it is a split frame where quick fixes are struck through by a traced line.
- Identical testimonial cards would be the generic reviews. Here the collage uses the real formats (WhatsApp, email, audio, video).
- A "money-back guarantee" badge would be the generic promise. Here it is a 45-day dial that fills as you read.

### Recorded decisions
- **No loader and no page transitions:** a single-page ad landing page. The hero intro is the continuity moment.
- **No 404 or inner pages:** out of scope for a campaign page (the brief covers one page).
- **Logo:** the RxMen wordmark is set in Geist 700 royal, because image files are excluded. Swap in the official SVG logo when available.
- **Videos:** kept, click to load. With no poster images, the play surfaces are typographic or SVG.
- **Root map content:** the systems and their one-line descriptions come verbatim from the source. No new medical claims are added. The causes are **not** mapped to individual systems (that would need clinical sign-off).
- **Stack:** static HTML, CSS and JS in `/site`, with GSAP 3.13, ScrollTrigger, SplitText and Lenis self-hosted in `/site/vendor`. The existing project is a static page, and ad traffic needs speed. If the vendor scripts fail to load, all content still shows.
- **No images anywhere:** this was a user decision. All visuals are typography and inline SVG (roots, root map, systems glyphs, the fan of causes, the dial, covers). Photos from the original are not used.
- **Fonts self-hosted:** Geist, Geist Mono and Newsreader are served as woff2 from `/site/fonts`. Display and mono are preloaded, and the font wait is capped at 700 ms so the hero is never held back.
- **Hero first paint:** the lede is visible from the first frame (it only slides) so it can be the LCP element. On a throttled phone LCP went from 4.8 s to 1.6 s.
- **Causes fan:** each column of causes has its own trunk with short branches, so root lines never cross the labels. On phones it becomes one left trunk.
- **Idle state:** the concept keeps breathing at rest. Sap pulses travel down the hero roots and the map links, and the "live" dot pings. These run only while their zone is on screen and are off under reduced motion.
- **API and booking:** out of scope. `RX_CONFIG`, the form validation, the honest error states and the dataLayer events are copied verbatim from the original.
- **Legal links:** `/terms-conditions` and `/privacy-policy` stay relative, as in the original. They resolve on the production domain and 404 only on a local server.
- **Not added (needs the production URL):** canonical, og:image, robots.txt, sitemap and JSON-LD. The original has none of these, and guessing the domain would be wrong.

### QA status (two critic passes, fresh critic each time)
- Measured: throttled mobile LCP 1.6 s, CLS 0, 58 to 60 fps scroll, 0 axe violations, skip link first, every focus stop visible, no overflow, no small tap targets, every hover target answers, idle motion at the top.
- The critic scored 7.0 on both passes (Design 7, Usability 7, Creativity 7, Content 7). The remaining blockers are outside this redesign's scope:
  - The legal pages 404 locally; they exist on the live domain.
  - `hiddenText: 5` counts the form success messages. These stay hidden until a lead is sent, by design.
  - Video posters need real stills, and images are excluded.
  - Testimonial names and the source for "4.9/5 from 1,200+" need client data and must not be invented.
  - og:image, canonical, robots, sitemap and JSON-LD need the production URL.
