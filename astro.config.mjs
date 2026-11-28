import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import resume from './content/resume.json' with { type: 'json' };

const site = process.env.SITE_URL || resume.basics.url;

export default defineConfig({
  site,
  trailingSlash: 'always',
  build: { format: 'directory', inlineStylesheets: 'never' },
  devToolbar: { enabled: false },
  integrations: [
    sitemap({
      i18n: { defaultLocale: 'es', locales: { es: 'es-AR', en: 'en' } },
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
    // Never inline scripts/assets as data: URIs or inline tags: the CSP forbids them.
    build: { assetsInlineLimit: 0 },
  },
});
