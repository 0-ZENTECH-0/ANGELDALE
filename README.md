# Angel Dale Pre-Primary School — Website

Static website for **angeldaleschool.com** (GitHub Pages, custom domain via `CNAME`).
No framework at runtime: plain HTML/CSS/JS generated from a single-source build, so
nav, footer, SEO meta and contact details cannot drift between pages.

## Quick start

```bash
npm install        # installs sharp (image pipeline only; not needed to serve)
npm run build      # pages -> index.html, insights.html, ... + css/style.css + sitemap/robots
npm run dev        # local server on http://localhost:8080 (or: node server.js 8093)
npm run check      # links/anchors/ids/assets/payload checks (must pass)
```

Deploy = push the generated HTML/CSS/JS/images/sitemap/robots to GitHub Pages (repo root).
**Never edit the generated root `*.html` files or `css/style.css` directly** — edit `src/` and rebuild.

## How it works

| Piece | Where |
| --- | --- |
| Canonical facts (phones, emails, hours, address, programs, gallery, map URLs) | `src/site-data.mjs` — the ONE place to edit contact data |
| Page content fragments | `src/pages/*.body.html` |
| Generator (head/nav/footer/lightbox/sitemap/robots/training redirect/CSS bundle) | `scripts/build.mjs` |
| Source styles | `src/styles/01-foundation.css` … `07-responsive.css` |
| Generated stylesheet | `css/style.css` — built from the seven source fragments, never edit directly |
| Behaviour (theme, menu, explorer, scrollspy, scrollytelling, gallery, form) | `js/script.js` |
| Self-hosted fonts | `css/fonts.css` + `fonts/*.woff2` |
| Optimized images (AVIF/WebP/JPEG) | `images/optimized/` — generated, see below |
| Original camera photos | `originals/` — **gitignored, local only** (see warning below) |
| Local dev server | `server.js` (zero-dependency, not used in production) |

### CSS source order

`npm run build` concatenates these fragments in order into `css/style.css`:

1. `01-foundation.css` — design tokens, light/dark themes, reset, typography, utilities, motion/reduced-motion.
2. `02-chrome.css` — progress bar, fixed pill header + scrolled backdrop, mobile menu, floating WhatsApp, footer, lightbox, tone aliases.
3. `03-home.css` — home hero, about, stats, program explorer, activities bento, gallery preview, closing CTA.
4. `04-pages.css` — inner page heroes, program rail/chapters, program explorer, activities pillars/scrollytelling/week rail/FAQ.
5. `05-gallery-contact.css` — gallery filters/masonry, contact card, enquiry form, visit map, FAQ, legal TOC/prose.
6. `06-legal-404.css` — legal page accents and 404 page styles.
7. `07-responsive.css` — breakpoints (`1180`, `980`, `900`, `820`, `760`, `640`, `480`, `380`), touch rules, and print styles.

Keep responsive overrides in `07-responsive.css`; avoid reintroducing a second competing responsive file.

### Pages / URLs (unchanged public URLs)

`index.html` · `insights.html` (Programs) · `activities.html` · `gallery.html` ·
`contact.html` · `privacy.html` · `404.html` ·
`training.html` → redirects to home (page was orphaned with placeholder data).

### Canonical contact facts (owner-confirmed 2026-12-23)

- Address: BF-25, Vivekananda Sarani, Hanapara, Kestopur, Kolkata 700102
- Phones: +91 79807 37442 · +91 98307 93304 (WhatsApp = 79807 37442)
- Emails: angeldaleschool@gmail.com · hello@angeldalepreschool.com (both shown)
- Hours: School Mon–Sat 10:00 AM–2:00 PM · Office Mon–Sat 9:30 AM–2:30 PM
- Programs: Playgroup (2–3) · Lower Nursery (3–4) · Upper Nursery (4–5) · KG (5–6) · Class 1 (6–7) · Class 2 (7+)

### Interactions and behaviour (`js/script.js`)

