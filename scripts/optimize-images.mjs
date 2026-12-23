// Generates responsive AVIF/WebP/JPEG derivatives into images/optimized/.
// Sources live in images/ (originals) — run BEFORE moving originals out:
//   npm run optimize:images
// Slug map follows WEBSITE-DEFECTS-AND-FIX-GUIDE.txt §4.2.
import sharp from 'sharp';
import { mkdir, stat } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = path.join(root, 'images', 'optimized');
await mkdir(outDir, { recursive: true });

// [sourceFile, slug, mainWidths, lightboxWidths?] — lightbox tier ships AVIF+WebP only.
const GALLERY = (src, slug) => [src, slug, [400, 800], [1200]];
const JOBS = [
  ['hero-desktop.jpg', 'hero-desktop', [600, 900, 1200]],
  ['hero-mobile.jpg', 'hero-mobile', [480, 720, 900]],
  ['HERO.JPG', 'about-classroom', [600, 900, 1200]],
  // Annual Day
  GALLERY('A1.JPG', 'annual-day-01'), GALLERY('A2.JPG', 'annual-day-02'),
  GALLERY('A3.JPG', 'annual-day-03'), GALLERY('A5.JPG', 'annual-day-04'),
  GALLERY('A6.JPG', 'annual-day-05'),
  // Rath Yatra
  GALLERY('DSC_9086.JPG', 'rath-yatra-01'), GALLERY('DSC_9092.JPG', 'rath-yatra-02'),
  GALLERY('DSC_9117.JPG', 'rath-yatra-03'), GALLERY('DSC_9126.JPG', 'rath-yatra-04'),
  GALLERY('DSC_9143.JPG', 'rath-yatra-05'),
  // Rabindra Jayanti
  GALLERY('DSC_5390.JPG', 'rabindra-jayanti-01'), GALLERY('DSC_5404.JPG', 'rabindra-jayanti-02'),
  GALLERY('DSC_5457.JPG', 'rabindra-jayanti-03'), GALLERY('DSC_5450.JPG', 'rabindra-jayanti-04'),
  GALLERY('DSC_5459.JPG', 'rabindra-jayanti-05'),
  // Events
  GALLERY('Copy of DSC_3420.JPG', 'events-01'), GALLERY('Copy of DSC_3426.JPG', 'events-02'),
  GALLERY('Copy of DSC_3432.JPG', 'events-03'), GALLERY('Copy of DSC_3440.JPG', 'events-04'),
  GALLERY('Copy of DSC_3453.JPG', 'events-05'),
  // Home preview extra (1599x899 source)
  GALLERY('WhatsApp Image 2026-08-21 at 11.53.14.jpeg', 'preview-play'),
  // Activities (1024px sources misnamed .png, actually JPEG — sharp sniffs content)
  ['art-craft.png', 'activity-art-craft', [600, 900]],
  ['storytelling.png', 'activity-storytelling', [600, 900]],
  ['dance-music.png', 'activity-dance-music', [600, 900]],
  ['outdoor-play.png', 'activity-outdoor-play', [600, 900]],
];

const FORMATS = {
  avif: (img) => img.avif({ quality: 44, effort: 4 }),
  webp: (img) => img.webp({ quality: 74 }),
  jpg: (img) => img.jpeg({ quality: 77, mozjpeg: true }),
};

let count = 0, bytes = 0, maxFile = 0, maxName = '';
async function emit(srcPath, slug, w, ext) {
  const out = path.join(outDir, `${slug}-${w}.${ext}`);
  await FORMATS[ext](sharp(srcPath).rotate().resize({ width: w })).toFile(out);
  const s = await stat(out);
  count++; bytes += s.size;
  if (s.size > maxFile) { maxFile = s.size; maxName = `${slug}-${w}.${ext}`; }
}
const srcOf = (src) => {
  const orig = path.join(root, 'originals', src);
  return existsSync(orig) ? orig : path.join(root, 'images', src);
};
for (const [src, slug, widths, lightboxWidths = []] of JOBS) {
  const srcPath = srcOf(src);
  const meta = await sharp(srcPath).metadata();
  for (const w of widths) {
    if (w > meta.width) continue;
    for (const ext of Object.keys(FORMATS)) await emit(srcPath, slug, w, ext);
  }
  for (const w of lightboxWidths) {
    if (w > meta.width) continue;
    for (const ext of ['avif', 'webp']) await emit(srcPath, slug, w, ext);
  }
  console.log(`${slug.padEnd(24)} from ${src} (${meta.width}x${meta.height})`);
}

// OG social image: 1200x630 crop from hero-desktop
{
  const out = path.join(outDir, 'og-image.jpg');
  await sharp(srcOf('hero-desktop.jpg'))
    .resize(1200, 630, { fit: 'cover', position: 'attention' })
    .jpeg({ quality: 82, mozjpeg: true }).toFile(out);
  const s = await stat(out);
  count++; bytes += s.size;
  console.log(`og-image.jpg (${(s.size / 1024).toFixed(0)} KB)`);
}
console.log(`\n${count} files, ${(bytes / 1048576).toFixed(2)} MB total. Largest: ${maxName} ${(maxFile / 1024).toFixed(0)} KB`);
