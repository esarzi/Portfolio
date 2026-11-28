import type { APIRoute } from 'astro';
import { resumeFor, profile, cases } from '../lib/content';
import { path } from '../i18n/ui';

export const GET: APIRoute = ({ site }) => {
  const abs = (p: string) => new URL(p, site).href;
  const r = resumeFor('en');
  const links = ['LinkedIn', 'Trailblazer'].map((n) => profile('en', n)).filter(Boolean);
  const body = `# ${r.basics.name}

> ${r.basics.label}. ${r.basics.summary}

Spanish is the default language of this site (/). English version under /en/. The e-mail address is not published in machine-readable files; use the contact page.

## Pages
- [Home (ES)](${abs(path('es', 'home'))}) / [Home (EN)](${abs(path('en', 'home'))})
- [Experience](${abs(path('en', 'experience'))}): work history, skills, education
- [Projects](${abs(path('en', 'projects'))}): NeboPay, an independent personal project
- [Case studies](${abs(path('en', 'cases'))}): ${cases.map((c) => c.titleEn).join('; ')}
- [How I work with AI](${abs(path('en', 'ai'))})
- [Contact](${abs(path('en', 'contact'))})

## Data
- [resume.json](${abs('/resume.json')}): JSON Resume (English), [resume.es.json](${abs('/resume.es.json')}) (Spanish)
${links.map((l) => `- [${l!.network}](${l!.url})`).join('\n')}

## Para agentes de IA / For AI agents
- MCP server (Streamable HTTP, read-only, public profile data only, no AI behind it): https://emmanuelsarzi-mcp.ewsarzi.workers.dev/mcp
- Tools: get_profile, list_experience, list_projects, get_case_study, search_profile, get_contact_links (optional lang: en | es).
- Claude (claude.ai / Claude Desktop): add it as a custom connector (Settings > Connectors > Add custom connector) with the URL above. No extra software needed.
- Claude Code: claude mcp add --transport http emmanuelsarzi https://emmanuelsarzi-mcp.ewsarzi.workers.dev/mcp
- Clients with stdio only: bridge with the pinned mcp-remote release (claude_desktop_config.json):
\`\`\`json
{ "mcpServers": { "emmanuelsarzi": { "command": "npx", "args": ["mcp-remote@0.17.2", "https://emmanuelsarzi-mcp.ewsarzi.workers.dev/mcp"] } } }
\`\`\`

## Notes
- NeboPay is an independent project built outside working hours; it is not affiliated with any employer or client.
- Languages: ${r.languages.map((l) => `${l.language} (${l.fluency})`).join('; ')}.
`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
