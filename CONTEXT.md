# RxMen landing page redesign: project context

This is the working context for redesigning `original.html` into a premium, clinically credible, conversion-focused landing page. It brings together the creative brief (`context.txt`), a full inventory of the source page, the proposed design direction and the open questions that still need answers.

**Status:** Redesign built in `/site` (static HTML, CSS and JS). Later scope decisions: no images, API and endpoints out of scope, `new.html` ignored. The design system and final decisions are in `DESIGN.md`. The questions in section 9 stay open for the client (claims, logo, videos).

---

## 1. The brief in one page

| Item | Detail |
|---|---|
| Brand | RxMen, a digital men's healthcare brand in India |
| Services | Doctor-led care for erectile dysfunction (ED), premature ejaculation (PE) and performance anxiety |
| Positioning | "Treat the root cause, not just the moment." Clinical guidance, psychology, behavioural intervention and performance coaching combined |
| Must not look like | A pharma company, a hospital or a medicine shop |
| Primary conversion | Book a private 40-minute assessment call for **₹49** (reference price ₹499) |
| Offer details | Audio-only is fine. The slot is arranged on WhatsApp. A ₹4,000 bonus pack is included. The full plan and its cost are explained before the visitor decides |
| Most important clarity point | The ₹49 assessment (steps 1 and 2) is **separate** from the paid treatment programme (steps 3 to 6), which starts only if the visitor chooses it |
| Quality benchmarks | Hims for brand confidence, Seed for scientific storytelling, Doctronic for clinical clarity. These are references, not templates |
| Direction | **Premium Clinical Editorialism:** clinical precision, human warmth, editorial sophistication |
| User's extra direction | "Awwwards level", "clinical bold design". Keep the content the same and change the layouts, visual storytelling and imagery |

### Non-negotiables from the brief
- Keep the blue-led identity: deep navy, RxMen royal blue, slate blue, soft periwinkle, cool white and neutral grey. No neon, cyan, pastel blobs, purple wellness gradients or warm decorative backgrounds.
- Never invent doctor credentials, patient photos, names, ratings or testimonials.
- Don't fake form success or payment. The form only counts as working once a real `leadEndpoint` is wired up and tested.
- Don't enable health-related remarketing or audience-list tracking (Google health policy).
- Respect `prefers-reduced-motion`. Keep the page fast, because it is a paid-traffic page.
- Desktop (1440 px) and mobile (390 px) get equal design attention. Mobile is composed for the hand, not shrunk from desktop.

---

## 2. Source file inventory (`original.html`)

### 2.1 Technical shape
- A single static HTML file (about 1,300 lines) with inline CSS and vanilla JS. No framework.
- Fonts: Bricolage Grotesque (display) and Hanken Grotesk (body), from Google Fonts.
- `robots: noindex, nofollow`. It is an ad landing page, not an SEO page. Title ends in "(Copy)".
- `lang="en-IN"`, `theme-color #0A1A4A`, OG tags (title, description, type, locale). No OG image.

### 2.2 Configuration (`window.RX_CONFIG`) — keep it
```js
price: 49, mrp: 499,
leadEndpoint: "",          // EMPTY: no lead is sent today
fallbackRedirect: "",      // EMPTY: no payment redirect today
source: "google_demand_gen",
page: "RxMenMastery_GoogleDG_49_v3",
gtmIds: ["GTM-T6QTPVGR", "GTM-57ZHW4CZ"]
```
**So the booking flow does not work end to end yet.** On a valid submit the form shows "Thank you. Taking you to secure payment…" but sends nothing and redirects nowhere (it only logs a console warning). The redesign must not hide this.

