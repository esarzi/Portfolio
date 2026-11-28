# emmanuelsarzi-mcp

Public, **read-only** [MCP](https://modelcontextprotocol.io) server for Emmanuel Sarzi's professional profile, so any AI agent can query it. A separate Cloudflare Worker (not the static site).

**Guarantees:** never calls an LLM; serves only public profile data (the e-mail, phone and address are stripped at build time and a build check refuses any e-mail-like string); stateless (no Durable Objects, KV, D1 or sessions); runs on the Workers free plan ($0).

## Endpoint

`POST https://emmanuelsarzi-mcp.ewsarzi.workers.dev/mcp` (Streamable HTTP, JSON responses). `GET` returns 405 (no server-initiated stream), every other path is 404.

| Tool | Input | Returns |
|---|---|---|
| `get_profile` | `lang?` | name, headline, summary, skills, languages, education, certificates |
| `list_experience` | `lang?` | work history with highlights |
| `list_projects` | `lang?` | personal projects |
| `get_case_study` | `slug` (enum), `lang?` | full case study |
| `search_profile` | `query` (2-100 chars), `lang?` | keyword hits (all terms, case-insensitive substring) |
| `get_contact_links` | `lang?` | LinkedIn, Trailblazer, site only |

`lang` is `en` (default) or `es`. All tools are annotated `readOnlyHint: true`.

## Connect from Claude

Claude (claude.ai / Claude Desktop), recommended: Settings > Connectors > Add custom connector, URL `https://emmanuelsarzi-mcp.ewsarzi.workers.dev/mcp`. No extra software.

Claude Code:

```powershell
claude mcp add --transport http emmanuelsarzi https://emmanuelsarzi-mcp.ewsarzi.workers.dev/mcp
```

Stdio-only clients (bridge, pinned to an exact release and without `-y`, so npx asks before installing):

```json
{ "mcpServers": { "emmanuelsarzi": { "command": "npx", "args": ["mcp-remote@0.17.2", "https://emmanuelsarzi-mcp.ewsarzi.workers.dev/mcp"] } } }
```

## Local development

Requires Node 24 and npm 11 (`engine-strict`; `ignore-scripts=true`, so chained scripts are explicit).

```powershell
cd mcp
npm ci
npm run typecheck   # builds src/data.generated.json from ../content, then tsc
npm test            # vitest: tool unit tests + HTTP/protocol tests using the official SDK client
npm run dev         # wrangler dev on http://127.0.0.1:8787/mcp
npm run deploy:dry  # wrangler deploy --dry-run
```

`src/data.generated.json` is generated (git-ignored) from `../content/resume.json`, `resume.es.json` and `case-studies.md` by `scripts/build-data.mjs`, using an allowlist of public fields.

## Deploy (Cloudflare dashboard)

1. Workers & Pages > Create > Import a repository > `esarzi/Portfolio`.
2. Project name `emmanuelsarzi-mcp` (must match `name` in `wrangler.jsonc`), production branch `main`.
3. **Root directory: `mcp`**. Build command: `npm ci && npm run build:data`. Deploy command: `npx wrangler deploy`.
4. Set the build environment variable `NODE_VERSION=24` if the build image is older.
5. After the first deploy check `https://emmanuelsarzi-mcp.ewsarzi.workers.dev/mcp` with the Claude command above. If your workers.dev subdomain is not `ewsarzi`, update the URL in `src/pages/llms.txt.ts` and this README.

## Security notes

- Input: every tool argument is validated with zod (enum for `lang` and slugs, 2-100 chars for `query`); request body capped at 4 KB (declared and streamed); tool output capped at 20 000 characters; at most 10 search hits.
- Errors are generic JSON-RPC errors; no stack traces or internals.
- CORS `*` (public data, no credentials, no cookies); `nosniff`, `Cache-Control: no-store`, `X-Robots-Tag: noindex`, restrictive CSP.
- `preview_urls: false`, `send_metrics: false`, observability on at 1% head sampling with no custom logs (abuse stays visible; no bodies or queries are logged by this code).
- **Origin check:** requests with an `Origin` header outside `ALLOWED_ORIGINS` (`src/config.ts`) get 403; requests without one (non-browser clients) pass. JSON-RPC batch arrays are rejected with `-32600` (batching was removed from MCP).
- **Known limit:** Workers Free caps the account at 100,000 requests/day; a flood can exhaust it and the MCP goes down until 00:00 UTC (the static site is unaffected). Accepted as the $0 failure mode; never move this account to Paid without a spending limit.
- **Rate limiting:** Workers Rate Limiting binding `RATE_LIMITER`, 30 requests / 60 s per client key, applied to every method on `/mcp` (POST, GET, OPTIONS); IPv6 clients are keyed on their /64. Available on the free plan. Limits are per Cloudflare location and approximate, which is fine here. If the binding were unavailable the code skips limiting; Cloudflare's free-plan request cap (100k/day) is the backstop, and you can add a WAF rate-limiting rule on the zone later.
- Dependencies are pinned exactly (`@modelcontextprotocol/sdk`, `zod`); CI runs `npm audit` and `npm audit signatures` as blocking steps.

## Why the official SDK and not `agents`

Both can run stateless without Durable Objects. `@modelcontextprotocol/sdk` was chosen because its web-standard transport (`WebStandardStreamableHTTPServerTransport`) is the reference implementation, and only a small part of it is bundled (about 250 KiB gzipped for the Worker). `agents` pulls in a larger, faster-moving dependency tree (partysocket, mimetext, postal-mime, capnweb, OpenTelemetry...) built around Durable Objects, which this server deliberately avoids. The SDK's install tree is larger than its bundle (express, hono, etc. are installed but never imported), which is why the audit gate covers all dependencies.
