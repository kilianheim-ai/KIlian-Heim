import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://www.kaminfachmann.com',
  trailingSlash: 'always',
  integrations: [sitemap({ filter: (page) => !/\/(impressum|datenschutz)\/$/.test(page) })],
  // Alte Jimdo-URLs auf die neue Struktur umleiten (SEO-Erhalt)
  redirects: {
    '/brandschutz-matthias-kerschbaumer': '/brandschutz/',
    '/feuerlöscher': '/feuerloescher/',
    '/team-rauchfangkehrermeister': '/team/',
    '/kaminkehrer-zillertal-matthias-kerschbaumer': '/kontakt/',
    '/about': '/impressum/',
    '/j/privacy': '/datenschutz/',
  },
  image: { responsiveStyles: false },
  build: { inlineStylesheets: 'auto' },
});
