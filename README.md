# Angel Dale Pre-Primary School — Website

Static website for **angeldaleschool.com** (GitHub Pages, custom domain via `CNAME`).
No framework at runtime: plain HTML/CSS/JS generated from a single-source build, so
nav, footer, SEO meta and contact details can never drift between pages.

## Quick start

```bash
npm install        # installs sharp (image pipeline only; not needed to serve)
npm run build      # templates -> index.html, insights.html, ... (repo root)
npm run dev        # local server on http://localhost:8080
npm run check      # links/anchors/ids/assets/payload checks (must pass)
```

Deploy = push the generated HTML/CSS/JS/images to GitHub Pages (repo root).
**Never edit the generated root `*.html` files directly** — edit `src/` and rebuild.

## How it works

| Piece | Where |
| --- | --- |
| Canonical facts (phones, emails, hours, address, programs, gallery) | `src/site-data.mjs` — the ONE place to edit contact data |
| Page content fragments | `src/pages/*.body.html` |
| Generator (head/nav/footer/lightbox/sitemap/robots/training redirect) | `scripts/build.mjs` |
| Design system | `css/style.css` (+ self-hosted `css/fonts.css` + `fonts/*.woff2`) |
| Behaviour (menu, lightbox, filters, form) | `js/script.js` |
| Optimized images (AVIF/WebP/JPEG) | `images/optimized/` — generated, see below |
| Original camera photos | `originals/` — **gitignored, local only** (see warning below) |
| Local dev server | `server.js` (zero-dependency, not used in production) |

### Pages / URLs (unchanged public URLs)

`index.html` · `insights.html` (Programs) · `activities.html` · `gallery.html` ·
`contact.html` · `privacy.html` (new) · `404.html` (new) ·
`training.html` → redirects to home (page was orphaned with placeholder data).

### Canonical contact facts (owner-confirmed 2026-12-23)

- Address: BF-25, Vivekananda Sarani, Hanapara, Kestopur, Kolkata 700102
- Phones: +91 79807 37442 · +91 98307 93304 (WhatsApp = 79807 37442)
- Emails: angeldaleschool@gmail.com · hello@angeldalepreschool.com (both shown)
- Hours: School Mon–Sat 10:00 AM–2:00 PM · Office Mon–Sat 9:30 AM–2:30 PM
- Programs: Playgroup (2–3) · Lower Nursery (3–4) · Upper Nursery (4–5) · KG (5–6) · Class 1 (6–7) · Class 2 (7+)

### Images

```bash
npm run optimize:images   # originals/ -> images/optimized/<slug>-<width>.{avif,webp,jpg}
npm run fonts             # re-download self-hosted fonts (rarely needed)
```

Slug map (source → optimized name) lives in `scripts/optimize-images.mjs`.
Rules: no served image over 300 KB, every `<img>` has `srcset` + `width`/`height`,
hero is eager (`fetchpriority="high"`), everything else lazy.

> ⚠️ **Masters warning:** original camera files were moved out of git into the
> gitignored `originals/` folder on the dev machine. Git history still contains
> the old 300 MB+ blobs (a history purge needs explicit owner approval —
> `git filter-repo` + force-push). Back up `originals/` somewhere safe; it is
> NOT in git anymore.

### Contact form

The site is static and has no form backend key, so the form honestly hands off
to the visitor's email app (`mailto:` to angeldaleschool@gmail.com, cc
hello@angeldalepreschool.com) — it never fakes a "sent" state. To switch to a
real endpoint later (Web3Forms/Formspree): add the key in `src/pages/contact.body.html`
and POST in `initContactForm()` in `js/script.js`; keep the validation/ARIA code.

## Verified results (2026-12-23, local)

- `npm run check` — all pass (ids, anchors, assets, no placeholder data)
- `html-validate` — 0 errors on all pages
- Browser test (Chrome, 320/390/768/1280px × 6 pages): zero horizontal overflow,
  zero console errors; menu/lightbox/filters/form keyboard-verified
- Lighthouse (localhost): Home mobile **100/100/100/100**, LCP 1.2s, CLS 0.007 ·
  Gallery mobile **99 perf**, LCP 2.0s · Home desktop **100s**, LCP 0.4s
- Images: gallery page ≈1.4 MB worst-case (was 223 MB); largest file 197 KB

## Owner TODOs (next content pass)

1. Replace the Abacus SVG illustration (`images/optimized/activity-abacus.svg`) with a real photo.
2. Confirm gallery event groupings/captions per photo (`src/site-data.mjs` → `GALLERY`).
3. Confirm hero stats (200+ kids, 10+ teachers, 5.0 rating) — 8 yrs updated to 9 (since 2017).
4. Add real Facebook/Instagram/YouTube URLs in `scripts/build.mjs` footer if wanted (currently only WhatsApp/phone icons — no dead `#` links).
5. Decide on git-history purge for the old 300 MB of originals (see warning above).
6. Decide merge of `fix/performance-responsive-overhaul` → `main` and confirm GitHub Pages source branch.

Defect background: `WEBSITE-DEFECTS-AND-FIX-GUIDE.txt`.
