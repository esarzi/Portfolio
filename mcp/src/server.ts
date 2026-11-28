import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { SLUGS } from './data';
import * as t from './tools';

const lang = z.enum(['en', 'es']).default('en').describe('Language: "en" (default) or "es".');
const annotations = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false, title: undefined };
const text = (s: string) => ({ content: [{ type: 'text' as const, text: s }] });

export function buildServer(): McpServer {
  const s = new McpServer({ name: 'emmanuelsarzi-profile', version: '1.0.0' }, {
    instructions: 'Read-only public professional profile of Emmanuel Sarzi (Salesforce / AI-augmented software engineer). Static data, no LLM behind it.',
  });
  const a = (title: string) => ({ ...annotations, title });

  s.registerTool('get_profile', {
    title: 'Get profile', description: 'Name, headline, summary, skills, languages, education and certificates.',
    inputSchema: { lang }, annotations: a('Get profile'),
  }, ({ lang }) => text(t.getProfile(lang)));

  s.registerTool('list_experience', {
    title: 'List experience', description: 'Work history with highlights.',
    inputSchema: { lang }, annotations: a('List experience'),
  }, ({ lang }) => text(t.listExperience(lang)));

  s.registerTool('list_projects', {
    title: 'List projects', description: 'Personal and independent projects.',
    inputSchema: { lang }, annotations: a('List projects'),
  }, ({ lang }) => text(t.listProjects(lang)));

  s.registerTool('get_case_study', {
    title: 'Get case study', description: `Full case study by slug. Valid slugs: ${SLUGS.join(', ')}.`,
    inputSchema: { slug: z.enum(SLUGS), lang }, annotations: a('Get case study'),
  }, ({ slug, lang }) => {
    const r = t.getCaseStudy(slug, lang);
    return r ? text(r) : { isError: true, ...text('Case study not found.') };
  });

  s.registerTool('search_profile', {
    title: 'Search profile', description: 'Case-insensitive keyword search (all terms must match) across the profile and case studies. No AI involved.',
    inputSchema: { query: z.string().trim().min(2).max(100), lang }, annotations: a('Search profile'),
  }, ({ query, lang }) => text(t.searchProfile(query, lang)));

  s.registerTool('get_contact_links', {
    title: 'Get contact links', description: 'Public links only: LinkedIn, Trailblazer and the website. No e-mail or phone.',
    inputSchema: { lang }, annotations: a('Get contact links'),
  }, ({ lang }) => text(t.getContactLinks(lang)));

  return s;
}
