import type { APIRoute } from 'astro';
import { resumeFor } from '../lib/content';

// Static endpoint: rendered once at build time. The e-mail is stripped on purpose
// (scraper protection); the contact page exposes it behind a small decoder.
export const GET: APIRoute = () => {
  const r = structuredClone(resumeFor('en')) as Record<string, any>;
  delete r.basics.email;
  delete r.meta?.confirmar;
  return new Response(JSON.stringify(r, null, 2), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
};
