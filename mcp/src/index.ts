// Stateless, public, read-only MCP endpoint (Streamable HTTP, JSON responses). No LLM calls, no storage.
import { WebStandardStreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js';
import { buildServer } from './server';
import { MAX_BODY_BYTES, type Env } from './config';


const SECURITY_HEADERS: Record<string, string> = {
  'X-Content-Type-Options': 'nosniff',
  'Cache-Control': 'no-store',
  'X-Robots-Tag': 'noindex, nofollow',
  'Referrer-Policy': 'no-referrer',
  'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'",
  'Cross-Origin-Resource-Policy': 'cross-origin',
};
const CORS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Accept, Mcp-Protocol-Version, Mcp-Session-Id',
  'Access-Control-Max-Age': '86400',
};

function respond(status: number, body: BodyInit | null, extra: Record<string, string> = {}): Response {
  return new Response(body, { status, headers: { ...SECURITY_HEADERS, ...CORS, ...extra } });
}
const rpcError = (status: number, code: number, message: string, extra: Record<string, string> = {}) =>
  respond(status, JSON.stringify({ jsonrpc: '2.0', error: { code, message }, id: null }), {
    'Content-Type': 'application/json',
    ...extra,
  });

/** Reads at most MAX_BODY_BYTES; returns undefined if the body is larger (never buffers more than the cap plus one chunk). */
async function readCapped(req: Request): Promise<string | undefined> {
  const declared = Number(req.headers.get('content-length'));
  if (Number.isFinite(declared) && declared > MAX_BODY_BYTES) return undefined;
  if (!req.body) return '';
  const reader = req.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > MAX_BODY_BYTES) {
      await reader.cancel();
      return undefined;
    }
    chunks.push(value);
  }
  const buf = new Uint8Array(total);
  let off = 0;
  for (const c of chunks) {
    buf.set(c, off);
    off += c.byteLength;
  }
  return new TextDecoder().decode(buf);
}

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    try {
      const url = new URL(req.url);
      if (url.pathname !== '/mcp') return respond(404, 'Not found', { 'Content-Type': 'text/plain; charset=utf-8' });
      if (req.method === 'OPTIONS') return respond(204, null);
      if (req.method !== 'POST') {
        // GET is accepted by the router but this server is stateless: no server-initiated SSE stream is offered
        // (405 is the spec-allowed answer). Any other method is rejected the same way.
        return rpcError(405, -32000, 'Method not allowed; this server is stateless, use POST.', {
          Allow: 'POST, OPTIONS',
        });
      }

      if (env.RATE_LIMITER) {
        const ip = req.headers.get('cf-connecting-ip') ?? 'unknown';
        const { success } = await env.RATE_LIMITER.limit({ key: ip });
        if (!success) {
          return rpcError(429, -32000, 'Rate limit exceeded. Try again in a minute.', { 'Retry-After': '60' });
        }
      }

      const raw = await readCapped(req);
      if (raw === undefined) return rpcError(413, -32000, `Request body too large (max ${MAX_BODY_BYTES} bytes).`);
      let parsed: unknown;
      try {
        parsed = JSON.parse(raw);
      } catch {
        return rpcError(400, -32700, 'Parse error.');
      }

      const server = buildServer();
      const transport = new WebStandardStreamableHTTPServerTransport({
        sessionIdGenerator: undefined,
        enableJsonResponse: true,
      });
      await server.connect(transport);
      const res = await transport.handleRequest(req, { parsedBody: parsed });
      const headers = new Headers(res.headers);
      for (const [k, v] of Object.entries({ ...SECURITY_HEADERS, ...CORS })) headers.set(k, v);
      return new Response(res.body, { status: res.status, headers });
    } catch {
      // Generic message only: no stack traces, no internals.
      return rpcError(500, -32603, 'Internal error.');
    }
  },
} satisfies ExportedHandler<Env>;
