// Generates public/og.png (1200x630) from an SVG using sharp. Run `node scripts/make-og.mjs` locally and
// commit the PNG; it needs system fonts, so it is intentionally NOT part of the CI build.
import sharp from 'sharp';
import { readFileSync } from 'node:fs';
const r = JSON.parse(readFileSync(new URL('../content/resume.json', import.meta.url), 'utf8'));
const [first, ...rest] = r.basics.name.split(' ');
const name = `${first} ${rest[rest.length - 1]}`;
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
<rect width="1200" height="630" fill="#0d151c"/>
<text x="80" y="300" font-family="Arial, Helvetica, sans-serif" font-weight="800" font-size="132" letter-spacing="-5" fill="#e7edf1">${esc(name)}</text>
<text x="84" y="372" font-family="Arial, Helvetica, sans-serif" font-weight="400" font-size="38" fill="#9db0bd">${esc(r.basics.label)}</text>
<path d="M80 480H620L650 480L670 450L690 480H820L845 480L875 410L910 490L940 480H1120" fill="none" stroke="#26353f" stroke-width="4" stroke-linejoin="round"/>
<path d="M845 480L875 410L910 490L940 480" fill="none" stroke="#f2b824" stroke-width="6" stroke-linejoin="round"/>
<text x="84" y="570" font-family="Arial, Helvetica, sans-serif" font-size="30" fill="#9db0bd">emmanuelsarzi.dev</text>
</svg>`;
await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toFile(new URL('../public/og.png', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'));
console.log('og.png written');
