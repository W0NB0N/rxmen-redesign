# RxMen redesign

A landing page redesign for RxMen (doctor-led ED and PE care). It keeps the original copy, forms and tracking. There are no images: every visual is typography or inline SVG.

**Concept, "the root line":** the moment sits on the surface and the cause grows underneath. A surface line with roots drawn by scroll carries the page. The signature is a pinned four-systems root map (brain, blood flow, nerves, behaviour).

## Run

Serve the `site/` folder with any static server:

```bash
npx serve site
```

## Stack

- Static HTML, CSS and JS in `site/`.
- GSAP 3.13 (ScrollTrigger, SplitText) and Lenis are self-hosted in `site/vendor/`.
- Geist, Geist Mono and Newsreader are self-hosted as woff2 in `site/fonts/`.
- `RX_CONFIG`, form validation, the sticky bar and sheet, media and the dataLayer events are kept from the original page.
- With reduced motion, or if the scripts fail to load, all content still shows.

## Docs

- `DESIGN.md`: concept, art direction, composition plan, decisions and QA status.
- `CONTEXT.md`: the brief, a source inventory, and the claims that need checking.