### 2.3 Behaviour to keep
| Feature | How it works now |
|---|---|
| Message-match variants | `?v=ed`, `?v=pe`, `?v=tried` swap the hero kicker, H1 and lede through `[data-v]` attributes. Sets `window.RX_VARIANT` |
| Attribution capture | Reads utm_*, gclid, gbraid, wbraid, gad_source, campaignid, adgroupid and creative into `sessionStorage.rx_attrib`, then adds them to the lead payload. No PII |
| Phone validation | Strips the +91 or 0 prefix. Valid means 10 digits starting with 6 to 9. Separate messages for an empty and an invalid number. The button is never disabled; tapping it focuses the field |
| Lead submit | POST JSON to `leadEndpoint` with `credentials: include`. Expects `redirect_url`, `payment_url` or `url`. Shows an error state on failure |
| Forms | 5 instances, each tagged with `data-form-location`: hero, offer, final, sheet. Mid-page CTAs open the sheet with `data-open-sheet` (mid_rootcause, mid_arjun, post_faq, sticky) |
| Bottom sheet | Modal dialog with focus on open, Esc to close, focus returned to the opener |
| Sticky mobile bar | Shows once the visitor is past the hero form **and** no form is on screen (IntersectionObserver) |
| Videos | Click to load: poster image, then `data-src` swapped in on play |
| Audio story | Custom play/pause with a 36-bar waveform that fills with progress |
| dataLayer events | `rx_form_start`, `rx_lead_submit` (value 49, INR), `rx_lead_error`, `rx_sheet_open`, `rx_video_play`, `rx_audio_play`, `rx_faq_open` |

### 2.4 Content sections in source order (copy to keep)

1. **Top bar.** Logo, "100% private" with a lock icon.
2. **Hero.**
   - Kicker: "Doctor-led care for ED, PE and performance anxiety"
   - H1: "ED or PE? Treat the root cause, not just the moment"
   - Lede: "Tried pills, Ayurvedic boosters or sprays, and nothing lasted? RxMen's doctor-led program finds what's really behind it, then treats it. Privately, from home."
   - Pillars: Science-backed · Doctor-led · Not just pills
   - Proof: ★★★★★ **4.9/5** from 1,200+ verified men. Program designed under Dr. T.S.S. Rao.
   - Booking "slip": Private assessment call with a men's health expert · 40 minutes, audio-only is fine · ₹49 ~~₹499~~ Save 90% · Includes a free bonus pack worth ₹4,000 · WhatsApp number field · "Book my private call for ₹49"
   - Assurances: Audio-only call, no video needed · Medicine only if your doctor recommends it · Full plan and cost explained before you decide
   - Consent: Terms and Privacy Policy, adults 18+
   - What happens next: Pay ₹49 securely online → Get your slot on WhatsApp → Talk privately with an expert
   - Hero image (couple), captioned "Trusted by 40,000+ Indian men"
   - Quote: "Thank you so much for your help. I liked the way you talk with your patients, like your family members. You solved my 50 percent problem in just one counselling." (RxMen user, via WhatsApp)
3. **Trust strip.** 40,000+ Indian men · Doctor-led · Weekly progress tracking · Discreet and confidential.
4. **Story.** "I still remember the night everything changed". A first-person narrative: lost erection, then PE, "Bas itna hi?", the spiral, then "It wasn't my fault. And if you're going through this, it's not your fault either." followed by "ED and PE have real, clinical causes…"
   - "If you've been struggling with" (6 items): losing confidence during intimacy · feeling unsatisfied with your partner · avoiding intimacy after one bad experience · finishing sooner than you'd like · depending on pills · performance anxiety before intimacy
   - "You're not alone" with the bedroom image: "Millions of Indian men silently live with ED or PE… Sharm ki baat nahi, ilaaj ki baat hai."
5. **Four systems.** "Nobody teaches men this. Sexual performance depends on 4 systems working together."
   - Brain: anxiety versus arousal control
   - Blood flow: vascular and hormonal balance
   - Nerves: sensitivity and signalling
   - Behaviour: habits, routine and rhythm
   - "That's why a one-size-fits-all approach rarely works."
   - "When even one of these breaks": Timing drops · Erections weaken · Confidence collapses
6. **Root causes.** "The hidden root causes most men never discover": performance anxiety · low testosterone · hypersensitivity · weak pelvic floor muscles · stress and poor sleep · diabetes or high blood pressure · overthinking · low vitamin D or B12 · old habits and routines.
   - "And here's the real truth: No single pill can address all of these root causes."
   - Explainer video: "Watch: how the brain, blood flow, nerves and behaviour work together"
   - Inline CTA: "Find out which of these is behind yours, on a private 40-minute call." Button: "Book my ₹49 call"