- **Header / progress** — `.site-header` gains `.scrolled` after scrolling; a full-width backdrop behind the pill header hides passing page content. The top progress bar advances with scroll.
- **Theme** — light/dark toggle persists in `localStorage` under `ad-theme`; defaults to the system colour scheme. All theme colours are CSS custom properties.
- **Mobile menu** — opens with `aria-expanded`/`aria-hidden` updates, marks the background `inert`, traps focus, closes on Escape or desktop resize, and restores focus to the toggle.
- **Reveal / counters** — sections and counters animate in when visible. Under `prefers-reduced-motion: reduce`, reveals and final counter values appear immediately.
- **Program explorer** — six accessible tabs/panels on the Programs page; Arrow/Home/End keyboard navigation and roving focus.
- **Scrollspy** — Programs page rail (desktop and mobile horizontal rail) and Privacy page TOC highlight the current section and scroll the active rail item into view.
- **Activities scrollytelling** — five activity steps sync the sticky visual, tone, counter, icon and frame tag. At `≤900px` the visual sits above the steps; inactive steps fade out so previous-card text does not peek under the sticky visual.
- **Gallery** — 20 photos across five filters (`All`, `Annual Day`, `Rath Yatra`, `Rabindra Jayanti`, `School Events`). The lightbox supports keyboard arrows, Escape, focus trapping/return, filtered navigation and backdrop click close.
- **Contact form** — validates required fields with inline errors and an error summary, then hands off to the visitor's email app or WhatsApp; it never fakes a server send. Query params `?intent=admission|visit` and `?program=<name>` adjust the message/selection. Details below.
- **Back to top / floating WhatsApp** — smooth scroll (disabled under reduced motion) and canonical WhatsApp link.

### Contact form

The site is static and has no form backend key, so the form honestly hands off:

- **Email** — builds a `mailto:` to `angeldaleschool@gmail.com` with `hello@angeldalepreschool.com` in `cc`, including the entered enquiry and chosen intent/program.
- **WhatsApp** — opens `wa.me/917980737442` with the enquiry prefilled, in a new tab with `noopener`.
- **No fake success** — the success status explains that the visitor must still press Send in their email app or Tap send in WhatsApp. Nothing is sent until they do.
- **Validation** — required name, phone, child's age group, program and message; optional email is validated when filled; errors are announced and linked from the summary.

To switch to a real endpoint later (Web3Forms/Formspree): add the key in `src/pages/contact.body.html`
and POST from `initContactForm()` in `js/script.js`; keep the validation/ARIA code and honest status messaging.

### Images

```bash
npm run optimize:images   # originals/ -> images/optimized/<slug>-<width>.{avif,webp,jpg}
npm run fonts             # re-download self-hosted fonts (rarely needed)
```

Slug map (source → optimized name) lives in `scripts/optimize-images.mjs`.
Rules: no served image over 300 KB, every `<img>` has `srcset` + `width`/`height`,
hero is eager (`fetchpriority="high"`), everything else lazy.

> **Masters warning:** original camera files were moved out of git into the
> gitignored `originals/` folder on the dev machine. Git history still contains
> the old 300 MB+ blobs (a history purge needs explicit owner approval —
> `git filter-repo` + force-push). Back up `originals/` somewhere safe; it is
> NOT in git anymore.

## Verified results (2026-12-25, local)

- `npm run build` — built all pages, `css/style.css` from seven source fragments, `sitemap.xml`, `robots.txt`.
- `npm run check` — all pass (no duplicate IDs, all links/anchors/assets resolve, no placeholder data or external font/icon requests).
- `node --check js/script.js` — passes.
- Headless Chrome QA at `390`, `768`, `1440`: all 21 page/viewport smoke combinations pass with zero console errors, broken images, or horizontal overflow.
- Interaction QA passes: theme persistence, header/progress, mobile menu focus trap/inert/Escape, explorer keyboard tabs, program/legal scrollspy, activities scrollytelling (desktop + mobile), gallery filters/lightbox focus management, full contact-form validation/mailto/WhatsApp handoff, and reduced-motion behaviour.
- Image pipeline: 218 optimized files, 12.77 MB total; largest file 197 KB (`rath-yatra-05-1200.webp`); gallery worst-case ≈1.4 MB if every photo is loaded.
- Visual review covered light/dark themes at mobile/tablet/desktop, including bento cards, activity scrollytelling, program rail, FAQ, enquiry card, visit map and legal pages.
- Earlier local Lighthouse audit (2026-12-23): Home mobile 100/100/100/100, Gallery mobile 99 performance, Home desktop 100s; rerun after content/visual edits before launch.

## Owner TODOs (next content pass)

1. Replace the Abacus SVG illustration (`images/optimized/activity-abacus.svg`) with a real photo.
2. Confirm gallery event groupings/captions per photo (`src/site-data.mjs` → `GALLERY`).
3. Confirm hero stats (200+ kids, 10+ teachers, 5.0 rating) — 8 yrs updated to 9 (since 2017).
4. Add real Facebook/Instagram/YouTube URLs in `scripts/build.mjs` footer if wanted (currently only WhatsApp/phone icons — no dead `#` links).
5. Decide on git-history purge for the old 300 MB of originals (see warning above).
6. Decide merge of `fix/performance-responsive-overhaul` → `main` and confirm GitHub Pages source branch.
7. Rerun Lighthouse and a final content/accessibility pass once owner content decisions are made.

Defect background and historical audit: `WEBSITE-DEFECTS-AND-FIX-GUIDE.txt`.
