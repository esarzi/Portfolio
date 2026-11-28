import raw from './data.generated.json';

export type Lang = 'en' | 'es';
export interface Resume {
  name: string; label: string; summary: string; country: string;
  work: { company: string; position: string; location: string; startDate: string; endDate: string; summary: string; highlights: string[] }[];
  projects: { name: string; description: string; summary: string; highlights: string[]; keywords: string[] }[];
  education: { institution: string; area: string; studyType: string; startDate: string; endDate: string }[];
  certificates: { name: string; issuer: string }[];
  skills: { name: string; keywords: string[] }[];
  languages: { language: string; fluency: string }[];
  links: { network: string; url: string }[];
}
export interface CaseStudy { slug: string; title: string; en: string; es: string }
export interface Data { site: string; en: Resume; es: Resume; cases: CaseStudy[] }

export const data = raw as Data;
export const SLUGS = data.cases.map((c) => c.slug) as [string, ...string[]];
