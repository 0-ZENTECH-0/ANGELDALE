// Site checks: duplicate ids, broken links/anchors, missing local assets,
// placeholder data, image attributes, payload report. Run: npm run check
import { readFileSync, existsSync, statSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const PAGES = ['index.html', 'insights.html', 'activities.html', 'gallery.html', 'contact.html', 'privacy.html', '404.html'];
const html = Object.fromEntries(PAGES.map((p) => [p, readFileSync(path.join(root, p), 'utf8')]));
let failures = 0;
const fail = (msg) => { failures++; console.log('  ✗', msg); };
const ok = (msg) => console.log('  ✓', msg);

// collect ids per page
const ids = {};
for (const [page, doc] of Object.entries(html)) {
  const found = [...doc.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]);
  const dupes = found.filter((v, i) => found.indexOf(v) !== i);
  ids[page] = new Set(found);
  if (dupes.length) fail(`${page}: duplicate ids: ${[...new Set(dupes)].join(', ')}`);
}
if (!failures) ok('no duplicate ids on any page');

// internal links + anchors + local assets
const referenced = new Set();
function checkRef(page, ref, kind) {
  if (!ref || ref.startsWith('http') || ref.startsWith('mailto:') || ref.startsWith('tel:') || ref.startsWith('data:')) return;
  const [file, frag] = ref.split('#');
  const cleanFile = file.split('?')[0];
  const target = cleanFile === '' ? page : cleanFile;
  referenced.add(target);
  if (!existsSync(path.join(root, target))) { fail(`${page}: missing ${kind} target ${ref}`); return; }
  if (frag && html[target] && !ids[target].has(decodeURIComponent(frag))) {
    fail(`${page}: broken anchor ${ref}`);
  }
}
for (const [page, doc] of Object.entries(html)) {
  for (const m of doc.matchAll(/ href="([^"]+)"/g)) {
    if (m[1] === '#') fail(`${page}: placeholder href="#"`);
    else checkRef(page, m[1], 'link');
  }
  for (const m of doc.matchAll(/ src="([^"]+)"/g)) checkRef(page, m[1], 'img/script');
  for (const m of doc.matchAll(/ srcset="([^"]+)"/g)) {
    for (const part of m[1].split(',')) checkRef(page, part.trim().split(/\s+/)[0], 'srcset');
  }
  for (const m of doc.matchAll(/ data-full="([^"]+)"/g)) checkRef(page, m[1], 'data-full');
  for (const m of doc.matchAll(/ imagesrcset="([^"]+)"/g)) {
    for (const part of m[1].split(',')) checkRef(page, part.trim().split(/\s+/)[0], 'preload');
  }
  // img attributes (skip JS-driven lightbox img which has no src attr)
  for (const m of doc.matchAll(/<img ([^>]+)>/g)) {
    const attrs = m[1];
    if (attrs.includes('lightbox-img')) continue;
    if (!/width="/.test(attrs)) fail(`${page}: <img> missing width: ${attrs.slice(0, 90)}`);
    if (!/height="/.test(attrs)) fail(`${page}: <img> missing height`);
    if (!/alt="/.test(attrs)) fail(`${page}: <img> missing alt`);
    if (!/srcset="/.test(attrs) && !attrs.includes('activity-abacus')) fail(`${page}: <img> missing srcset: ${attrs.slice(0, 90)}`);
  }
}
if (!failures) ok('all internal links, anchors and assets resolve');

// placeholder / stale data
const PLACEHOLDERS = ['9876543210', '919876543210', 'Rainbow Street', 'Blossom Nagar', 'Coimbatore', '© 2025', 'fonts.googleapis.com', 'fonts.gstatic.com', 'unpkg.com', 'onerror=', 'HERO.JPG', 'Copy of DSC'];
for (const [page, doc] of Object.entries(html)) {
  for (const bad of PLACEHOLDERS) if (doc.includes(bad)) fail(`${page}: contains placeholder/stale string "${bad}"`);
}
if (!failures) ok('no placeholder contact data or external font/icon requests');

// image payload report
const optDir = path.join(root, 'images', 'optimized');
let total = 0, largest = { name: '', size: 0 }, count = 0;
for (const f of readdirSync(optDir)) {
  const s = statSync(path.join(optDir, f)).size;
  total += s; count++;
  if (s > largest.size) largest = { name: f, size: s };
}
console.log(`\nimages/optimized: ${count} files, ${(total / 1048576).toFixed(2)} MB; largest ${largest.name} ${(largest.size / 1024).toFixed(0)} KB`);
if (largest.size > 300 * 1024) fail(`largest served image ${largest.name} exceeds 300 KB`);
for (const page of PAGES) {
  // Realistic payload: a browser downloads ONE width per image. Approximate with
  // the webp at the largest width <= 900 (desktop-ish), per unique slug.
  const bySlug = new Map();
  for (const m of html[page].matchAll(/images\/optimized\/([a-z0-9-]+)-(\d+)\.webp/g)) {
    const slug = m[1], w = Number(m[2]);
    if (!bySlug.has(slug)) bySlug.set(slug, []);
    bySlug.get(slug).push(w);
  }
  let payload = 0;
  for (const [slug, widthsList] of bySlug) {
    const sorted = [...new Set(widthsList)].sort((a, b) => a - b);
    const pick = sorted.filter((w) => w <= 900).pop() || sorted[0];
    const p = path.join(optDir, `${slug}-${pick}.webp`);
    if (existsSync(p)) payload += statSync(p).size;
  }
  console.log(`  ${page}: ~${(payload / 1024).toFixed(0)} KB images if every photo downloads (lazy loading cuts this further)`);
}

console.log(failures ? `\n${failures} FAILURE(S)` : '\nALL CHECKS PASSED');
process.exit(failures ? 1 : 0);
