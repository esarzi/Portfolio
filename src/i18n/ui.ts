export type Lang = 'es' | 'en';
export const langs: Lang[] = ['es', 'en'];
export const defaultLang: Lang = 'es';

/** Page keys -> path segment per language (no slashes). '' = home. */
export const routes = {
  home: { es: '', en: '' },
  experience: { es: 'experiencia', en: 'experience' },
  projects: { es: 'proyectos', en: 'projects' },
  cases: { es: 'casos', en: 'case-studies' },
  ai: { es: 'ia', en: 'ai' },
  contact: { es: 'contacto', en: 'contact' },
} as const;
export type RouteKey = keyof typeof routes;

export function path(lang: Lang, key: RouteKey, slug?: string): string {
  const seg = [lang === 'en' ? 'en' : '', routes[key][lang], slug ?? ''].filter(Boolean).join('/');
  return `/${seg}${seg ? '/' : ''}`;
}

/** Case-study slugs, in the order they appear in content/case-studies.md. */
export const caseSlugs = ['docuprint-somial', 'enhanced-conversations', 'nebopay'] as const;
export type CaseSlug = (typeof caseSlugs)[number];

/** Spanish titles (the source markdown only carries English headings). */
export const caseTitlesEs: Record<CaseSlug, string> = {
  'docuprint-somial': 'Migración de proveedor de documentos: Docuprint → Somial (Argentina)',
  'enhanced-conversations': 'Enhanced Conversations: conversaciones en reportes sin licencia extra',
  nebopay: 'NeboPay: plataforma de pagos (proyecto personal)',
};

