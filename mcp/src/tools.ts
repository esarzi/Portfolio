// Pure, synchronous, read-only tool logic over the bundled public data. No network, no LLM, no storage.
import { data, type Lang } from './data';

export const MAX_RESULT_CHARS = 20_000;
export const MAX_SEARCH_HITS = 10;

export function clip(text: string): string {
  return text.length <= MAX_RESULT_CHARS ? text : text.slice(0, MAX_RESULT_CHARS) + '\n…[truncated]';
}
const json = (v: unknown) => clip(JSON.stringify(v, null, 2));

export function getProfile(lang: Lang): string {
  const r = data[lang];
  return json({
    name: r.name, headline: r.label, summary: r.summary, country: r.country,
    skills: r.skills, languages: r.languages, education: r.education, certificates: r.certificates,
  });
}
export const listExperience = (lang: Lang) => json(data[lang].work);
export const listProjects = (lang: Lang) => json(data[lang].projects);
export const getContactLinks = (lang: Lang) =>
  json({ site: data.site, links: data[lang].links, note: 'E-mail and phone are intentionally not published; use the site contact page.' });

export function getCaseStudy(slug: string, lang: Lang): string | undefined {
  const c = data.cases.find((x) => x.slug === slug);
  return c ? clip(`# ${c.title}\n\n${c[lang]}`) : undefined;
}

interface Doc { kind: string; ref: string; text: string }
function docs(lang: Lang): Doc[] {
  const r = data[lang];
  return [
    { kind: 'profile', ref: 'get_profile', text: [r.label, r.summary].join('\n') },
    ...r.work.map((w) => ({ kind: 'experience', ref: `list_experience: ${w.company}`, text: [w.company, w.position, w.summary, ...w.highlights].join('\n') })),
    ...r.projects.map((p) => ({ kind: 'project', ref: `list_projects: ${p.name}`, text: [p.name, p.description, ...p.highlights, ...p.keywords].join('\n') })),
    ...r.skills.map((s) => ({ kind: 'skills', ref: `get_profile: ${s.name}`, text: [s.name, ...s.keywords].join('\n') })),
    ...data.cases.map((c) => ({ kind: 'case_study', ref: `get_case_study: ${c.slug}`, text: `${c.title}\n${c[lang]}` })),
  ];
}

/** Plain case-insensitive keyword match: every whitespace-separated term must appear (AND). No LLM, no ranking model. */
export function searchProfile(query: string, lang: Lang): string {
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  const hits = [];
  for (const d of docs(lang)) {
    const lower = d.text.toLowerCase();
    if (!terms.every((t) => lower.includes(t))) continue;
    const idx = lower.indexOf(terms[0]!);
    const start = Math.max(0, idx - 80);
    hits.push({ kind: d.kind, ref: d.ref, snippet: d.text.slice(start, start + 240).replace(/\s+/g, ' ').trim() });
    if (hits.length >= MAX_SEARCH_HITS) break;
  }
  return json({ query, count: hits.length, hits });
}
