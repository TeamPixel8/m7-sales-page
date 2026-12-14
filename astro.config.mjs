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

/**
 * The address used in the canonical link. PUBLIC_SITE_URL wins when set. On
 * Vercel it otherwise follows the project's production domain, which becomes
 * lp.m7group.ca on the first build after that domain is added.
 */
const vercelDomain = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const site = process.env.PUBLIC_SITE_URL || (vercelDomain ? `https://${vercelDomain}` : 'http://localhost:4321');

export default defineConfig({
  site,
  output: 'static',
  adapter: await loadAdapter(),
  trailingSlash: 'ignore',
  // One small stylesheet: inline it so first paint needs no extra request.
  build: { inlineStylesheets: 'always' },
  server: { host: true },
  devToolbar: { enabled: false },
});
