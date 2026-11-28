// Copies the shared content (../content) into ./content so the repo is self-contained.
// Run `npm run sync` after the content changes upstream. Never edit ./content by hand.
import { cpSync, existsSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = join(root, '..', 'content');
const dst = join(root, 'content');
if (!existsSync(src)) { console.error('No ../content folder found; nothing synced.'); process.exit(1); }
mkdirSync(dst, { recursive: true });
for (const f of ['resume.json', 'resume.es.json', 'case-studies.md', 'ai-engineering.md']) cpSync(join(src, f), join(dst, f));
console.log('Content synced.');
