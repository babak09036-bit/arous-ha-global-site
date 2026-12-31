# Arousha Global — bilingual website

Bespoke crystal-glass marketing site for **Arousha Global**: commodity trading from Iran and Türkiye
(bitumen, base oils, polymers, food staples, metals, natural stone and general cargo).

- **English (LTR):** [`index.html`](index.html)
- **Persian (RTL):** [`fa.html`](fa.html)

## Live

- English: <https://babak09036-bit.github.io/arous-ha-global-site/>
- Persian (RTL): <https://babak09036-bit.github.io/arous-ha-global-site/fa.html>

Static HTML + CSS + JavaScript with GSAP 3.12.5 and ScrollTrigger vendored locally — no build step,
no CDN, no framework. Fonts: Cinzel, Montserrat, Vazirmatn.

## Structure

```
index.html            English page
fa.html               Persian page (dir="rtl", Vazirmatn)
assets/css/style.css  Design system (pearl canvas, champagne gold, frosted glass) + responsive rules
assets/js/main.js     Motion layer: hero intro, word-by-word titles, staggered reveals, counters,
                      marquee, parallax, orbit map, header state, mobile menu
assets/vendor/        gsap.min.js, ScrollTrigger.min.js
assets/img/           photography + logo marks
arousha-global-ui.figcraft   Source design file (Figma-like, opened in FigCraft)
```

## Content

All copy (English + Persian) lives in the generator outside this repo
(`~/.capy/work/arousha/site/content.js`) and is rendered by `build.js`.

## Running locally

Any static server works, for example:

```bash
npx serve .
# or with XAMPP: http://localhost/arousha-global/
```

## Motion

The hero runs a staged timeline (background zoom-out, masked headline lines, sub, CTAs, stat chip,
shipment slab, progress fill). Below the fold, section titles rise word by word from a mask and
cards/grouped tiles reveal with a blur + rise + scale and a per-card stagger. ScrollTrigger drives
parallax on the hero, refinery silhouette, office band, quote banner, aurora orbs and the orbit map
drawing for Tehran, Ankara and Antalya. Animations intentionally run regardless of the OS
reduce-motion preference, because the client asked for them explicitly.