7. **Arjun case.** "A representative case. Name changed for privacy." Meet Arjun, 31. High-stress job, weak erections, under a minute of timing, an upset partner.
   - Tried: Ayurvedic boosters · OTC pills and sprays · Internet hacks · Willpower alone
   - After RxMen: stronger morning erections · much better timing control · confidence restored · no dependence on pills · better intimacy and communication
   - "Nothing worked before, because nothing was fixing the actual cause. His story isn't rare." Button: "Find my root cause for ₹49"
   - Before/after image: "Illustrative image. Individual results vary."
8. **Programme (navy).** "A root-cause program for ED and PE. Not a pill. Not a quick fix…"
   - Built by: top sexologists (Dr. T.S.S. Rao, Dr. Anita Shyam and more) · clinical psychologists · trained performance coaches · medical advisors tracking your progress
   - Done privately, online, from home: root-cause assessment · personalised plan · behavioural, physical and psychological coaching · weekly tracking and adjustments · unlimited chat support · clinical care from a registered doctor, only if needed
   - Press: featured on *Bharat ke SuperFounders* (Amazon MX Player), as an SVG badge
9. **Comparison.** "Why RxMen works when quick fixes don't". Pills, Ayurveda and delay sprays compared with RxMen on 7 rows: finds the root cause · personalised plan · sexologist and coach together · works on mind and body · long-term approach · private and discreet (Sometimes vs Always) · measurable progress (✗ vs SHI score). Formula: "RxMen = science + psychology + training. A complete system built only for Indian men."
10. **Six-step plan.** "Inside your personalised plan". Steps 1 and 2 are on the ₹49 call; treatment begins only once the visitor chooses a plan.
    1. Private assessment call: 40 min with a men's health expert. Medical history, lifestyle patterns, erection, timing and arousal concerns, habits and routine review
    2. Root-cause mapping and your plan: which system pattern fits, plan explained
    3. Doctor consultation (with a sexologist): medical review, lab tests if needed (testosterone, vitamin D and B12, thyroid, diabetes, lipid profile), medication only if clinically needed
    4. Performance coaching: timing control, sensate focus, arousal control, pelvic floor strengthening, partner communication
    5. Weekly tracking and SHI score: measurable progress, plan adjustments, dedicated coach
    6. Unlimited support: chat with the clinical team any time
11. **Offer and bonuses.** "Free bonuses worth ₹4,000, included with your call"
    - Bonus 1: the exact Kegel routine for men (video guide), worth ₹3,000
    - Bonus 2: performance anxiety toolkit, worth ₹1,000
    - Bonus 3: relationship intimacy guide, free
    - Second booking slip and form (location: offer)
