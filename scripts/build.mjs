// ============================================================
// Static site generator (zero dependencies).
// Edit src/site-data.mjs + src/pages/*.body.html, then: npm run build
// Output: plain HTML in repo root (GitHub Pages serves it as-is).
// ============================================================
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SITE, PROGRAMS, GALLERY, GALLERY_FILTERS, HOME_PREVIEW, wa } from '../src/site-data.mjs';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const OPT = 'images/optimized';
const YEAR = new Date().getFullYear();
const LASTMOD = new Date().toISOString().slice(0, 10);
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

// ---------- picture helpers ----------
function srcset(slug, widths, ext) {
  return widths.map((w) => `${OPT}/${slug}-${w}.${ext} ${w}w`).join(', ');
}
/** Standard responsive <picture>: AVIF + WebP sources, JPEG <img> fallback. */
function pic({ slug, widths, sizes, alt, cls = '', w, h, lazy = true, priority = false }) {
  const attrs = [
    `src="${OPT}/${slug}-${widths[widths.length - 1]}.jpg"`,
    `srcset="${srcset(slug, widths, 'jpg')}"`,
    `sizes="${sizes}"`, `width="${w}"`, `height="${h}"`, `alt="${esc(alt)}"`,
    cls ? `class="${cls}"` : '',
    lazy ? 'loading="lazy" decoding="async"' : 'decoding="async"',
    priority ? 'fetchpriority="high"' : '',
  ].filter(Boolean).join(' ');
  return `<picture><source type="image/avif" srcset="${srcset(slug, widths, 'avif')}" sizes="${sizes}"><source type="image/webp" srcset="${srcset(slug, widths, 'webp')}" sizes="${sizes}"><img ${attrs}></picture>`;
}
const GALLERY_SIZES = '(max-width: 560px) 100vw, (max-width: 1024px) 50vw, 373px';
function heroPicture() {
  const m = '(max-width: 768px) 100vw, 560px';
  return `<picture>`
    + `<source type="image/avif" media="(max-width: 768px)" srcset="${srcset('hero-mobile', [480, 720], 'avif')}" sizes="${m}">`
    + `<source type="image/webp" media="(max-width: 768px)" srcset="${srcset('hero-mobile', [480, 720], 'webp')}" sizes="${m}">`
    + `<source type="image/avif" srcset="${srcset('hero-desktop', [600, 900, 1200], 'avif')}" sizes="${m}">`
    + `<source type="image/webp" srcset="${srcset('hero-desktop', [600, 900, 1200], 'webp')}" sizes="${m}">`
    + `<img src="${OPT}/hero-desktop-1200.jpg" srcset="${srcset('hero-desktop', [600, 900, 1200], 'jpg')}" sizes="${m}" width="1400" height="1000" alt="Children happily learning and playing at Angel Dale" class="hero-img" fetchpriority="high" decoding="async">`
    + `</picture>`;
}

