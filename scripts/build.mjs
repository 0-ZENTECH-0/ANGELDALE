// ============================================================
// Angel Dale static site generator (zero runtime dependencies).
// Edit src/site-data.mjs + src/pages/*.body.html, then: npm run build
// Output: plain HTML in repo root (GitHub Pages serves it as-is).
// ============================================================
import { readFileSync, writeFileSync, readdirSync, mkdirSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SITE, PROGRAMS, ACTIVITIES, DAYS, GALLERY, GALLERY_FILTERS, HOME_PREVIEW, LEGAL, wa, WA_MESSAGES } from '../src/site-data.mjs';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const OPT = 'images/optimized';
const YEAR = new Date().getFullYear();
const LASTMOD = new Date().toISOString().slice(0, 10);
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const pad = (n) => String(n).padStart(2, '0');

// ---------- icons (Phosphor Regular, inlined as a sprite) ----------
const ICON_DIR = path.join(root, 'node_modules', '@phosphor-icons', 'core', 'assets', 'regular');
function icon(name, cls = '') {
  return `<svg class="icon${cls ? ' ' + cls : ''}" aria-hidden="true" focusable="false"><use href="#i-${name}"></use></svg>`;
}
function makeSprite(html) {
  const used = [...new Set([...html.matchAll(/#i-([a-z0-9-]+)/g)].map((m) => m[1]))].sort();
  const missing = used.filter((n) => !existsSync(path.join(ICON_DIR, `${n}.svg`)));
  if (missing.length) throw new Error(`Missing Phosphor icons: ${missing.join(', ')}`);
  const symbols = used.map((n) => {
    const raw = readFileSync(path.join(ICON_DIR, `${n}.svg`), 'utf8');
    const inner = raw
      .replace(/<\?xml[^>]*\?>/g, '')
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/^[\s\S]*?<svg[^>]*>/, '')
      .replace(/<\/svg>\s*$/, '')
      .trim();
    return `<symbol id="i-${n}" viewBox="0 0 256 256">${inner}</symbol>`;
  }).join('');
  return `<svg class="icon-sprite" aria-hidden="true" width="0" height="0" focusable="false" style="position:absolute;width:0;height:0;overflow:hidden">${symbols}</svg>`;
}

// ---------- picture helpers ----------
function srcset(slug, widths, ext) {
  return widths.map((w) => `${OPT}/${slug}-${w}.${ext} ${w}w`).join(', ');
}
/** Standard responsive <picture>: AVIF + WebP sources, JPEG <img> fallback. */
function pic({ slug, widths, sizes, alt, cls = '', w, h, lazy = true, priority = false }) {
  const max = widths[widths.length - 1];
  const attrs = [
    `src="${OPT}/${slug}-${max}.jpg"`,
    `srcset="${srcset(slug, widths, 'jpg')}"`,
    `sizes="${sizes}"`, `width="${w}"`, `height="${h}"`, `alt="${esc(alt)}"`,
    cls ? `class="${cls}"` : '',
    lazy ? 'loading="lazy" decoding="async"' : 'decoding="async"',
    priority ? 'fetchpriority="high"' : '',
  ].filter(Boolean).join(' ');
  return `<picture><source type="image/avif" srcset="${srcset(slug, widths, 'avif')}" sizes="${sizes}"><source type="image/webp" srcset="${srcset(slug, widths, 'webp')}" sizes="${sizes}"><img ${attrs}></picture>`;
}
function heroPicture() {
  const sizes = '(max-width: 820px) 92vw, 46vw';
  return `<picture class="hero-pic">`
    + `<source type="image/avif" media="(max-width: 820px)" srcset="${srcset('hero-mobile', [480, 720], 'avif')}" sizes="${sizes}">`
    + `<source type="image/webp" media="(max-width: 820px)" srcset="${srcset('hero-mobile', [480, 720], 'webp')}" sizes="${sizes}">`
    + `<source type="image/avif" srcset="${srcset('hero-desktop', [600, 900, 1200], 'avif')}" sizes="${sizes}">`
    + `<source type="image/webp" srcset="${srcset('hero-desktop', [600, 900, 1200], 'webp')}" sizes="${sizes}">`
    + `<img src="${OPT}/hero-desktop-1200.jpg" srcset="${srcset('hero-desktop', [600, 900, 1200], 'jpg')}" sizes="${sizes}" width="1200" height="857" alt="Children sharing a joyful moment together at Angel Dale" class="hero-img" fetchpriority="high" decoding="async">`
    + `</picture>`;
}
function programPicture(p, sizes) {
  const widths = p.imgWidths;
  const max = widths[widths.length - 1];
  let h = max;
  if (p.img === 'preview-play') h = Math.round(max * 9 / 16);
  else if (p.img === 'about-classroom') h = Math.round(max * 2 / 3);
  return pic({ slug: p.img, widths, sizes, alt: p.imgAlt, w: max, h });
}
function activityImage(a, sizes) {
  if (a.img.type === 'svg') {
    return `<img src="${a.img.src}" width="${a.img.width}" height="${a.img.height}" alt="${esc(a.img.alt)}" loading="lazy" decoding="async">`;
  }
  const max = a.img.widths[a.img.widths.length - 1];
  return pic({ slug: a.img.slug, widths: a.img.widths, sizes, alt: a.img.alt, w: max, h: max });
}
function homePhotos() {
  return {
    floatArt: `<figure class="hero__float hero__float--art reveal delay-4">${pic({ slug: 'activity-art-craft', widths: [600, 900], sizes: '150px', alt: 'Children painting and making crafts together around a table', w: 600, h: 600 })}<figcaption>${icon('palette')}<span>Little makers</span></figcaption></figure>`,
    aboutMain: pic({ slug: 'about-classroom', widths: [600, 900, 1200], sizes: '(max-width: 900px) 92vw, 540px', alt: 'Teachers, mothers and children celebrating together on stage at Angel Dale', w: 900, h: 600 }),
    aboutSub: pic({ slug: 'activity-storytelling', widths: [600, 900], sizes: '210px', alt: 'A teacher reading a picture book to a small group of children', w: 600, h: 600 }),
  };
}
function contactQuickActions() {
  return `<div class="contact-quick reveal">
    <a class="quick-card tone-rose" href="${SITE.phones[0].href}"><span class="quick-card__icon">${icon('phone')}</span><span><small>Call us</small><strong>${SITE.phones[0].display}</strong></span>${icon('arrow-up-right')}</a>
    <a class="quick-card tone-mint" href="${wa(WA_MESSAGES.question)}" target="_blank" rel="noopener"><span class="quick-card__icon">${icon('whatsapp-logo')}</span><span><small>WhatsApp</small><strong>Quick questions, quick replies</strong></span>${icon('arrow-up-right')}</a>
    <a class="quick-card tone-butter" href="mailto:${SITE.emails[0].address}"><span class="quick-card__icon">${icon('envelope-simple')}</span><span><small>Email</small><strong>${SITE.emails[0].address}</strong></span>${icon('arrow-up-right')}</a>
  </div>`;
}

// ---------- brand marks ----------
const LOGO_SVG = `<svg class="brand-logo" viewBox="0 0 64 64" aria-hidden="true" focusable="false"><rect width="64" height="64" rx="19" fill="#E57399"/><g fill="#FFF8F6"><ellipse cx="32" cy="19" rx="6.2" ry="9.8"/><ellipse cx="32" cy="19" rx="6.2" ry="9.8" transform="rotate(45 32 32)"/><ellipse cx="32" cy="19" rx="6.2" ry="9.8" transform="rotate(90 32 32)"/><ellipse cx="32" cy="19" rx="6.2" ry="9.8" transform="rotate(135 32 32)"/><ellipse cx="32" cy="19" rx="6.2" ry="9.8" transform="rotate(180 32 32)"/><ellipse cx="32" cy="19" rx="6.2" ry="9.8" transform="rotate(225 32 32)"/><ellipse cx="32" cy="19" rx="6.2" ry="9.8" transform="rotate(270 32 32)"/><ellipse cx="32" cy="19" rx="6.2" ry="9.8" transform="rotate(315 32 32)"/></g><circle cx="32" cy="32" r="7.2" fill="#FFB629"/></svg>`;

function seal() {
  return `<div class="hero-seal" role="img" aria-label="Admissions open for ${SITE.admissionsYear}">
  <svg class="hero-seal__ring" viewBox="0 0 200 200" aria-hidden="true" focusable="false">
    <defs><path id="seal-path" d="M100,100 m-76,0 a76,76 0 1,1 152,0 a76,76 0 1,1 -152,0"/></defs>
    <circle cx="100" cy="100" r="99" fill="#FFD54F"/>
    <circle cx="100" cy="100" r="89" fill="none" stroke="#5E1B37" stroke-opacity=".22" stroke-width="1.4" stroke-dasharray="1.5 6" stroke-linecap="round"/>
    <text class="hero-seal__text"><textPath href="#seal-path" startOffset="0">ADMISSIONS OPEN · ${SITE.admissionsYear} · ANGEL DALE · </textPath></text>
  </svg>
  <span class="hero-seal__core" aria-hidden="true">
    <svg viewBox="0 0 64 64" class="hero-seal__flower"><g fill="#C2185B"><ellipse cx="32" cy="19" rx="5.6" ry="9"/><ellipse cx="32" cy="19" rx="5.6" ry="9" transform="rotate(45 32 32)"/><ellipse cx="32" cy="19" rx="5.6" ry="9" transform="rotate(90 32 32)"/><ellipse cx="32" cy="19" rx="5.6" ry="9" transform="rotate(135 32 32)"/><ellipse cx="32" cy="19" rx="5.6" ry="9" transform="rotate(180 32 32)"/><ellipse cx="32" cy="19" rx="5.6" ry="9" transform="rotate(225 32 32)"/><ellipse cx="32" cy="19" rx="5.6" ry="9" transform="rotate(270 32 32)"/><ellipse cx="32" cy="19" rx="5.6" ry="9" transform="rotate(315 32 32)"/></g><circle cx="32" cy="32" r="6.6" fill="#F48FB1"/></svg>
    <span>Since ${SITE.since}</span>
  </span>
</div>`;
}

// ---------- chrome ----------
const NAV_LINKS = [
  ['index.html', 'Home', '01'],
  ['insights.html', 'Programs', '02'],
  ['activities.html', 'Activities', '03'],
  ['gallery.html', 'Gallery', '04'],
  ['contact.html', 'Contact', '05'],
];

function brand(href = 'index.html', extra = '') {
  return `<a href="${href}" class="brand${extra ? ' ' + extra : ''}" aria-label="${SITE.name} — home">
  <span class="brand__mark">${LOGO_SVG}</span>
  <span class="brand__text"><span class="brand__name">Angel Dale</span><span class="brand__tag">Pre-Primary School</span></span>
</a>`;
}

function header(active) {
  const links = NAV_LINKS.map(([href, label]) =>
    `<li><a href="${href}" class="nav-link${href === active ? ' is-active' : ''}"${href === active ? ' aria-current="page"' : ''}>${label}</a></li>`).join('\n      ');
  return `<header class="site-header" id="site-header">
  <div class="header-shell">
    ${brand()}
    <nav class="primary-nav" aria-label="Primary">
      <ul class="nav-list">
      ${links}
      </ul>
    </nav>
    <div class="header-actions">
      <button type="button" class="icon-btn theme-toggle" id="theme-toggle" aria-label="Switch to dark theme">
        <span class="theme-toggle__sun">${icon('sun')}</span>
        <span class="theme-toggle__moon">${icon('moon')}</span>
      </button>
      <a href="contact.html?intent=admission" class="btn btn-primary btn-sm header-cta"><span>Start admission</span>${icon('arrow-up-right')}</a>
      <button type="button" class="menu-toggle" id="menu-toggle" aria-label="Open menu" aria-expanded="false" aria-controls="mobile-menu"><span></span><span></span></button>
    </div>
  </div>
</header>`;
}

function mobileMenu() {
  const links = NAV_LINKS.map(([href, label, num], i) =>
    `<li style="--i:${i}"><a href="${href}" class="mobile-nav__link${href === navActive ? ' is-active' : ''}"${href === navActive ? ' aria-current="page"' : ''}><span class="mobile-nav__num">${num}</span><span class="mobile-nav__label">${label}</span>${icon('arrow-up-right')}</a></li>`).join('\n      ');
  return `<div class="mobile-menu" id="mobile-menu" aria-hidden="true" inert>
  <div class="mobile-menu__inner">
    <div class="mobile-menu__top">
      ${brand('index.html', 'brand--menu')}
      <button type="button" class="icon-btn mobile-menu__close" id="menu-close" aria-label="Close menu">${icon('x')}</button>
    </div>
    <nav class="mobile-nav" aria-label="Mobile">
      <ul class="mobile-nav__list">
      ${links}
      </ul>
    </nav>
    <div class="mobile-menu__foot">
      <p class="mobile-menu__eyebrow">Admissions open · ${SITE.admissionsYear}</p>
      <p class="mobile-menu__note">Ages 2–7 · Playgroup to Class 2<br>Kestopur, Kolkata</p>
      <div class="mobile-menu__actions">
        <a href="contact.html?intent=visit" class="btn btn-sun">${icon('calendar-blank')} Plan a visit</a>
        <a href="${wa(WA_MESSAGES.admissions)}" target="_blank" rel="noopener" class="btn btn-outline-light">${icon('whatsapp-logo')} WhatsApp us</a>
      </div>
    </div>
  </div>
</div>`;
}

function footer() {
  const explore = [['index.html', 'Home'], ['insights.html', 'Programs'], ['activities.html', 'Activities'], ['gallery.html', 'Gallery'], ['contact.html', 'Contact']];
  const programLinks = PROGRAMS.map((p) => `<li><a href="insights.html#${p.id}">${p.name}<span>${p.ageShort} yrs</span></a></li>`).join('');
  const phones = SITE.phones.map((p) => `<a href="${p.href}">${p.display}</a>`).join('<span class="footer-sep" aria-hidden="true">·</span>');
  const emails = SITE.emails.map((e) => `<a href="mailto:${e.address}">${e.address}</a>`).join('<br>');
  return `<footer class="site-footer">
  <div class="container footer-top">
    <div class="footer-brand">
      ${brand('index.html', 'brand--footer')}
      <p class="footer-pitch">A warm, joyful place for little learners to wonder, try, make friends and grow — one playful day at a time.</p>
      <div class="footer-pills"><span>${icon('flower')} Since ${SITE.since}</span><span>${icon('heart')} Ages 2–7</span><span>${icon('map-pin')} Kestopur</span></div>
    </div>
    <nav class="footer-col" aria-label="Explore">
      <h2>Explore</h2>
      <ul class="footer-links">${explore.map(([h, l]) => `<li><a href="${h}">${l}</a></li>`).join('')}</ul>
    </nav>
    <nav class="footer-col" aria-label="Programs">
      <h2>Programs</h2>
      <ul class="footer-links footer-links--programs">${programLinks}</ul>
    </nav>
    <div class="footer-col footer-col--contact">
      <h2>Visit or call</h2>
      <address class="footer-address">
        <p class="footer-address__item">${icon('map-pin')}<span>${SITE.addressLines.join('<br>')}</span></p>
        <p class="footer-address__item">${icon('phone')}<span>${phones}</span></p>
        <p class="footer-address__item">${icon('envelope-simple')}<span>${emails}</span></p>
        <p class="footer-address__item">${icon('clock')}<span>${SITE.hours.school.days} · ${SITE.hours.school.time}</span></p>
      </address>
    </div>
  </div>
  <div class="container footer-wordmark-wrap" aria-hidden="true">
    <p class="footer-wordmark">Angel Dale<span class="footer-wordmark__flower">${icon('flower')}</span></p>
  </div>
  <div class="container footer-bottom">
    <p>© ${YEAR} ${SITE.name}. All rights reserved.</p>
    <div class="footer-bottom__links">
      <a href="privacy.html">Privacy policy</a>
      <a href="sitemap.xml">Sitemap</a>
      <button type="button" class="footer-top-btn" data-back-top>Back to top ${icon('arrow-up')}</button>
    </div>
  </div>
</footer>`;
}

function whatsappFloat() {
  return `<a href="${wa(WA_MESSAGES.admissions)}" class="whatsapp-float" target="_blank" rel="noopener" aria-label="Chat with Angel Dale on WhatsApp">${icon('whatsapp-logo')}<span class="whatsapp-float__label" aria-hidden="true">Chat with us</span></a>`;
}

function lightbox() {
  return `<div class="lightbox" id="lightbox" role="dialog" aria-modal="true" aria-label="Photo viewer" hidden>
  <div class="lightbox__backdrop" data-lightbox-close></div>
  <figure class="lightbox__figure">
    <div class="lightbox__media"><img class="lightbox-img" id="lightbox-img" alt="" src="data:image/gif;base64,R0lGODlhAQABAAAAACw=" decoding="async"></div>
    <figcaption class="lightbox__bar">
      <div class="lightbox__meta"><span class="lightbox__tag" id="lightbox-tag"></span><p id="lightbox-caption"></p></div>
      <div class="lightbox__controls">
        <button type="button" class="lightbox__btn" id="lightbox-prev" aria-label="Previous photo">${icon('arrow-left')}</button>
        <span class="lightbox__counter" id="lightbox-counter" aria-live="polite"></span>
        <button type="button" class="lightbox__btn" id="lightbox-next" aria-label="Next photo">${icon('arrow-right')}</button>
      </div>
    </figcaption>
  </figure>
  <button type="button" class="lightbox__close" id="lightbox-close" aria-label="Close photo viewer">${icon('x')}</button>
</div>`;
}

// ---------- home blocks ----------
const GALLERY_SIZES = '(max-width: 640px) 92vw, (max-width: 1000px) 46vw, 30vw';

function programExplorer() {
  const tabs = PROGRAMS.map((p, i) => `<button type="button" role="tab" id="tab-${p.id}" class="explorer__tab tone-${p.tone}${i === 0 ? ' is-active' : ''}" aria-controls="panel-${p.id}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}" data-tab="${p.id}">
      <span class="explorer__tab-num">${pad(i + 1)}</span>
      <span class="explorer__tab-text"><span class="explorer__tab-name">${p.short}</span><span class="explorer__tab-age">Ages ${p.ageShort}</span></span>
      <span class="explorer__tab-mark">${icon(p.icon)}</span>
    </button>`).join('\n    ');
  const panels = PROGRAMS.map((p, i) => `<article class="explorer__panel tone-${p.tone}${i === 0 ? ' is-active' : ''}" id="panel-${p.id}" role="tabpanel" aria-labelledby="tab-${p.id}" data-panel="${p.id}" tabindex="0"${i === 0 ? '' : ' hidden'}>
      <div class="explorer__media">
        ${programPicture(p, '(max-width: 760px) 92vw, (max-width: 1100px) 46vw, 500px')}
        <span class="explorer__age-badge">${icon('calendar-blank')} ${p.ages}</span>
        <span class="explorer__media-num" aria-hidden="true">${pad(i + 1)}</span>
      </div>
      <div class="explorer__info">
        <p class="eyebrow"><span class="eyebrow__dot"></span> Stage ${pad(i + 1)} of 06</p>
        <h3>${p.name}</h3>
        <p class="explorer__blurb">${esc(p.blurb)}</p>
        <ul class="check-list" role="list">${p.features.map((f) => `<li>${icon('check')}<span>${esc(f)}</span></li>`).join('')}</ul>
        <div class="explorer__actions">
          <a class="btn btn-primary" href="contact.html?program=${encodeURIComponent(p.name)}">Enquire for ${p.short} ${icon('arrow-up-right')}</a>
          <a class="text-link" href="insights.html#${p.id}">Full program details ${icon('arrow-right')}</a>
        </div>
      </div>
    </article>`).join('\n    ');
  return `<div class="explorer reveal" data-explorer>
  <div class="explorer__tabs" role="tablist" aria-label="Choose a program" aria-orientation="vertical">
    ${tabs}
  </div>
  <div class="explorer__stage">
    ${panels}
  </div>
</div>`;
}

function activityBento() {
  return ACTIVITIES.map((a, i) => {
    const media = activityImage(a, i === 0 ? '(max-width: 700px) 92vw, (max-width: 1000px) 50vw, 620px' : '(max-width: 700px) 92vw, (max-width: 1000px) 50vw, 320px');
    return `<a class="bento__card tone-${a.tone}${i === 0 ? ' bento__card--feature' : ''} reveal" href="activities.html#${a.id}" style="--reveal-delay:${i * 70}ms">
      <span class="bento__media">${media}<span class="bento__tag">${icon(a.icon)}<span>${a.kicker}</span></span></span>
      <span class="bento__body">
        <span class="bento__title-row"><h3>${a.name}</h3><span class="bento__arrow">${icon('arrow-up-right')}</span></span>
        <span class="bento__desc">${esc(a.card)}</span>
      </span>
    </a>`;
  }).join('\n  ');
}

function galleryTile(it, i, { sizes = GALLERY_SIZES } = {}) {
  const widths = it.widths || [400, 800];
  const max = widths[widths.length - 1];
  const h = it.slug === 'preview-play' ? Math.round(max * 9 / 16) : (it.portrait ? Math.round(max * 3 / 2) : Math.round(max * 2 / 3));
  const img = pic({ slug: it.slug, widths, sizes, alt: it.alt, w: max, h });
  const cat = it.cat || 'events';
  return `<button type="button" class="gallery-tile reveal" style="--ratio:${it.aspect};--reveal-delay:${i * 55}ms" data-lightbox data-gallery-item data-cat="${cat}" data-full="${OPT}/${it.slug}-${max}.jpg" data-caption="${esc(it.caption)}" data-tag="${esc(it.catLabel)}" aria-label="View photo: ${esc(it.caption)}">
      <span class="gallery-tile__media">${img}</span>
      <span class="gallery-tile__overlay">
        <span class="gallery-tile__text"><span class="gallery-tile__tag">${esc(it.catLabel)}</span><span class="gallery-tile__caption">${esc(it.caption)}</span></span>
        <span class="gallery-tile__zoom">${icon('plus')}</span>
      </span>
    </button>`;
}
function galleryPreview() {
  return `<div class="gallery-preview" id="gallery-preview">${HOME_PREVIEW.map((it, i) => galleryTile(it, i, { sizes: GALLERY_SIZES })).join('')}</div>`;
}
function galleryFilters() {
  const counts = Object.fromEntries(GALLERY_FILTERS.map((f) => [f.id, f.id === 'all' ? GALLERY.length : GALLERY.filter((g) => g.cat === f.id).length]));
  return `<div class="gallery-toolbar reveal">
    <div class="filter-pills" role="group" aria-label="Filter photos by event">
      ${GALLERY_FILTERS.map((f, i) => `<button type="button" class="filter-pill${i === 0 ? ' is-active' : ''}" data-filter="${f.id}" aria-pressed="${i === 0}">${f.label}<span class="filter-pill__count">${counts[f.id]}</span></button>`).join('')}
    </div>
    <p class="gallery-status" id="filter-status" aria-live="polite">Showing all ${GALLERY.length} photos</p>
  </div>`;
}
function galleryFull() {
  return `<div class="gallery-masonry" id="gallery-grid">${GALLERY.map((it, i) => galleryTile(it, i)).join('')}</div>
  <div class="gallery-empty" id="gallery-empty" hidden>${icon('images-square')}<p><strong>No photos here just yet.</strong><span>Try another celebration to keep browsing.</span></p></div>`;
}

// ---------- insights blocks ----------
function insightsHeroVisual() {
  return `<div class="hero-collage hero-collage--programs reveal" aria-hidden="true">
    <figure class="hero-collage__main">${pic({ slug: 'about-classroom', widths: [600, 900, 1200], sizes: '(max-width: 900px) 92vw, 470px', alt: '', w: 900, h: 600 })}</figure>
    <figure class="hero-collage__small">${pic({ slug: 'activity-art-craft', widths: [600, 900], sizes: '190px', alt: '', w: 600, h: 600 })}</figure>
    <div class="hero-collage__note"><span class="hero-collage__num">6</span><span><strong>stages, one journey</strong><small>Playgroup to Class 2</small></span></div>
    <div class="hero-collage__sticker">${icon('heart')}<span>Ages 2–7</span></div>
  </div>`;
}
function programRail() {
  return `<ol class="program-rail__list">${PROGRAMS.map((p, i) => `<li><a href="#${p.id}" class="program-rail__link tone-${p.tone}${i === 0 ? ' is-active' : ''}" data-spy-link="${p.id}">
      <span class="program-rail__bullet">${icon(p.icon)}</span>
      <span class="program-rail__text"><span class="program-rail__name">${p.short}</span><span class="program-rail__age">${p.ages.replace('Ages ', 'Ages ').replace('+', '+')}</span></span>
      <span class="program-rail__num">${pad(i + 1)}</span>
    </a></li>`).join('')}</ol>`;
}
function programChapters() {
  return PROGRAMS.map((p, i) => `<article class="program-chapter tone-${p.tone}${i % 2 ? ' program-chapter--reverse' : ''}" id="${p.id}" data-spy-section>
    <div class="program-chapter__media reveal">
      ${programPicture(p, '(max-width: 700px) 92vw, (max-width: 1100px) 44vw, 480px')}
      <span class="program-chapter__badge"><span class="program-chapter__badge-icon">${icon(p.icon)}</span><span><strong>${p.short}</strong><small>${p.ages}</small></span></span>
      <span class="program-chapter__watermark" aria-hidden="true">${pad(i + 1)}</span>
    </div>
    <div class="program-chapter__body reveal">
      <p class="eyebrow"><span class="eyebrow__dot"></span> Stage ${pad(i + 1)} of 06 · ${p.ageShort} years</p>
      <h2>${p.name}</h2>
      <p class="program-chapter__lead">${esc(p.blurb)}</p>
      <ul class="check-list" role="list">${p.features.map((f) => `<li>${icon('check')}<span>${esc(f)}</span></li>`).join('')}</ul>
      <div class="program-chapter__actions">
        <a class="btn btn-primary" href="contact.html?program=${encodeURIComponent(p.name)}">Enquire for ${p.short} ${icon('arrow-up-right')}</a>
        <a class="text-link" href="activities.html">See our activities ${icon('arrow-right')}</a>
      </div>
    </div>
  </article>`).join('\n  ');
}

// ---------- activities blocks ----------
function activitiesHeroVisual() {
  return `<div class="hero-collage hero-collage--activities reveal" aria-hidden="true">
    <figure class="hero-collage__main">${pic({ slug: 'activity-outdoor-play', widths: [600, 900], sizes: '(max-width: 900px) 84vw, 430px', alt: '', w: 900, h: 900 })}</figure>
    <figure class="hero-collage__small">${pic({ slug: 'activity-art-craft', widths: [600, 900], sizes: '190px', alt: '', w: 600, h: 600 })}</figure>
    <span class="floating-pill floating-pill--1 tone-rose">${icon('palette')} Create</span>
    <span class="floating-pill floating-pill--2 tone-sky">${icon('person-simple-run')} Move</span>
    <span class="floating-pill floating-pill--3 tone-butter">${icon('chat-circle-dots')} Speak</span>
    <span class="floating-pill floating-pill--4 tone-mint">${icon('hand-heart')} Feel</span>
  </div>`;
}
function scrollySection() {
  const frames = ACTIVITIES.map((a, i) => `<figure class="scrolly__frame tone-${a.tone}${i === 0 ? ' is-active' : ''}" data-scrolly-frame="${a.id}" aria-hidden="true">${activityImage(a, '(max-width: 900px) 92vw, 44vw')}</figure>`).join('\n      ');
  const steps = ACTIVITIES.map((a, i) => `<article class="scrolly__step tone-${a.tone}${i === 0 ? ' is-active' : ''}" id="${a.id}" data-scrolly-step="${a.id}" data-tone="${a.tone}">
      <div class="scrolly__step-top"><span class="scrolly__icon">${icon(a.icon)}</span><span class="eyebrow">${pad(i + 1)} · ${a.kicker}</span></div>
      <h3>${a.name}</h3>
      <p class="scrolly__lead">${esc(a.lede)}</p>
      <p class="scrolly__para">${esc(a.paragraphs[0])}</p>
      <ul class="scrolly__highlights" role="list">${a.highlights.map((h) => `<li>${icon(h.icon)}<span>${esc(h.text)}</span></li>`).join('')}</ul>
    </article>`).join('\n    ');
  return `<div class="scrolly" data-scrolly>
    <div class="scrolly__visual reveal">
      <div class="scrolly__stage" data-scrolly-stage data-tone="rose">
        ${frames}
        <span class="scrolly__frame-tag" data-scrolly-tag>${icon('palette')}<span>Art &amp; Craft</span></span>
        <span class="scrolly__counter" aria-hidden="true"><strong data-scrolly-count>01</strong> / 05</span>
      </div>
    </div>
    <div class="scrolly__content">
    ${steps}
    </div>
  </div>`;
}
function weekRail() {
  return `<div class="week-rail">${DAYS.map((d, i) => `<article class="day-card tone-${d.tone} reveal" style="--reveal-delay:${i * 60}ms">
      <div class="day-card__head"><span class="day-card__num">Day ${pad(i + 1)}</span><span class="day-card__icon">${icon(d.icon)}</span></div>
      <h3>${d.day}</h3>
      <dl class="day-card__slots">
        <div><dt>Morning</dt><dd>${d.morning}</dd></div>
        <div><dt>Afternoon</dt><dd>${d.afternoon}</dd></div>
      </dl>
    </article>`).join('')}</div>`;
}

// ---------- gallery blocks ----------
function galleryHeroFan() {
  const items = [
    { slug: 'annual-day-02', label: 'Annual Day', rot: '-10deg' },
    { slug: 'rath-yatra-01', label: 'Rath Yatra', rot: '0deg' },
    { slug: 'rabindra-jayanti-01', label: 'Rabindra Jayanti', rot: '10deg' },
  ];
  const figs = items.map((it, i) => `<figure class="photo-fan__item photo-fan__item--${i + 1}" style="--rot:${it.rot}">${pic({ slug: it.slug, widths: [400, 800], sizes: '(max-width: 640px) 52vw, 240px', alt: '', w: 800, h: 533 })}<figcaption>${it.label}</figcaption></figure>`).join('');
  return `<div class="photo-fan reveal" aria-hidden="true">${figs}<span class="photo-fan__badge">${icon('camera')}<span>${GALLERY.length} moments</span></span></div>`;
}

// ---------- shared CTA ----------
function ctaPanel() {
  return `<div class="cta-panel reveal">
    <div class="cta-panel__sun" aria-hidden="true"></div>
    <div class="cta-panel__copy">
      <p class="eyebrow eyebrow--light"><span class="eyebrow__dot"></span> Admissions open · ${SITE.admissionsYear}</p>
      <h2 class="cta-panel__title">Come see a morning<br>at <em>Angel Dale.</em></h2>
      <p class="cta-panel__text">Meet our teachers, peek into the classrooms and watch how play becomes learning. We would love to show you around.</p>
    </div>
    <div class="cta-panel__side">
      <a class="btn btn-sun btn-lg" href="contact.html?intent=visit">Plan a campus visit ${icon('arrow-up-right')}</a>
      <a class="btn btn-outline-light btn-lg" href="${wa(WA_MESSAGES.visit)}" target="_blank" rel="noopener">${icon('whatsapp-logo')} Ask on WhatsApp</a>
      <p class="cta-panel__call">Or call us: <a href="${SITE.phones[0].href}">${SITE.phones[0].display}</a></p>
    </div>
    <span class="cta-panel__flower" aria-hidden="true">${icon('flower')}</span>
  </div>`;
}

// ---------- head ----------
function jsonLd() {
  return {
    '@context': 'https://schema.org', '@type': 'Preschool',
    name: SITE.name, url: SITE.domain + '/', logo: SITE.domain + '/images/icon-512.png',
    image: SITE.domain + '/' + OPT + '/og-image.jpg',
    description: 'Angel Dale Pre-Primary School offers a warm, safe and joyful learning environment for children aged 2–7 years in Kestopur, Kolkata.',
    telephone: '+91 79807 37442', email: SITE.emails[0].address,
    address: { '@type': 'PostalAddress', streetAddress: 'BF-25, Vivekananda Sarani, Hanapara, Kestopur', addressLocality: 'Kolkata', addressRegion: 'West Bengal', postalCode: '700102', addressCountry: 'IN' },
    openingHoursSpecification: [{ '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], opens: '10:00', closes: '14:00' }],
    foundingDate: String(SITE.since),
  };
}
function head({ title, description, canonical, preloadHero = false, schema = false, noindex = false }) {
  const url = SITE.domain + canonical;
  const ogImage = `${SITE.domain}/${OPT}/og-image.jpg`;
  const preload = preloadHero ? `
<link rel="preload" as="image" type="image/avif" href="${OPT}/hero-desktop-1200.avif" imagesrcset="${srcset('hero-desktop', [600, 900, 1200], 'avif')}" imagesizes="(max-width: 820px) 92vw, 46vw" media="(min-width: 821px)">
<link rel="preload" as="image" type="image/avif" href="${OPT}/hero-mobile-720.avif" imagesrcset="${srcset('hero-mobile', [480, 720], 'avif')}" imagesizes="(max-width: 820px) 92vw" media="(max-width: 820px)">` : '';
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${url}">
<meta name="theme-color" content="#FFF8F6" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#1E1018" media="(prefers-color-scheme: dark)">
${noindex ? '<meta name="robots" content="noindex">\n' : ''}<meta property="og:type" content="website">
<meta property="og:site_name" content="${SITE.name}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${ogImage}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Angel Dale Pre-Primary School — a joyful start in Kestopur, Kolkata">
<meta property="og:locale" content="en_IN">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(description)}">
<meta name="twitter:image" content="${ogImage}">
<link rel="icon" type="image/svg+xml" href="images/favicon.svg">
<link rel="icon" type="image/png" sizes="192x192" href="images/icon-192.png">
<link rel="apple-touch-icon" href="images/apple-touch-icon.png">
<link rel="manifest" href="site.webmanifest">
<link rel="preload" href="fonts/bricolage-grotesque-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="fonts/manrope-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="fonts/instrument-serif-italic.woff2" as="font" type="font/woff2" crossorigin>${preload}
<link rel="stylesheet" href="css/fonts.css">
<link rel="stylesheet" href="css/style.css">
<script>(function(){var d=document.documentElement;d.classList.add('js');var t;try{t=localStorage.getItem('ad-theme')}catch(e){}if(t!=='light'&&t!=='dark'){t=window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}d.dataset.theme=t;})();</script>
${schema ? `<script type="application/ld+json">${JSON.stringify(jsonLd())}</script>\n` : ''}</head>`;
}

// ---------- page assembly ----------
const PAGES = [
  { file: 'index.html', body: 'index', active: 'index.html', lightbox: true, preloadHero: true, schema: true,
    title: 'Angel Dale Pre-Primary School | A Joyful Start in Kestopur, Kolkata',
    description: 'Angel Dale Pre-Primary School in Kestopur, Kolkata welcomes children aged 2–7 with joyful, play-based learning from Playgroup to Class 2. Admissions open for 2026–27.' },
  { file: 'insights.html', body: 'insights', active: 'insights.html',
    title: 'Programs – Playgroup to Class 2 | Angel Dale Pre-Primary School',
    description: 'Explore Angel Dale programs for ages 2–7: Playgroup, Lower & Upper Nursery, KG, Class 1 and Class 2 — thoughtful, play-filled learning that grows with your child.' },
  { file: 'activities.html', body: 'activities', active: 'activities.html',
    title: 'Activities – Art, Music, Storytelling & Play | Angel Dale',
    description: 'Discover the activities that fill every week at Angel Dale — Art & Craft, Storytelling, Abacus, Dance & Music, and Outdoor Play & Yoga.' },
  { file: 'gallery.html', body: 'gallery', active: 'gallery.html', lightbox: true,
    title: 'Gallery – Little Moments, Big Memories | Angel Dale',
    description: 'Browse cherished moments from Angel Dale — Annual Day, Rath Yatra, Rabindra Jayanti and school events in Kestopur, Kolkata.' },
  { file: 'contact.html', body: 'contact', active: 'contact.html', schema: true,
    title: 'Contact & Admissions 2026–27 | Angel Dale Pre-Primary School',
    description: 'Contact Angel Dale Pre-Primary School, Kestopur, Kolkata for admissions 2026–27. Call +91 79807 37442, WhatsApp us or send an enquiry.' },
  { file: 'privacy.html', body: 'privacy', active: '',
    title: 'Privacy Policy | Angel Dale Pre-Primary School',
    description: 'How Angel Dale Pre-Primary School handles enquiry information you choose to share with us by email, phone or WhatsApp.' },
  { file: '404.html', body: '404', active: '', noindex: true,
    title: 'Page Not Found | Angel Dale Pre-Primary School',
    description: 'The page you are looking for could not be found. Explore Angel Dale Pre-Primary School instead.' },
];

let navActive = '';
function tokens(html) {
  const photos = homePhotos();
  return html
    .replaceAll('%%HERO_PICTURE%%', heroPicture())
    .replaceAll('%%HERO_SEAL%%', seal())
    .replaceAll('%%HERO_FLOAT_ART%%', photos.floatArt)
    .replaceAll('%%ABOUT_MAIN%%', photos.aboutMain)
    .replaceAll('%%ABOUT_SUB%%', photos.aboutSub)
    .replaceAll('%%CONTACT_QUICK%%', contactQuickActions())
    .replaceAll('%%PROGRAM_EXPLORER%%', programExplorer())
    .replaceAll('%%PROGRAM_RAIL%%', programRail())
    .replaceAll('%%PROGRAM_CHAPTERS%%', programChapters())
    .replaceAll('%%ACTIVITY_BENTO%%', activityBento())
    .replaceAll('%%ACTIVITY_SCROLLY%%', scrollySection())
    .replaceAll('%%WEEK_RAIL%%', weekRail())
    .replaceAll('%%GALLERY_PREVIEW%%', galleryPreview())
    .replaceAll('%%GALLERY_FILTERS%%', galleryFilters())
    .replaceAll('%%GALLERY_FULL%%', galleryFull())
    .replaceAll('%%HERO_COLLAGE_PROGRAMS%%', insightsHeroVisual())
    .replaceAll('%%HERO_COLLAGE_ACTIVITIES%%', activitiesHeroVisual())
    .replaceAll('%%HERO_FAN_GALLERY%%', galleryHeroFan())
    .replaceAll('%%CTA_PANEL%%', ctaPanel())
    .replaceAll('%%PROGRAM_OPTIONS%%', PROGRAMS.map((p) => `<option value="${esc(p.name)}">${p.name} · ${p.ages.replace('Ages ', '')}</option>`).join(''))
    .replaceAll('%%WA_ADMISSIONS%%', wa(WA_MESSAGES.admissions))
    .replaceAll('%%WA_VISIT%%', wa(WA_MESSAGES.visit))
    .replaceAll('%%WA_QUESTION%%', wa(WA_MESSAGES.question))
    .replaceAll('%%YEAR%%', String(YEAR))
    .replaceAll('%%SINCE%%', String(SITE.since))
    .replaceAll('%%ADMISSIONS_YEAR%%', SITE.admissionsYear)
    .replaceAll('%%LEGAL_DATE%%', LEGAL.effective)
    .replaceAll('%%GALLERY_COUNT%%', String(GALLERY.length))
    .replaceAll('%%ADDRESS_LINES%%', SITE.addressLines.join('<br>'))
    .replaceAll('%%ADDRESS_ONE_LINE%%', SITE.addressLines.join(' '))
    .replaceAll('%%PHONE_1%%', SITE.phones[0].display)
    .replaceAll('%%PHONE_1_HREF%%', SITE.phones[0].href)
    .replaceAll('%%PHONE_2%%', SITE.phones[1].display)
    .replaceAll('%%PHONE_2_HREF%%', SITE.phones[1].href)
    .replaceAll('%%EMAIL_1%%', SITE.emails[0].address)
    .replaceAll('%%EMAIL_2%%', SITE.emails[1].address)
    .replaceAll('%%WHATSAPP_NUMBER%%', SITE.whatsapp)
    .replaceAll('%%SCHOOL_DAYS%%', SITE.hours.school.days)
    .replaceAll('%%SCHOOL_TIME%%', SITE.hours.school.time)
    .replaceAll('%%OFFICE_DAYS%%', SITE.hours.office.days)
    .replaceAll('%%OFFICE_TIME%%', SITE.hours.office.time)
    .replaceAll('%%MAP_EMBED%%', SITE.mapsEmbed)
    .replaceAll('%%MAP_DIRECTIONS%%', SITE.mapsDirections)
    .replace(/%%I:([a-z0-9-]+)%%/g, (_, name) => icon(name));
}

for (const p of PAGES) {
  navActive = p.active;
  const body = readFileSync(path.join(root, 'src', 'pages', `${p.body}.body.html`), 'utf8');
  const canonical = p.file === 'index.html' ? '/' : `/${p.file}`;
  let html = `${head({ title: p.title, description: p.description, canonical, preloadHero: !!p.preloadHero, schema: !!p.schema, noindex: !!p.noindex })}
<body>
<a class="skip-link" href="#main">Skip to main content</a>
<div class="page-progress" aria-hidden="true"><span data-page-progress></span></div>
${header(p.active)}
${mobileMenu()}
<main id="main" tabindex="-1">
${tokens(body)}
</main>
${footer()}
${whatsappFloat()}
${p.lightbox ? lightbox() : ''}
<script src="js/script.js" defer></script>
</body>
</html>
`;
  html = html.replace('<body>\n', `<body>\n${makeSprite(html)}\n`);
  writeFileSync(path.join(root, p.file), html);
  console.log('built', p.file);
}

// training.html — retired page: permanent-style redirect so old links keep working.
writeFileSync(path.join(root, 'training.html'), `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta http-equiv="refresh" content="0; url=index.html">
<title>Angel Dale Pre-Primary School</title>
<meta name="robots" content="noindex">
<link rel="canonical" href="${SITE.domain}/">
</head>
<body>
<p>This page has moved. <a href="index.html">Continue to the Angel Dale home page</a>.</p>
</body>
</html>
`);
console.log('built training.html (redirect)');

// ---------- stylesheet (source fragments -> css/style.css) ----------
const STYLE_DIR = path.join(root, 'src', 'styles');
const styleFiles = readdirSync(STYLE_DIR).filter((f) => f.endsWith('.css')).sort();
const styleSource = styleFiles.map((f) => `/* ---- ${f} ---- */\n${readFileSync(path.join(STYLE_DIR, f), 'utf8').trim()}\n`).join('\n');
writeFileSync(path.join(root, 'css', 'style.css'), styleSource);
console.log(`built css/style.css from ${styleFiles.length} source fragments`);

// sitemap.xml + robots.txt
const sitemapUrls = PAGES.filter((p) => !p.noindex)
  .map((p) => `  <url><loc>${SITE.domain}${p.file === 'index.html' ? '/' : '/' + p.file}</loc><lastmod>${LASTMOD}</lastmod></url>`);
writeFileSync(path.join(root, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapUrls.join('\n')}\n</urlset>\n`);
writeFileSync(path.join(root, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE.domain}/sitemap.xml\n`);
console.log('built sitemap.xml + robots.txt');