12. **45-day progress promise.** Follow the plan for 45 days. If there is no measurable improvement, the visitor can ask for a full refund of the plan fee. No arguments · No judgment · No awkward questions. "We take the risk. You take the improvement." Applies to the treatment plan, per the refund terms. Individual results vary.
13. **Reviews.** "What our users say". 4.9/5 from 1,200+ verified men.
    - 3 WhatsApp messages and 1 email in Hindi (exact text in the source; spelling is the users' own)
    - One WhatsApp message names "Amrit g", apparently a staff member
    - Audio story: "From healing to believing: our patient became an investor". Mr. K*, Mumbai, 40. 2024 patient, 2025 investor. File at `https://wellness.rxmen.in/audio.opus`
    - Video success story (poster `takla-sir-v2.webp`)
14. **FAQ.** "Real questions from real men", 10 questions: is it private · what the ₹49 includes · is medicine extra and what the full plan costs · who will I talk to · I've tried tablets and boosters · is this only pills · when will I see improvement · do I need a clinic · will my partner know · is this safe.
15. **Final CTA (navy).** "Ready to treat ED or PE from the root?" Book your completely private consultation today. Chips: 40,000+ Indian men · Doctor-led · Zero judgment. Slip and form with the button "Start my private consultation". Image of three men.
16. **Footer.** Brand description · medical disclaimer · contact@rxmen.com · Terms and conditions · Privacy policy · © 2026 RxMen.
17. **Sticky mobile bar and bottom sheet.** "₹49 ~~₹499~~ Private call + ₹4,000 bonus" with "Book my call". The sheet repeats the form.

### 2.5 Assets
CDN base: `https://d2hc0wiktu2du0.cloudfront.net/assets/wellness/new/`. Each asset has been downloaded and reviewed.

| File | What it is | Assessment for a premium redesign |
|---|---|---|
| `logo-blue-bg-ts.webp`, `rxmen-logo-ts.webp` | Royal-blue "RxMen" geometric sans wordmark, transparent background | Usable. A white version for navy sections is needed (a CSS filter works; a real SVG would be better) |
| `couple-rx-26.webp` (≈520×540) | Cut-out couple, foreheads touching, maroon and cream striped outfits | Warm and positive, but a cut-out with an AI or stock look and a low resolution. Warm maroon clashes with the blue palette. Usable only as an interim hero |
| `NokZokFamily.webp` (958×527) | Bedroom at night, the woman upset with arms crossed, the man reaching out. Warm lamp light | Cinematic and on-message for the story section, but warm-toned and somewhat AI-looking. Usable with care, perhaps with a cool grade |
| `trusted3men.webp` | Three smiling men, one giving a thumbs-up, under a gold "TRUSTED" badge | **Off-brand.** It reads as cheap stock and conflicts with "premium". Recommend replacing it, or at least cropping out the badge |
| `rxmen-before-after-mobile.webp` (358×216) | Before/after of the same man in a bedroom, with "Before RxMen" and "After RxMen" labels | Low resolution, generic. Fine as an illustrative image with its disclaimer; better if re-shot |
| `takla-sir-v2.webp` | Video poster: an older man in a white shirt, lapel mic, blue gradient | Unknown identity. Is he a doctor, a patient or a founder? Needed for captioning |
| `skleton-rx-v2.webp` | Explainer-video poster: glowing orange spine and skull on navy | Orange glow is off-palette, but it is a video thumbnail and can be framed |
| `brain-rx-v2`, `Blood+Flow`, `Nerves`, `Behavior.webp` (52 px) | Thin-line blue icons | Generic icon style. To be **replaced** by custom system illustrations, as the brief asks |
| `Timing+drops`, `Confidence+collapses.webp` | Small spot illustrations (only 2 of 3; "Erections weaken" is an inline SVG) | Inconsistent set. Replace |
| `capsulle.webp`, `gift-rx-v2.webp` | Small icons | Replace with system typography or illustration |
| `exe-shg-26.webp` | Bonus mock-up: video stack and a blue "Relationship Intimacy Guide" cover | Shows a real cover design exists. Ask for the full covers of all three bonuses |
| `testmonial_man_headshot.svg` | Generic avatar for Mr. K* | Placeholder-like. Keep as an anonymous avatar or replace it with a typographic monogram |
| `bharat-founders-rx-mastery-lap.svg` | Press badge | **1.2 MB SVG.** Needs optimising (export to WebP or a clean SVG) |
| `BKSF_sleep_wellness_mobile.svg` | Mobile press badge | Filename says "sleep_wellness". Confirm it is the right badge |
| `bedroommaster-v2.mp4` | Root-cause explainer video | Keep, click to load |
| `Success+Stories+_+Part+1+_+Qurex+Health.mp4` | Success-story video | The filename says **Qurex Health**. Confirm brand ownership and that it suits RxMen |
| WhatsApp icon (another CDN) | Shown in the phone field | Keep |

**Missing entirely:** doctor portraits and credentials, any editorial photography that matches the brief, brand guidelines, an SVG logo, full bonus covers, an OG image and a favicon.

### 2.6 Other file in the folder
- `new.html` (4.5 MB). A bundled page titled "RxMen ED & PE Landing Page" with embedded Plus Jakarta Sans fonts. Not part of this brief; its role is unknown (see Q1).

---

## 3. Claims needing verification

The design will show these prominently, so each one needs a source or sign-off.

| Claim | Where it appears | Risk |
|---|---|---|
| 40,000+ Indian men | Hero caption, trust strip, final CTA | Business stat |
| 4.9/5 from 1,200+ verified men | Hero, reviews | Rating platform? "Verified" how? |
| Programme designed under Dr. T.S.S. Rao. Specialists trained under him | Hero, FAQ, footer | Doctor credentials. Is there written permission to use his name? |
| Dr. Anita Shyam | Programme section | Same as above |
| Bonus values ₹3,000 + ₹1,000 + free = ₹4,000 | Offer | Commercial claim |
| Save 90% (₹49 vs ₹499) | Slips | Is ₹499 a real price that has been charged? |
| 45-day refund on the plan fee | Promise | Must match the actual refund terms |
| Featured on *Bharat ke SuperFounders* | Programme | Press claim |
| Arjun is a representative case | Case study | Already disclosed; keep the disclosure |
| Testimonials (WhatsApp, email, audio, video) | Reviews | Consent to publish? Should "Amrit g" stay? |
| Mapping root causes to the four systems (proposed, see 5.4) | New design | **Clinical review required.** The source lists systems and causes separately |

---

## 4. Reference study (what to borrow and what to avoid)

| Reference | Borrow | Avoid |
|---|---|---|
| **Hims** | Confident large typography, a lot of negative space, short declarative copy, product-style presentation, a calm conversion UI | Its exact layouts, its photography style and its colour palette |
| **Seed** | Science as visual storytelling, a recognisable illustration language, editorial figure captions, rich typographic hierarchy | Its specific illustrations and earthy palette |
| **Doctronic** | A clear "how it works" journey, plain-language clinical copy, honest pricing, FAQ-led objection handling | Generic card grids |

---

## 5. Proposed design direction (for approval)

### 5.1 Concept: "The Root-Cause Report"
The page reads like a **private clinical report written for one man**: a premium medical publication that turns into a personal care plan as he scrolls. Every section is a page of that report. Each part of the brief maps to it:
- **Clinical precision:** figure numbers ("Fig. 2: Four interconnected systems"), measured hairlines, tabular figures, a mono "chart" voice for data such as the SHI score, 40 minutes and ₹49.
- **Human warmth:** a serif voice for the human moments (the story, quotes, the "not your fault" turn), real patient words in their own language and spelling.
- **Editorial sophistication:** asymmetric magazine compositions, display type used as image, a varied section rhythm.

**The signature moment:** an interactive diagram of the four interconnected systems. Brain, Blood flow, Nerves and Behaviour are drawn as custom line illustrations around a centre, joined by animated connection lines. When one system is selected (scroll-driven on desktop, tabs on mobile), its links light up, the other systems dim and the root causes linked to it are highlighted. This shows visually, not just in text, that several systems contribute. "When even one breaks" then plays as a cascade: one node fails and timing, erections and confidence dim in turn.

### 5.2 Colour system
Built from the existing brand values (`#072179` brand navy and `#1C5BD9` action blue, both from the original CSS). **Exact hex values from brand guidelines should replace these if they exist.**

| Role | Hex | Use |
|---|---|---|
| Ink navy | `#0A1A4A` | Main text, dark sections |
| Brand navy | `#072179` | Deep sections, the signature diagram background |
| Royal (action) | `#1C5BD9` | CTAs, active states, key data. Used with discipline |
| Slate | `#47526F` | Secondary text (AA on white) |
| Periwinkle | `#B8C5F2` / soft `#E6EBFB` | Illustration fills, secondary backgrounds. Used sparingly |
| Cool white | `#F5F7FC` | Alternate section ground |
| Line | `#D5DDEE` | Hairlines |
| White | `#FFFFFF` | Primary ground |

The original's brass accent (`#B8913F`) is dropped, because the brief rules out warm decorative tones. Success green and error red are kept for form states only.

### 5.3 Typography (recommendation)
| Role | Typeface | Why |
|---|---|---|
| Display and UI | **Geist** (Google Fonts, variable 100 to 900) | Swiss neo-grotesk: precise, contemporary, clinical without being cold. Set large and tight (−0.03 to −0.045em) it carries "clinical bold" |
| Editorial voice | **Newsreader** (Google Fonts, optical sizes, italic) | A refined text serif used only for human moments: the story, pull quotes, patient words. This is the warmth layer |
| Data | **Geist Mono** | Figure labels, the SHI score, prices, step numbers, durations. The scientific notation layer, like a medical chart |

Rules: body 17 to 18 px with 1.55 leading and a 60ch measure. Display sizes range from 44 px (mobile) to about 120 px (desktop hero). Sentence case throughout. Tabular figures for prices and stats. The serif is never used just to italicise one word of a headline.
*Alternatives if the user prefers a warmer display face:* Switzer with Zodiak italic (Fontshare), or keeping the current Bricolage Grotesque for brand continuity.

### 5.4 Section-by-section plan
Each section uses a different layout family, so no two read alike.

| # | Section | Composition idea |
|---|---|---|
| 01 | **Hero** | Not a split screen. An oversized headline across about 8 columns, the human image in a tall arched or portrait frame bleeding off the right edge, and the **booking "assessment pass"** (an evolution of the original slip, with a perforated tear, price, 40 min and the bonus) overlapping the image's lower corner. The 3-step "what happens next" sits as a quiet ruler beneath. The message-match variants keep working |
| 02 | **Trust** | A typographic credentials ledger, not icon cards: large figures (40,000+ · 4.9/5 · weekly · 100% discreet) separated by hairlines, with the Dr. T.S.S. Rao attribution as a signed line |
| 03 | **Story** | A long-form magazine feature: narrow serif column, drop cap, "Bas itna hi?" as a large pull quote, and the "not your fault" turn as a full-width typographic moment. The bedroom photograph runs full-bleed with "You're not alone" as an overlaid caption panel. The struggles list is a "Does this sound familiar?" list with hairline rows |
| 04 | **Four systems** (signature) | A navy chapter with the interactive connected diagram (see 5.1). Custom illustrations: brain (neural paths), blood flow (a vessel cross-section), nerves (signal branching), behaviour (a circadian or habit loop). Then the cascade for "When even one breaks" |
| 05 | **Root causes** | A clinical index: the 9 causes as a numbered register with tags showing which system each relates to (**needs clinical sign-off**). "No single pill can address all of these root causes" as a single large statement. The explainer video is framed as "Fig. 3". Inline CTA |
| 06 | **Quick fixes vs RxMen** | Two "prescriptions" side by side, not a table: "Treats the moment" (muted, struck through) against "Treats the cause" (royal, active), row by row along a centre spine, with an animated toggle on mobile. Ends with the formula set as a typographic equation: *science + psychology + training* |
| 07 | **Expertise** | The care team as an editorial roster: sexologists (Dr. T.S.S. Rao, Dr. Anita Shyam and more), clinical psychologists, performance coaches, medical advisors, with the "done privately, from home" list. The Bharat ke SuperFounders feature sits as a press line. **Real portraits are needed to make this section strong; none are invented** |
| 08 | **Six-step programme** | A two-phase timeline. Phase A ("On your ₹49 call, steps 1 and 2") is a highlighted bracket with a duration chip. Then a visible **decision gate**: "You decide. No obligation." Phase B ("After you choose your plan, steps 3 to 6") follows. On desktop a sticky left column tracks the phase, and a progress line fills on scroll |
| 09 | **Arjun** | A "case file" layout: a patient chart header in the mono voice (age 31, presenting concerns), with "Tried" struck through on one side and "After RxMen" on the other. The illustrative image keeps its disclaimer. The privacy note stays prominent |
| 10 | **Bonuses** | Three resources shown as a designed edition (Vol. 01, 02, 03) with consistent covers in navy, royal and periwinkle, the value on each, and the booking pass alongside |
| 11 | **Patient experiences** | An editorial collage of the real formats, not identical cards: WhatsApp bubbles (brand-tinted), the Hindi email as a mail card, one featured large pull quote, the Mr. K* audio player (patient in 2024, investor in 2025) and the video story. The rating line sits above |
| 12 | **45-day promise** | A calm certificate-like composition: a large "45" with a 45-tick progress dial, the promise, the three "No" lines, and the conditions set clearly beneath (not hidden in fine print) |
| 13 | **FAQ** | Two columns: a sticky heading plus "Still unsure?" CTA on the left, an accordion with smooth height animation on the right. All 10 questions kept |
| 14 | **Final CTA and footer** | A navy closing chapter: a very large "Ready to treat ED or PE from the root?", chips, the booking pass. The footer carries the brand description, disclaimer, contact and legal links |
| — | **Mobile** | A persistent bottom booking bar (same logic as now: hidden while any form is on screen) and the bottom sheet. On a phone the systems diagram becomes a swipeable or tabbed sequence. Images get re-cropped for portrait |

### 5.5 Illustration direction
- One cohesive custom SVG system: 1.5 px line weight, navy and royal strokes, periwinkle fills, round caps, no gradients.
- Each illustration explains something: the brain shows anxiety and arousal pathways, blood flow shows vessel dilation, nerves show signal sensitivity, behaviour shows a habit or rhythm loop. They are drawn so they can animate (stroke draw-on, pulse along the connection lines).
- They replace all existing icon webps. No icon libraries as the main visual language, no 3D blobs, no cartoon style.

### 5.6 Photography direction
- Target: authentic Indian men aged 28 to 45, natural expressions, soft directional light, real environments (a home at morning light, a balcony, a workspace), considered wardrobe in neutrals and blues, so the palette agrees with the brand.
- Planned image roles, so compositions don't repeat: hero (a calm, confident man, or a couple in quiet connection), story (a candid interior scene), expertise (doctor portraits), case (an environmental portrait), final CTA (a hopeful, forward-looking portrait).
- Avoid: hospital stock, head-in-hands, suggestive imagery, cut-outs, badges, artificial-looking AI faces.
- **Current assets only partly meet this bar** (see 2.5). Until new photography arrives, the build uses the best existing images with careful framing, grading and cropping, and flags each one for replacement.

### 5.7 Motion
- One easing family (expo-out style) for everything. Big things move slower than small things.
- Line-mask typography reveals on section headings (once, not on every element), clip-path image entrances, stroke draw-on for illustrations, pulses along the system connections, a timeline progress fill, smooth accordion height, CTA hovers where the label slides and the arrow travels.
- At rest, the systems diagram keeps a slow signal pulse, paused when off screen.
- `prefers-reduced-motion`: no scrubbing or pulses, and all content fully visible.
- Animate only transform, opacity and clip-path. Performance budget: mobile LCP under 2.5 s, CLS under 0.05.

### 5.8 Conversion and UX rules
- Primary CTA wording stays **"Book my private call for ₹49"**. Secondary actions: "See how it works" (scrolls to the four systems) and "View the programme" (scrolls to the timeline).
- Every booking surface answers five questions: what am I paying for (a 40-min call plus the bonus pack), what happens after payment (a slot on WhatsApp), how the call works (audio-only, private), what happens on the call (steps 1 and 2), and do I have to buy (no; plan and cost explained first).
- Consent and 18+ line on every form. Phone validation logic unchanged.
- No fake success state: with an empty `leadEndpoint` the UI must say so in dev, not pretend to redirect.

---

## 6. Technical plan

- **Stack:** stay with a static single-page HTML/CSS/vanilla JS build, matching the existing project and paid-traffic speed needs. Options: (a) one self-contained `index.html`, or (b) `index.html` plus `/assets` (CSS, JS, SVG, optimised images). If the team works in React or Next.js, a componentised version is possible (see Q8).
- Keep exactly: `RX_CONFIG`, the GTM loader, variant switching, attribution capture, phone validation, the submit and redirect flow, all `dataLayer` events and their names, sheet and sticky logic, click-to-load media and audio player behaviour.
- Design tokens as CSS custom properties: colour, type scale, spacing, radius, easing.
- Accessibility: one H1, ordered headings, skip link, visible focus ring, AA contrast, a keyboard-operable systems diagram (tablist pattern), an accordion on `<details>`, an accessible dialog for the sheet.
- Performance: fonts self-hosted or preloaded with `display=swap`; images in WebP or AVIF with explicit dimensions; lazy loading below the fold; the 1.2 MB press SVG optimised; no heavy animation libraries unless they earn their place.
- Privacy: no remarketing or audience tags on this page; no PII in URLs; the phone number never goes into the redirect URL.
- QA before sign-off: 1440 and 390 screenshots, reduced-motion pass, keyboard pass, axe accessibility check, Lighthouse or Web Vitals, and the brief's Part 10 checklist.

---

## 7. Proposed changes to content structure (recommendations, copy unchanged)
1. Split the source's combined "programme" and "built by" block: the team goes to **Expertise (07)** and the services list joins the **programme timeline (08)**, so each section has one job.
2. Move the **comparison** to directly after root causes (problem, then why quick fixes fail, then our approach). This follows the brief's architecture.
3. Move the **45-day promise** to straight after the reviews, so reassurance follows proof.
4. Reduce full booking forms from 4 on-page forms plus the sheet to 3 (hero, offer, final) plus the sheet, with mid-page CTAs opening the sheet. Less repetition, same conversion coverage. *Optional; tracking locations are kept.*

---

## 8. Known gaps and risks
- **Booking does not work yet:** `leadEndpoint` and `fallbackRedirect` are empty.
- **Photography is the biggest quality limit.** No current image meets the Hims or Seed bar.
- No doctor portraits or verifiable credentials, so the Expertise section will be typographic until they are supplied.
- The success video's filename references Qurex Health.
- The press SVG is 1.2 MB.
- Testimonial consent and the staff name "Amrit g" need confirming.
- Mapping root causes to systems is an inference and needs clinical sign-off.

---

## 9. Discovery questions (please answer before the build)

**A. Scope and files**
1. What is `new.html` (4.5 MB, "RxMen ED & PE Landing Page")? Is it a previous redesign to learn from, to ignore, or the current live page?
2. Is there a live URL for the current page (the Masterypop form mentioned in the config) to check the real booking flow against?

**B. Brand identity** *(needed so the design extends the brand rather than inventing one)*
3. Do you have brand guidelines, an SVG logo and logo variants (white or reversed, a monogram or favicon)?
4. What are the exact brand hex values? Are `#072179` and `#1C5BD9` correct?
5. Are there brand fonts? If not, do you approve **Geist + Newsreader + Geist Mono** (5.3), or prefer to keep Bricolage Grotesque?

**C. People and credibility** *(the brief forbids invented credentials)*
6. Can you supply portraits, full names, qualifications and registration details for Dr. T.S.S. Rao, Dr. Anita Shyam and other clinicians? Do we have written permission to feature them?
7. Who is the man in `takla-sir-v2.webp` (the video poster)? A doctor, a patient or a founder?
8. Can "Amrit g" stay in the testimonial, and do we have consent for every testimonial, the audio and the video?

**D. Imagery**
9. Can you commission or supply new photography in the direction in 5.6? If not, may I source licensed stock as **marked placeholders**, or must the build use only existing assets?
10. Can existing images be dropped or replaced (especially `trusted3men.webp` with the "TRUSTED" badge, and the couple cut-out)?
11. Do you have the full cover designs for all three bonuses, or should I design them?
12. Is the Qurex Health success-story video approved for RxMen use?

**E. Claims and offer** *(each is shown prominently)*
13. Which of these are verified, and what is the source for each: 40,000+ men · 4.9/5 from 1,200+ verified · bonus values · the ₹499 reference price · the Bharat ke SuperFounders feature?
14. Do the 45-day promise wording and conditions match the published refund terms? Is there a link to them?
15. May the root causes be visually linked to the four systems (5.4, section 05)? If so, who signs off the mapping clinically?

**F. Booking and integrations**
16. What is the lead API endpoint, its request format and its response? Which payment gateway is behind it (Razorpay, Cashfree, other)?
17. After payment, is the WhatsApp booking automated (an API template) or handled manually? What exactly should the page promise about timing ("slot within X hours")?
18. Should the page offer a "Chat on WhatsApp" secondary action, or keep everything going through the ₹49 flow?
19. Are both GTM containers still correct, and has someone reviewed them for health-policy compliance?

**G. Delivery**
20. Target stack: keep single-file static HTML (recommended for ad landing pages), split into HTML plus an assets folder, or React or Next.js? Where will it be hosted?
21. Should the `?v=ed|pe|tried` message-match variants stay exactly as written? Are more variants planned?
22. Are Hindi or Hinglish versions planned (the page already mixes in "Sharm ki baat nahi, ilaaj ki baat hai")?
23. Approve or adjust the concept ("The Root-Cause Report"), the section order changes in section 7, and the signature four-systems interaction.

---

## 10. Quality gate (from the brief, Part 10)
Before sign-off, check every point: Hims-level sophistication · Seed-level storytelling depth · Doctronic-level clarity · a distinct RxMen identity · a separate purpose for each section · balance · exceptional typography · art-directed imagery · clear medical concepts · natural, trustworthy conversion · equally strong mobile · no generic AI patterns · every claim grounded in supplied content · no broken interactions or missing assets.
