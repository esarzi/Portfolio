import type { APIRoute } from 'astro';
import { resumeFor } from '../lib/content';

export const GET: APIRoute = () => {
  const r = structuredClone(resumeFor('es')) as Record<string, any>;
  delete r.basics.email;
  delete r.meta?.confirmar;
  return new Response(JSON.stringify(r, null, 2), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
};