// ---------- shared chrome ----------
const LOGO_SVG = `<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false"><rect width="64" height="64" rx="16" fill="#B3124F"/><g fill="#FFF3F8"><ellipse cx="32" cy="19" rx="7.5" ry="10"/><ellipse cx="32" cy="45" rx="7.5" ry="10"/><ellipse cx="19" cy="32" rx="10" ry="7.5"/><ellipse cx="45" cy="32" rx="10" ry="7.5"/><ellipse cx="22.8" cy="22.8" rx="7.5" ry="10" transform="rotate(-45 22.8 22.8)"/><ellipse cx="41.2" cy="41.2" rx="7.5" ry="10" transform="rotate(-45 41.2 41.2)"/><ellipse cx="41.2" cy="22.8" rx="7.5" ry="10" transform="rotate(45 41.2 22.8)"/><ellipse cx="22.8" cy="41.2" rx="7.5" ry="10" transform="rotate(45 22.8 41.2)"/></g><circle cx="32" cy="32" r="6.5" fill="#FFC53D"/></svg>`;
const WA_ICON = `<svg viewBox="0 0 32 32" fill="currentColor" aria-hidden="true"><path d="M16 3C9.373 3 4 8.373 4 15c0 2.386.669 4.617 1.827 6.52L4 29l7.68-1.803A12.94 12.94 0 0016 28c6.627 0 12-5.373 12-12S22.627 3 16 3zm0 22c-1.89 0-3.662-.515-5.18-1.415l-.37-.22-4.57 1.072 1.097-4.46-.24-.385A9.94 9.94 0 016 15c0-5.514 4.486-10 10-10s10 4.486 10 10-4.486 10-10 10zm5.58-7.56c-.305-.152-1.806-.891-2.086-.993-.28-.102-.484-.152-.688.152-.204.305-.789.993-.968 1.197-.178.203-.357.228-.662.076-.305-.152-1.288-.474-2.452-1.511-.907-.809-1.52-1.807-1.698-2.112-.178-.305-.019-.47.134-.621.137-.136.305-.355.458-.533.152-.178.203-.305.305-.508.102-.203.051-.381-.025-.533-.076-.152-.688-1.66-.942-2.272-.248-.597-.5-.516-.688-.525l-.585-.01c-.203 0-.533.076-.812.381-.28.305-1.068 1.044-1.068 2.547s1.093 2.955 1.245 3.158c.152.204 2.15 3.284 5.212 4.606.729.315 1.298.503 1.741.644.732.232 1.398.2 1.924.121.587-.087 1.806-.738 2.061-1.451.254-.713.254-1.324.178-1.451-.076-.128-.28-.203-.585-.355z"/></svg>`;

function nav(active) {
  const links = [
    ['index.html', 'Home'], ['insights.html', 'Programs'],
    ['activities.html', 'Activities'], ['gallery.html', 'Gallery'],
  ];
  const items = links.map(([href, label]) =>
    `<li><a href="${href}" class="nav-link${href === active ? ' active' : ''}"${href === active ? ' aria-current="page"' : ''}>${label}</a></li>`).join('');
  return `<header class="site-header" id="site-header">
  <div class="container nav-inner">
    <a href="index.html" class="logo" aria-label="Angel Dale Pre-Primary School — home">
      <span class="logo-mark">${LOGO_SVG}</span>
      <span class="logo-text"><span class="logo-name">Angel Dale</span><span class="logo-tag">Pre-Primary School</span></span>
    </a>
    <nav aria-label="Main navigation">
      <ul class="nav-menu" id="nav-menu">${items}<li><a href="contact.html" class="nav-link nav-cta${active === 'contact.html' ? ' active' : ''}">Contact</a></li></ul>
    </nav>
    <button type="button" class="hamburger" id="hamburger" aria-label="Open menu" aria-expanded="false" aria-controls="nav-menu"><span></span><span></span><span></span></button>
  </div>
</header>`;
}

function footer() {
  const quick = [['index.html', 'Home'], ['insights.html', 'Programs'], ['activities.html', 'Activities'], ['gallery.html', 'Gallery'], ['contact.html', 'Contact']];
  const progs = PROGRAMS.map((p) => `<li><a href="insights.html#${p.id}" class="footer-link">${p.name} <span class="footer-link-sub">(${p.ages.replace('Ages ', '')})</span></a></li>`).join('');
  const phones = SITE.phones.map((p) => `<a href="${p.href}">${p.display}</a>`).join('<span aria-hidden="true"> · </span>');
  const emails = SITE.emails.map((e) => `<a href="mailto:${e.address}">${e.address}</a>`).join('<br>');
  return `<footer class="site-footer">
  <div class="container">
    <div class="footer-grid">
      <div class="footer-brand">
        <a href="index.html" class="logo logo--footer" aria-label="Angel Dale Pre-Primary School — home">
          <span class="logo-mark">${LOGO_SVG}</span>
          <span class="logo-text"><span class="logo-name">Angel Dale</span><span class="logo-tag">Pre-Primary School</span></span>
        </a>
        <p>Nurturing happy, curious, and confident children since ${SITE.since}. Every child deserves a joyful start to learning.</p>
        <div class="footer-contact-quick">
          <a class="footer-icon-link" href="${wa('Hello! I would like to enquire about admissions at Angel Dale Pre-Primary School.')}" target="_blank" rel="noopener" aria-label="Chat with Angel Dale on WhatsApp">${WA_ICON}</a>
          <a class="footer-icon-link" href="${SITE.phones[0].href}" aria-label="Call Angel Dale at ${SITE.phones[0].display}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2              2 0 0 1 2 1.7c.13.96.36 1.9.68 2.8a2 2 0 0 1-.45 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.25a2 2 0 0 1 2.1-.45c.9.32 1.84.55 2.8.68A2 2 0 0 1 22 16.9z"/></svg></a>
        </div>
      </div>
      <nav aria-label="Footer">
        <h2 class="footer-heading">Quick Links</h2>
        <ul class="footer-links">${quick.map(([h, l]) => `<li><a href="${h}" class="footer-link">${l}</a></li>`).join('')}</ul>
      </nav>
      <div>
        <h2 class="footer-heading">Programs</h2>
        <ul class="footer-links">${progs}</ul>
      </div>
      <div>
        <h2 class="footer-heading">Contact Us</h2>
        <address class="footer-address">
          <p>${SITE.addressLines.join('<br>')}</p>
          <p>${phones}</p>
          <p>${emails}</p>
          <p>${SITE.hours.school.days}: ${SITE.hours.school.time}<br>Office: ${SITE.hours.office.time}</p>
        </address>
      </div>
    </div>
    <div class="footer-bottom">
      <p>© ${YEAR} ${SITE.name}. All rights reserved.</p>
      <div class="footer-bottom-links">
        <a href="privacy.html">Privacy Policy</a>
        <a href="sitemap.xml">Sitemap</a>
      </div>
    </div>
  </div>
</footer>`;
}

