// Downloads latin-subset woff2 for Baloo 2 + Nunito into fonts/ and
// writes the @font-face rules to css/fonts.css. Run: npm run fonts
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const dir = path.join(root, 'fonts');
await mkdir(dir, { recursive: true });

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';
const url = 'https://fonts.googleapis.com/css2?family=Baloo+2:wght@600;700;800&family=Nunito:wght@400;600;700;800&display=swap';
const css = await (await fetch(url, { headers: { 'User-Agent': UA } })).text();

// Split into @font-face blocks preceded by subset comments; keep latin only.
const blocks = css.split(/\/\*\s*/).filter(Boolean);
const faces = [];
for (const block of blocks) {
  const subset = block.split('*/')[0].trim();
  if (subset !== 'latin') continue;
  const body = block.slice(block.indexOf('*/') + 2);
  const family = body.match(/font-family:\s*'([^']+)'/)?.[1].replace(/\s+/g, '').toLowerCase();
  const weight = body.match(/font-weight:\s*(\d+)/)?.[1];
  const src = body.match(/url\((https:[^)]+)\)/)?.[1];
  if (!family || !weight || !src) continue;
  const name = `${family}-${weight}.woff2`;
  const buf = Buffer.from(await (await fetch(src)).arrayBuffer());
  await writeFile(path.join(dir, name), buf);
  faces.push({ family: body.match(/font-family:\s*'([^']+)'/)[1], weight, name, kb: (buf.length / 1024).toFixed(1) });
  console.log(name, faces.at(-1).kb + ' KB');
}
const out = faces.map(f =>
  `@font-face{font-family:'${f.family}';font-style:normal;font-weight:${f.weight};font-display:swap;src:url('../fonts/${f.name}') format('woff2');}`
).join('\n');
await writeFile(path.join(root, 'css', 'fonts.css'), out + '\n');
console.log(`css/fonts.css written (${faces.length} faces, ${faces.reduce((a, f) => a + +f.kb, 0).toFixed(0)} KB total)`);
