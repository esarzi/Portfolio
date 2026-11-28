import resumeEn from '../../content/resume.json';
import resumeEs from '../../content/resume.es.json';
import casesRaw from '../../content/case-studies.md?raw';
import aiRaw from '../../content/ai-engineering.md?raw';
import { parseBlocks, splitLangs, type Block } from './md';
import { caseSlugs, type CaseSlug, type Lang } from '../i18n/ui';

export type Resume = typeof resumeEn;
export const resumes: Record<Lang, Resume> = { en: resumeEn, es: resumeEs as Resume };
export const resumeFor = (lang: Lang) => resumes[lang];

/** A link whose URL or username is empty or still carries a [CONFIRMAR…] marker is hidden. */
export const isConfirmed = (s: string | undefined) => !!s && !/confirmar/i.test(s);

export function profile(lang: Lang, network: string) {
  const p = resumes[lang].basics.profiles.find((x) => x.network === network);
  return p && isConfirmed(p.url) && isConfirmed(p.username) ? p : undefined;
}

export interface Section { title: string; blocks: Block[] }
export interface CaseStudy {
  slug: CaseSlug;
  titleEn: string;
  quote: Record<Lang, string | undefined>;
  sections: Record<Lang, Section[]>;
}

const lines = (raw: string) => raw.split(/\r?\n/);

/** Group blocks into sections led by a bold "**Label.**" paragraph. */
function caseSections(blocks: Block[]): Section[] {
  const out: Section[] = [];
  for (const b of blocks) {
    if (b.t === 'quote') continue;
    if (b.t === 'p') {
      const m = b.text.match(/^\*\*(.+?)\.\*\*\s*(.*)$/);
      if (m) { out.push({ title: m[1], blocks: m[2] ? [{ t: 'p', text: m[2] }] : [] }); continue; }
    }
    if (out.length) out[out.length - 1].blocks.push(b);
  }
  return out;
}

const quoteOf = (bl: Block[]) => {
  const b = bl.find((x) => x.t === 'quote');
  return b && b.t === 'quote' ? b.text : undefined;
};

function parseCases(): CaseStudy[] {
  const chunks: { title: string; lines: string[] }[] = [];
  for (const l of lines(casesRaw)) {
    const m = l.match(/^# \d+\.\s+(.+)$/);
    if (m) chunks.push({ title: m[1].trim(), lines: [] });
    else if (chunks.length) chunks[chunks.length - 1].lines.push(l);
  }
  if (chunks.length !== caseSlugs.length) {
    throw new Error(`case-studies.md has ${chunks.length} cases, expected ${caseSlugs.length}`);
  }
  return chunks.map((c, i) => {
    const { pre, en, es } = splitLangs(c.lines);
    const enBlocks = parseBlocks(en);
    const esBlocks = parseBlocks(es);
    return {
      slug: caseSlugs[i],
      titleEn: c.title,
      quote: { en: quoteOf(enBlocks) ?? quoteOf(parseBlocks(pre)), es: quoteOf(esBlocks) },
      sections: { en: caseSections(enBlocks), es: caseSections(esBlocks) },
    };
  });
}
export const cases: CaseStudy[] = parseCases();

export interface AiPage { intro: Block[]; sections: Section[] }
function parseAi(): Record<Lang, AiPage> {
  const { en, es } = splitLangs(lines(aiRaw));
  const build = (ls: string[]): AiPage => {
    const intro: Block[] = [];
    const sections: Section[] = [];
    for (const b of parseBlocks(ls)) {
      if (b.t === 'h3') sections.push({ title: b.text, blocks: [] });
      else if (sections.length) sections[sections.length - 1].blocks.push(b);
      else intro.push(b);
    }
    return { intro, sections };
  };
  return { en: build(en), es: build(es) };
}
export const aiPages = parseAi();
