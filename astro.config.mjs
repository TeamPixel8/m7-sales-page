import { defineConfig } from 'astro/config';

/**
 * The page is prerendered to static HTML. Only /api/lead runs on the server.
 * The adapter is picked from the build environment so the same repo deploys to
 * Vercel or Netlify with no changes, and to any Node host otherwise.
 */
const target = process.env.VERCEL ? 'vercel' : process.env.NETLIFY ? 'netlify' : 'node';

async function loadAdapter() {
  if (target === 'vercel') return (await import('@astrojs/vercel')).default();
  if (target === 'netlify') return (await import('@astrojs/netlify')).default();
  return (await import('@astrojs/node')).default({ mode: 'standalone' });
}

export default defineConfig({
  site: process.env.PUBLIC_SITE_URL || 'http://localhost:4321',
  output: 'static',
  adapter: await loadAdapter(),
  trailingSlash: 'ignore',
  // One small stylesheet: inline it so first paint needs no extra request.
  build: { inlineStylesheets: 'always' },
  server: { host: true },
  devToolbar: { enabled: false },
});
