// Tiny, dependency-free Markdown subset used by the content files.
// Output is always HTML-escaped first, so set:html on its result is safe.
import { path, type Lang } from '../i18n/ui';

export type Block =
  | { t: 'p'; text: string }
  | { t: 'ul'; items: string[] }
  | { t: 'quote'; text: string }
  | { t: 'h3'; text: string }
  | { t: 'code'; text: string };

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function inline(src: string, lang: Lang): string {
  let s = esc(src);
  s = s.replace(/`([^`]+)`/g, '<code>$1</code>');
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  s = s.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_m, text: string, href: string) => {
    if (href === 'ai-engineering.md') return `<a href="${path(lang, 'ai')}">${text}</a>`;
    if (href === 'case-studies.md') return `<a href="${path(lang, 'cases')}">${text}</a>`;
    return text; // any other link target is dropped; only the text is kept
  });
  return s;
}

export function parseBlocks(lines: string[]): Block[] {
  const out: Block[] = [];
  let para: string[] = [];
  const flush = () => {
    if (para.length) out.push({ t: 'p', text: para.join(' ') });
    para = [];
  };
  let fence: string[] | null = null;
  for (const raw of lines) {
    const line = raw.trimEnd();
    if (/^```/.test(line.trim())) {
      if (fence) { out.push({ t: 'code', text: fence.join('\n') }); fence = null; }
      else { flush(); fence = []; }
      continue;
    }
    if (fence) { fence.push(raw.replace(/\s+$/, '')); continue; }
    if (!line.trim() || /^---+$/.test(line.trim())) { flush(); continue; }
    if (line.startsWith('# ')) { flush(); continue; } // document titles are not rendered
    if (line.startsWith('### ')) { flush(); out.push({ t: 'h3', text: line.slice(4).trim() }); continue; }
    if (line.startsWith('> ')) { flush(); out.push({ t: 'quote', text: line.slice(2).trim() }); continue; }
    if (line.startsWith('- ')) {
      flush();
      const last = out[out.length - 1];
      if (last && last.t === 'ul') last.items.push(line.slice(2).trim());
      else out.push({ t: 'ul', items: [line.slice(2).trim()] });
      continue;
    }
    para.push(line.trim());
  }
  flush();
  return out;
}

/** Split lines into `## English` / `## Español` buckets. Lines before the first heading go to `pre`. */
export function splitLangs(lines: string[]): { pre: string[]; en: string[]; es: string[] } {
  const res = { pre: [] as string[], en: [] as string[], es: [] as string[] };
  let cur: keyof typeof res = 'pre';
  for (const l of lines) {
    if (/^## English\s*$/.test(l)) cur = 'en';
    else if (/^## Espa(ñ|n)ol\s*$/.test(l)) cur = 'es';
    else res[cur].push(l);
  }
  return res;
}
