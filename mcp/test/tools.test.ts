import { describe, expect, it } from 'vitest';
import * as t from '../src/tools';
import { data, SLUGS } from '../src/data';

describe('data', () => {
  it('never contains an e-mail address or phone', () => {
    const all = JSON.stringify(data);
    expect(all).not.toMatch(/[\w.+-]+@[\w-]+\.[\w.]+/);
    expect(all).not.toMatch(/gmail/i);
    expect(all).not.toMatch(/\+?\d[\d\s().-]{8,}\d/);
  });
  it('has the three case studies', () => {
    expect(SLUGS).toEqual(['docuprint-somial', 'enhanced-conversations', 'nebopay']);
  });
});

describe('tools', () => {
  it('get_profile en/es', () => {
    expect(JSON.parse(t.getProfile('en')).name).toBe('Emmanuel Sarzi');
    expect(t.getProfile('es')).toContain('Nativo');
  });
  it('list_experience', () => {
    expect(JSON.parse(t.listExperience('en'))[0].company).toBe('Capgemini');
  });
  it('list_projects', () => {
    expect(t.listProjects('en')).toContain('NeboPay');
  });
  it('get_case_study returns text per language, undefined for unknown', () => {
    expect(t.getCaseStudy('docuprint-somial', 'en')).toContain('Somial');
    expect(t.getCaseStudy('docuprint-somial', 'es')).toContain('Contexto');
    expect(t.getCaseStudy('nope', 'en')).toBeUndefined();
  });
  it('get_contact_links exposes only LinkedIn, Trailblazer and site', () => {
    const r = JSON.parse(t.getContactLinks('en'));
    expect(r.links.map((l: { network: string }) => l.network).sort()).toEqual(['LinkedIn', 'Trailblazer']);
    expect(r.site).toMatch(/^https:\/\//);
  });
  it('search_profile finds, ANDs terms, is case-insensitive and caps hits', () => {
    expect(JSON.parse(t.searchProfile('SOMIAL', 'en')).count).toBeGreaterThan(0);
    expect(JSON.parse(t.searchProfile('somial zzzzqq', 'en')).count).toBe(0);
    expect(JSON.parse(t.searchProfile('an', 'en')).hits.length).toBeLessThanOrEqual(t.MAX_SEARCH_HITS);
  });
  it('clip caps size', () => {
    expect(t.clip('x'.repeat(100_000)).length).toBeLessThan(t.MAX_RESULT_CHARS + 20);
  });
});