const waFloat = () => `<a href="${wa('Hello! I would like to enquire about admissions at Angel Dale Pre-Primary School.')}" class="whatsapp-float" target="_blank" rel="noopener" aria-label="Chat with Angel Dale on WhatsApp">${WA_ICON}<span class="whatsapp-float-label" aria-hidden="true">Chat with us</span></a>`;

const lightbox = () => `<div class="lightbox" id="lightbox" role="dialog" aria-modal="true" aria-label="Image viewer" hidden>
  <div class="lightbox-backdrop" data-lightbox-close></div>
  <figure class="lightbox-content">
    <button type="button" class="lightbox-btn lightbox-close" id="lightbox-close" aria-label="Close image viewer">×</button>
    <img class="lightbox-img" id="lightbox-img" alt="" src="data:image/gif;base64,R0lGODlhAQABAAAAACw=" decoding="async">
    <figcaption class="lightbox-bar">
      <button type="button" class="lightbox-btn" id="lightbox-prev" aria-label="Previous image">‹</button>
      <span class="lightbox-caption" id="lightbox-caption"></span>
      <span class="lightbox-counter" id="lightbox-counter" aria-live="polite"></span>
      <button type="button" class="lightbox-btn" id="lightbox-next" aria-label="Next image">›</button>
    </figcaption>
  </figure>
</div>`;

// ---------- blocks ----------
function programCard(p, delay) {
  return `<article class="program-card reveal d${delay}" id="${p.id}">
    <div class="program-card-top tone-${p.tone}">
      <span class="program-icon" aria-hidden="true">${p.icon}</span>
      <span class="program-age">${p.ages}</span>
    </div>
    <div class="program-card-body">
      <h3>${p.name}</h3>
      <p>${esc(p.blurb)}</p>
      <ul class="program-features">${p.features.map((f) => `<li>${esc(f)}</li>`).join('')}</ul>
      <a href="contact.html?program=${encodeURIComponent(p.name)}" class="btn btn-primary">Enroll in ${p.name.replace(' (Kindergarten)', '')}</a>
    </div>
  </article>`;
}
const programsPreview = () => `<div class="programs-grid">${PROGRAMS.slice(0, 3).map((p, i) => programCard(p, i + 1)).join('')}</div>`;
const programsFull = () => `<div class="programs-grid">${PROGRAMS.map((p, i) => programCard(p, (i % 3) + 1)).join('')}</div>`;