export const ui = {
  es: {
    htmlLang: 'es-AR',
    siteName: 'Emmanuel Sarzi',
    skip: 'Saltar al contenido',
    nav: { experience: 'Experiencia', projects: 'Proyectos', cases: 'Casos', ai: 'Trabajo con IA', contact: 'Contacto' },
    navLabel: 'Principal',
    switchLabel: 'Cambiar idioma',
    switchTo: 'English',
    switchToLang: 'en',
    home: {
      title: 'Emmanuel Sarzi: Software Engineer, Salesforce, desarrollo potenciado con IA',
      description: 'Ingeniero de software con 5+ años en Salesforce enterprise para ENEL Group, backend en Go y desarrollo con agentes de IA.',
      specTitle: 'Ficha',
      spec: { role: 'Rol', client: 'Cliente', since: 'Desde', stack: 'Stack', languages: 'Idiomas' },
      pillarsTitle: 'Tres líneas de trabajo',
      pillars: [
        { title: 'Salesforce enterprise a escala', body: 'Integraciones y aplicaciones en producción para ENEL Group en Chile y Argentina: Apex REST y Batch, migración de Visualforce a LWC, Connect API y credenciales sin secretos en código.', skills: 'Salesforce' },
        { title: 'Ingeniería más allá de Salesforce', body: 'Backend en Go con Clean Architecture, frontends en Next.js y conciliación por webhooks en un proyecto de pagos propio, con equipo y CI.', skills: 'Backend y Web' },
        { title: 'Desarrollo potenciado con IA', body: 'Claude Code en el trabajo diario, varias sesiones y subagentes, MCP y archivos de especificación. Una persona revisa todo.', skills: 'Desarrollo potenciado con IA' },
      ],
      featured: 'Caso destacado',
      readCase: 'Leer el caso completo',
      allCases: 'Todos los casos',
      lookingTitle: 'Qué busco',
      looking: 'Equipos hispanohablantes o de LatAm. Mi inglés es de trabajo y se defiende mejor por escrito: documentación, tickets, revisiones de código y comunicación asíncrona.',
      contactCta: 'Escribime',
    },
    experience: { title: 'Experiencia', description: 'Experiencia profesional, formación, certificaciones y habilidades de Emmanuel Sarzi.', work: 'Trayectoria', education: 'Formación', certs: 'Certificaciones', skills: 'Habilidades', languages: 'Idiomas', since: 'desde', present: 'actualidad' },
    projects: { title: 'Proyectos', description: 'Proyectos personales de ingeniería de Emmanuel Sarzi: NeboPay, plataforma de pagos.', intro: 'Proyectos fuera del trabajo con clientes. Cada uno aclara quién es responsable de qué.', disclaimerLabel: 'Aclaración', stack: 'Tecnologías', caseLink: 'Ver el caso de estudio' },
    cases: { title: 'Casos de estudio', description: 'Casos de estudio de ingeniería: migración de proveedor de documentos, Enhanced Conversations y NeboPay.', intro: 'Problema, restricciones, decisiones técnicas y resultado de tres trabajos.', open: 'Leer el caso', back: 'Todos los casos' },
    ai: { title: 'Cómo trabajo con IA', description: 'Cómo uso agentes de IA en mi trabajo diario de ingeniería, con una persona al mando.' },
    contact: { title: 'Contacto', description: 'Contacto con Emmanuel Sarzi: email y LinkedIn.', intro: 'La forma más directa es el email. Escribo y leo mejor en español, y el inglés escrito sin problema.', emailLabel: 'Email', emailFallback: 'Activá JavaScript para ver el enlace, o armá la dirección: emmanuelsarzi (arroba) gmail (punto) com', emailCta: 'Enviar email', profiles: 'Perfiles', linkedin: 'LinkedIn', trailblazer: 'Trailblazer (Salesforce)' },
    footer: { rights: 'Sitio estático, sin cookies ni rastreadores.', machine: 'Para máquinas', updated: 'Actualizado' },
    notFound: { title: 'Página no encontrada', body: 'Esa dirección no existe.', home: 'Ir al inicio' },
  },
  en: {
    htmlLang: 'en',
    siteName: 'Emmanuel Sarzi',
    skip: 'Skip to content',
    nav: { experience: 'Experience', projects: 'Projects', cases: 'Case studies', ai: 'Working with AI', contact: 'Contact' },
    navLabel: 'Main',
    switchLabel: 'Change language',
    switchTo: 'Español',
    switchToLang: 'es',
    home: {
      title: 'Emmanuel Sarzi: Software Engineer, Salesforce, AI-augmented development',
      description: 'Software engineer with 5+ years of enterprise Salesforce for ENEL Group, Go backend work and AI-agent development workflows.',
      specTitle: 'Spec sheet',
      spec: { role: 'Role', client: 'Employer', since: 'Since', stack: 'Stack', languages: 'Languages' },
      pillarsTitle: 'Three lines of work',
      pillars: [
        { title: 'Enterprise Salesforce at scale', body: 'Production integrations and applications for ENEL Group in Chile and Argentina: Apex REST and Batch, Visualforce to LWC migration, Connect API and credentials with no secrets in code.', skills: 'Salesforce' },
        { title: 'Engineering beyond Salesforce', body: 'Go backend with Clean Architecture, Next.js frontends and webhook reconciliation in a payments project of my own, with a team and CI.', skills: 'Backend & Web' },
        { title: 'AI-augmented development', body: 'Claude Code in daily work, multiple sessions and subagents, MCP and spec files. A person reviews everything.', skills: 'AI-augmented development' },
      ],
      featured: 'Featured case study',
      readCase: 'Read the full case',
      allCases: 'All case studies',
      lookingTitle: 'What I am looking for',
      looking: 'Spanish-speaking or LatAm teams. My English is working-level and strongest in writing: documentation, tickets, code review and async communication.',
      contactCta: 'Get in touch',
    },
    experience: { title: 'Experience', description: 'Professional experience, education, certifications and skills of Emmanuel Sarzi.', work: 'Work', education: 'Education', certs: 'Certifications', skills: 'Skills', languages: 'Languages', since: 'since', present: 'present' },
    projects: { title: 'Projects', description: 'Personal engineering projects by Emmanuel Sarzi: NeboPay, a payments platform.', intro: 'Projects outside client work. Each one states who is responsible for what.', disclaimerLabel: 'Disclaimer', stack: 'Stack', caseLink: 'Read the case study' },
    cases: { title: 'Case studies', description: 'Engineering case studies: document-provider migration, Enhanced Conversations and NeboPay.', intro: 'Problem, constraints, technical decisions and result for three pieces of work.', open: 'Read the case', back: 'All case studies' },
    ai: { title: 'How I work with AI', description: 'How I use AI agents in daily engineering work, with a person in charge.' },
    contact: { title: 'Contact', description: 'Contact Emmanuel Sarzi: email and LinkedIn.', intro: 'Email is the most direct route. I write and read best in Spanish, and written English is fine.', emailLabel: 'Email', emailFallback: 'Enable JavaScript to see the link, or build the address: emmanuelsarzi (at) gmail (dot) com', emailCta: 'Send an email', profiles: 'Profiles', linkedin: 'LinkedIn', trailblazer: 'Trailblazer (Salesforce)' },
    footer: { rights: 'Static site, no cookies, no trackers.', machine: 'For machines', updated: 'Updated' },
    notFound: { title: 'Page not found', body: 'That address does not exist.', home: 'Go home' },
  },
} as const;
