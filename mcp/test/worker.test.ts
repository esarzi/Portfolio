import { describe, expect, it } from 'vitest';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import worker from '../src/index';
import { MAX_BODY_BYTES, type Env } from '../src/config';

const env: Env = {};
const BASE = 'http://mcp.test';
const call = (req: Request, e: Env = env) => worker.fetch(req, e);
const H = { 'content-type': 'application/json', accept: 'application/json, text/event-stream' };
const post = (body: string) => new Request(`${BASE}/mcp`, { method: 'POST', body, headers: H });

describe('HTTP surface', () => {
  it('404 outside /mcp', async () => {
    for (const p of ['/', '/mcp/x', '/admin', '/.env']) expect((await call(new Request(BASE + p))).status).toBe(404);
  });
  it('OPTIONS preflight has CORS', async () => {
    const r = await call(new Request(`${BASE}/mcp`, { method: 'OPTIONS' }));
    expect(r.status).toBe(204);
    expect(r.headers.get('access-control-allow-origin')).toBe('*');
  });
  it('rejects GET (stateless), PUT, DELETE, PATCH with 405', async () => {
    for (const m of ['GET', 'PUT', 'DELETE', 'PATCH']) {
      expect((await call(new Request(`${BASE}/mcp`, { method: m }))).status).toBe(405);
    }
  });
  it('sets security headers', async () => {
    const r = await call(post('{}'));
    expect(r.headers.get('x-content-type-options')).toBe('nosniff');
    expect(r.headers.get('cache-control')).toBe('no-store');
    expect(r.headers.get('x-robots-tag')).toContain('noindex');
  });
  it('malformed JSON -> 400 parse error without internals', async () => {
    const r = await call(post('{not json'));
    expect(r.status).toBe(400);
    const j = (await r.json()) as { error: { code: number } };
    expect(j.error.code).toBe(-32700);
    expect(JSON.stringify(j)).not.toMatch(/stack|\.ts/i);
  });
  it('invalid JSON-RPC shape -> 4xx error, not 5xx', async () => {
    const r = await call(post('{"hello":"world"}'));
    expect(r.status).toBeGreaterThanOrEqual(400);
    expect(r.status).toBeLessThan(500);
  });
  it('oversized body (declared and streamed) -> 413', async () => {
    const big = JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'x', params: { pad: 'a'.repeat(MAX_BODY_BYTES) } });
    expect((await call(post(big))).status).toBe(413);
    const stream = new ReadableStream({
      start(c) {
        c.enqueue(new TextEncoder().encode(big));
        c.close();
      },
    });
    const r = await call(new Request(`${BASE}/mcp`, { method: 'POST', body: stream, headers: H, duplex: 'half' } as RequestInit));
    expect(r.status).toBe(413);
  });
  it('rejects JSON-RPC batch arrays', async () => {
    const batch = JSON.stringify([{ jsonrpc: '2.0', id: 1, method: 'tools/list' }]);
    const r = await call(post(batch));
    expect(r.status).toBe(400);
    expect(((await r.json()) as { error: { code: number } }).error.code).toBe(-32600);
  });
  it('Origin: allowlisted and absent pass, others 403', async () => {
    const withOrigin = (o: string, method = 'POST') =>
      new Request(`${BASE}/mcp`, { method, headers: { ...H, origin: o }, body: method === 'POST' ? '{}' : undefined });
    expect((await call(withOrigin('https://claude.ai'))).status).not.toBe(403);
    expect((await call(withOrigin('https://emmanuelsarzi.dev', 'OPTIONS'))).status).toBe(204);
    expect((await call(withOrigin('http://evil.example'))).status).toBe(403);
    expect((await call(withOrigin('http://evil.example', 'OPTIONS'))).status).toBe(403);
    expect((await call(post('{}'))).status).not.toBe(403);
  });
  it('rate limit applies to OPTIONS and GET too, keyed on IPv6 /64', async () => {
    const keys: string[] = [];
    const limited: Env = { RATE_LIMITER: { limit: async ({ key }) => (keys.push(key), { success: false }) } };
    for (const m of ['OPTIONS', 'GET']) {
      const r = await call(new Request(`${BASE}/mcp`, { method: m, headers: { 'cf-connecting-ip': '2001:db8:1:2:aaaa:bbbb:cccc:dddd' } }), limited);
      expect(r.status).toBe(429);
    }
    expect(keys).toEqual(['2001:db8:1:2::/64', '2001:db8:1:2::/64']);
  });
  it('rate limiter -> 429', async () => {
    const limited: Env = { RATE_LIMITER: { limit: async () => ({ success: false }) } };
    const r = await call(post('{}'), limited);
    expect(r.status).toBe(429);
    expect(r.headers.get('retry-after')).toBe('60');
  });
  it('internal failure -> generic 500', async () => {
    const boom: Env = {
      RATE_LIMITER: {
        limit: async () => {
          throw new Error('secret internal detail');
        },
      },
    };
    const r = await call(post('{}'), boom);
    expect(r.status).toBe(500);
    expect(await r.text()).not.toContain('secret');
  });
});

describe('MCP protocol via official SDK client', () => {
  async function connect() {
    const transport = new StreamableHTTPClientTransport(new URL(`${BASE}/mcp`), {
      fetch: (input, init) => call(new Request(input as string, init)),
    });
    const client = new Client({ name: 'test', version: '0' });
    await client.connect(transport);
    return client;
  }
  it('lists 6 read-only tools', async () => {
    const c = await connect();
    const { tools } = await c.listTools();
    expect(tools.map((x) => x.name).sort()).toEqual([
      'get_case_study', 'get_contact_links', 'get_profile', 'list_experience', 'list_projects', 'search_profile',
    ]);
    for (const x of tools) expect(x.annotations?.readOnlyHint).toBe(true);
  });
  it('calls tools', async () => {
    const c = await connect();
    const r = await c.callTool({ name: 'get_case_study', arguments: { slug: 'nebopay', lang: 'es' } });
    expect(JSON.stringify(r.content)).toContain('NeboPay');
    const s = await c.callTool({ name: 'search_profile', arguments: { query: 'apex' } });
    expect(JSON.stringify(s.content)).toContain('hits');
  });
  it('unknown tool and invalid args are errors, not crashes', async () => {
    const c = await connect();
    const bad = async (name: string, args: Record<string, unknown>) => {
      try {
        const r = await c.callTool({ name, arguments: args });
        return r.isError === true;
      } catch {
        return true;
      }
    };
    expect(await bad('delete_everything', {})).toBe(true);
    expect(await bad('get_case_study', { slug: '../../etc/passwd' })).toBe(true);
    expect(await bad('get_profile', { lang: 'fr' })).toBe(true);
    expect(await bad('search_profile', { query: 'x'.repeat(101) })).toBe(true);
    expect(await bad('search_profile', { query: 'a' })).toBe(true);
  });
});
