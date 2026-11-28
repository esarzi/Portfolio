// Builds src/data.generated.json from ../content (resume.json, resume.es.json, case-studies.md).
// Only PUBLIC fields are copied (allowlist). basics.email and anything else is dropped.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = new URL('../../content/', import.meta.url);
const read = (f) => readFileSync(new URL(f, root), 'utf8');
const SLUGS = ['docuprint-somial', 'enhanced-conversations', 'nebopay'];
const PUBLIC_NETWORKS = new Set(['LinkedIn', 'Trailblazer']);
const SITE = JSON.parse(read('resume.json')).basics.url;
const str = (v) => (typeof v === 'string' ? v : '');
const strs = (a) => (Array.isArray(a) ? a.filter((x) => typeof x === 'string') : []);
const confirmed = (s) => !!s && !/confirmar/i.test(s);

function resume(file) {
  const r = JSON.parse(read(file));
  const b = r.basics ?? {};
  return {
    name: str(b.name),
    label: str(b.label),
    summary: str(b.summary),
    country: str(b.location?.countryCode),
    work: (r.work ?? []).map((w) => ({
      company: str(w.name), position: str(w.position), location: str(w.location),
      startDate: str(w.startDate), endDate: str(w.endDate), summary: str(w.summary), highlights: strs(w.highlights),
    })),
    projects: (r.projects ?? []).map((p) => ({
      name: str(p.name), description: str(p.description), summary: str(p.summary),
      highlights: strs(p.highlights), keywords: strs(p.keywords),
    })),
    education: (r.education ?? []).map((e) => ({
      institution: str(e.institution), area: str(e.area), studyType: str(e.studyType),
      startDate: str(e.startDate), endDate: str(e.endDate),
    })),
    certificates: (r.certificates ?? []).map((c) => ({ name: str(c.name), issuer: str(c.issuer) })),
    skills: (r.skills ?? []).map((s) => ({ name: str(s.name), keywords: strs(s.keywords) })),
    languages: (r.languages ?? []).map((l) => ({ language: str(l.language), fluency: str(l.fluency) })),
    links: (b.profiles ?? [])
      .filter((p) => PUBLIC_NETWORKS.has(p.network) && confirmed(p.url))
      .map((p) => ({ network: p.network, url: p.url })),
  };
}

/** case-studies.md: "# N. Title" chunks, each with "## English" / "## Español" parts. */
function cases() {
  const chunks = [];
  for (const l of read('case-studies.md').split(/\r?\n/)) {
    const m = l.match(/^# \d+\.\s+(.+)$/);
    if (m) chunks.push({ title: m[1].trim(), lines: [] });
    else if (chunks.length) chunks.at(-1).lines.push(l);
  }
  if (chunks.length !== SLUGS.length) throw new Error(`expected ${SLUGS.length} case studies, got ${chunks.length}`);
  return chunks.map((c, i) => {
    const parts = { en: [], es: [] };
    let cur = null;
    for (const l of c.lines) {
      if (/^## English\s*$/.test(l)) cur = 'en';
      else if (/^## Espa(ñ|n)ol\s*$/.test(l)) cur = 'es';
      else if (l.trim() === '---') cur = cur;
      else if (cur) parts[cur].push(l);
    }
    const clean = (ls) => ls.join('\n').replace(/\[([^\]]+)\]\([^)]*\.md\)/g, '$1').trim();
    return { slug: SLUGS[i], title: c.title, en: clean(parts.en), es: clean(parts.es) };
  });
}

const data = { site: SITE, en: resume('resume.json'), es: resume('resume.es.json'), cases: cases() };
const json = JSON.stringify(data);
if (/@[\w-]+\.\w+/.test(json.replace(/@[a-z]+\//g, ''))) {
  // Defence in depth: no e-mail-looking string may reach the bundle.
  throw new Error('build-data: e-mail-like string found in output; refusing to write');
}
if (/\+?\d[\d\s().-]{7,}\d/.test(json)) {
  throw new Error('build-data: phone-like string found in output; refusing to write');
}
writeFileSync(fileURLToPath(new URL('../src/data.generated.json', import.meta.url)), json);
console.log(`data.generated.json: ${json.length} bytes, ${data.cases.length} cases`);