function galleryItems(items, withCaption) {
  return items.map((it) => {
    const fullW = it.fullW || 1200;
    const full = `${OPT}/${it.slug}-${fullW}.webp`;
    const fullAvif = `${OPT}/${it.slug}-${fullW}.avif`;
    const widths = it.widths || [400, 800];
    const thumb = pic({ slug: it.slug, widths, sizes: GALLERY_SIZES, alt: it.alt, w: widths[widths.length - 1], h: Math.round(widths[widths.length - 1] * 2 / 3) });
    const caption = it.caption || it.alt;
    return `<button type="button" class="gallery-item" data-lightbox data-full="${full}" data-full-avif="${fullAvif}" data-caption="${esc(caption)}" data-category="${it.cat || ''}" aria-label="View photo: ${esc(caption)}">${thumb}${withCaption ? `<span class="gallery-caption">${esc(caption)}</span>` : ''}</button>`;
  }).join('');
}
const galleryPage = () => `<div class="gallery-grid" id="gallery-grid">${galleryItems(GALLERY, true)}</div>`;
const galleryHome = () => `<div class="gallery-grid gallery-grid--preview">${galleryItems(HOME_PREVIEW.map((x) => ({ ...x, caption: x.alt })), false)}</div>`;
const filters = () => `<div class="gallery-filters" role="group" aria-label="Filter photos by event"><p class="filter-status" id="filter-status" aria-live="polite">Showing all photos</p><div class="filter-row">${GALLERY_FILTERS.map((f, i) => `<button type="button" class="filter-btn${i === 0 ? ' active' : ''}" data-filter="${f.id}" aria-pressed="${i === 0}">${f.label}</button>`).join('')}</div></div>`;

