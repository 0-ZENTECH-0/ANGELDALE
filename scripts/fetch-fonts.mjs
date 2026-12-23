// Copies the self-hosted variable fonts from the fontsource packages into
// fonts/ and writes css/fonts.css. Run: npm run fonts
import { copyFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const dir = path.join(root, 'fonts');
await mkdir(dir, { recursive: true });

const files = [
  {
    family: 'Bricolage Grotesque',
    weight: '200 800',
    stretch: '75% 100%',
    from: 'node_modules/@fontsource-variable/bricolage-grotesque/files/bricolage-grotesque-latin-standard-normal.woff2',
    to: 'bricolage-grotesque-latin.woff2',
  },
  {
    family: 'Manrope',
    weight: '200 800',
    stretch: null,
    from: 'node_modules/@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2',
    to: 'manrope-latin.woff2',
  },
  {
    family: 'Instrument Serif',
    style: 'italic',
    weight: '400',
    stretch: null,
    from: 'node_modules/@fontsource/instrument-serif/files/instrument-serif-latin-400-italic.woff2',
    to: 'instrument-serif-italic.woff2',
  },
  {
    family: 'Instrument Serif',
    style: 'normal',
    weight: '400',
    stretch: null,
    from: 'node_modules/@fontsource/instrument-serif/files/instrument-serif-latin-400-normal.woff2',
    to: 'instrument-serif.woff2',
  },
];

const faces = [];
for (const f of files) {
  await copyFile(path.join(root, f.from), path.join(dir, f.to));
  faces.push(
    `@font-face{font-family:'${f.family}';font-style:${f.style || 'normal'};font-weight:${f.weight};${f.stretch ? `font-stretch:${f.stretch};` : ''}font-display:swap;src:url('../fonts/${f.to}') format('woff2');}`
  );
  console.log('copied', f.to);
}
await writeFile(path.join(root, 'css', 'fonts.css'), faces.join('\n') + '\n');
console.log('css/fonts.css written');