// ---------- head ----------
function jsonLd() {
  return {
    '@context': 'https://schema.org', '@type': 'Preschool',
    name: SITE.name, url: SITE.domain + '/', logo: SITE.domain + '/images/icon-512.png',
    image: SITE.domain + '/' + OPT + '/og-image.jpg',
    description: 'Angel Dale Pre-Primary School offers a warm, safe, and joyful learning environment for children aged 2–7 years in Kestopur, Kolkata.',
    telephone: '+91 79807 37442', email: SITE.emails[0].address,
    address: { '@type': 'PostalAddress', streetAddress: 'BF-25, Vivekananda Sarani, Hanapara, Kestopur', addressLocality: 'Kolkata', addressRegion: 'West Bengal', postalCode: '700102', addressCountry: 'IN' },
    openingHoursSpecification: [{ '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], opens: '10:00', closes: '14:00' }],
    foundingDate: String(SITE.since),
  };
}
function head({ title, description, canonical, preloadHero = false, schema = false, noindex = false }) {
  const url = SITE.domain + canonical;
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${url}">
<meta name="theme-color" content="#B3124F">
${noindex ? '<meta name="robots" content="noindex">\n' : ''}
<meta property="og:type" content="website">
<meta property="og:site_name" content="${SITE.name}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE.domain}/${OPT}/og-image.jpg">
<meta property="og:locale" content="en_IN">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(description)}">
<meta name="twitter:image" content="${SITE.domain}/${OPT}/og-image.jpg">
<link rel="icon" href="favicon.ico" sizes="32x32">
<link rel="icon" type="image/svg+xml" href="images/favicon.svg">
<link rel="apple-touch-icon" href="images/apple-touch-icon.png">
<link rel="manifest" href="site.webmanifest">
<link rel="preload" href="fonts/baloo2-700.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="fonts/nunito-400.woff2" as="font" type="font/woff2" crossorigin>
${preloadHero ? `<link rel="preload" as="image" type="image/avif" imagesrcset="${OPT}/hero-mobile-720.avif 720w, ${OPT}/hero-desktop-900.avif 900w, ${OPT}/hero-desktop-1200.avif 1200w" imagesizes="(max-width: 768px) 100vw, 560px" media="(max-width: 768px)">` : ''}
<link rel="stylesheet" href="css/fonts.css">
<link rel="stylesheet" href="css/style.css">
<script>document.documentElement.classList.add('js');</script>
${schema ? `<script type="application/ld+json">${JSON.stringify(jsonLd())}</script>\n` : ''}
</head>`;
}

// ---------- pages ----------
const PAGES = [
  { file: 'index.html', body: 'index', active: 'index.html', lightbox: true, preloadHero: true, schema: true,
    title: 'Angel Dale Pre-Primary School – A Joyful Start to Learning',
    description: 'Angel Dale Pre-Primary School in Kestopur, Kolkata offers a warm, safe, joyful start for ages 2–7: Playgroup, Nursery, KG, Class 1 & 2. Admissions open 2026–27.' },
  { file: 'insights.html', body: 'insights', active: 'insights.html',
    title: 'Programs – Playgroup to Class 2 | Angel Dale Pre-Primary School',
    description: 'Explore Angel Dale programs for ages 2–7: Playgroup, Lower & Upper Nursery, KG, Class 1 and Class 2 — thoughtfully designed to grow, learn and thrive.' },
  { file: 'activities.html', body: 'activities', active: 'activities.html',
    title: 'Our Activities – Art, Music & Play | Angel Dale',
    description: 'Discover Angel Dale activities — Art & Craft, Storytelling, Abacus, Dance & Music, and Outdoor Play & Yoga — building creativity, confidence and skills.' },
  { file: 'gallery.html', body: 'gallery', active: 'gallery.html', lightbox: true,
    title: 'Gallery – Happy Moments | Angel Dale Pre-Primary School',
    description: 'Browse cherished moments at Angel Dale — Annual Day, Rath Yatra, Rabindra Jayanti and school events. Children learning, playing and growing in Kestopur, Kolkata.' },
  { file: 'contact.html', body: 'contact', active: 'contact.html', schema: true,
    title: 'Contact Us – Admissions | Angel Dale Pre-Primary School',
    description: 'Contact Angel Dale Pre-Primary School, Kestopur Kolkata for admissions 2026–27. Call +91 79807 37442, WhatsApp us, or send an enquiry.' },
  { file: 'privacy.html', body: 'privacy', active: '',
    title: 'Privacy Policy | Angel Dale Pre-Primary School',
    description: 'How Angel Dale Pre-Primary School handles enquiry information you choose to share with us by email, phone or WhatsApp.' },
  { file: '404.html', body: '404', active: '', noindex: true,
    title: 'Page Not Found | Angel Dale Pre-Primary School',
    description: 'The page you are looking for could not be found. Explore Angel Dale Pre-Primary School instead.' },
];

function tokens(html) {
  return html
    .replace('%%HERO_PICTURE%%', heroPicture())
    .replace('%%PROGRAMS_PREVIEW%%', programsPreview())
    .replace('%%PROGRAMS_FULL%%', programsFull())
    .replace('%%GALLERY_HOME%%', galleryHome())
    .replace('%%GALLERY_PAGE%%', galleryPage())
    .replace('%%FILTERS%%', filters())
    .replaceAll('%%WA_ADMISSIONS%%', wa('Hello! I would like to enquire about admissions at Angel Dale Pre-Primary School.'))
    .replaceAll('%%WA_VISIT%%', wa('Hello! I would like to book a campus visit at Angel Dale Pre-Primary School.'));
}

mkdirSync(path.join(root, 'src', 'pages'), { recursive: true });
for (const p of PAGES) {
  const body = readFileSync(path.join(root, 'src', 'pages', `${p.body}.body.html`), 'utf8');
  const canonical = p.file === 'index.html' ? '/' : `/${p.file}`;
  const html = `${head({ title: p.title, description: p.description, canonical, preloadHero: !!p.preloadHero, schema: !!p.schema, noindex: !!p.noindex })}
<body>
<a class="skip-link" href="#main">Skip to main content</a>
${nav(p.active)}
<main id="main" tabindex="-1">
${tokens(body)}
</main>
${footer()}
${waFloat()}
${p.lightbox ? lightbox() : ''}
<script src="js/script.js" defer></script>
</body>
</html>
`;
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

// sitemap.xml + robots.txt
const sitemapUrls = PAGES.filter((p) => !p.noindex)
  .map((p) => `  <url><loc>${SITE.domain}${p.file === 'index.html' ? '/' : '/' + p.file}</loc><lastmod>${LASTMOD}</lastmod></url>`);
writeFileSync(path.join(root, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapUrls.join('\n')}\n</urlset>\n`);
writeFileSync(path.join(root, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE.domain}/sitemap.xml\n`);
console.log('built sitemap.xml + robots.txt');
