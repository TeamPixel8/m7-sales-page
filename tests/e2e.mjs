/**
 * End-to-end checks for the landing page, the lead endpoint and tracking.
 *
 *   npm run test:e2e            build a test copy, then run everything
 *   npm run test:e2e -- --no-build   reuse the last test build
 *
 * Nothing here talks to a real service. Resend, Formspree, Web3Forms, the lead
 * webhook and the Meta Conversions API are replaced by a local mock (see
 * RESEND_API_URL, FORMSPREE_API_URL, WEB3FORMS_API_URL, LEAD_WEBHOOK_URL and META_GRAPH_URL), and
 * the browser is blocked from reaching any outside host. Tag IDs and keys used
 * are dummies.
 *
 * Needs Playwright with Chromium:
 *   npm i --no-save playwright && npx playwright install chromium
 */
import { spawn, spawnSync } from 'node:child_process';
import { createHmac } from 'node:crypto';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = '.test-dist';
const MOCK_PORT = 4390;
const PIXEL_ID = '1234567890';
const GA4_ID = 'G-TEST000000';
const WEBHOOK_SECRET = 'test-webhook-secret';
const WEB3FORMS_KEY = '0f0f0f0f-test-4000-8000-web3formskey';
const FORMSPREE_FORM = 'xtestform1';
const PHONE_HREF = 'tel:+19057645664';

let chromium;
try {
  ({ chromium } = createRequire(import.meta.url)('playwright'));
} catch {
  console.error('Playwright is not installed. Run: npm i --no-save playwright && npx playwright install chromium');
  process.exit(2);
}

// --- Tiny harness -------------------------------------------------------------
const results = [];
class Skip extends Error {}
/** Call inside a test when the page has nothing for it to check. */
function skip(reason) {
  throw new Skip(reason);
}
async function test(name, fn) {
  try {
    await fn();
    results.push({ name, ok: true });
    console.log(`  ok    ${name}`);
  } catch (error) {
    if (error instanceof Skip) {
      results.push({ name, ok: true, skipped: true });
      console.log(`  skip  ${name}\n        ${error.message}`);
      return;
    }
    results.push({ name, ok: false, error });
    console.log(`  FAIL  ${name}\n        ${String(error?.message || error).split('\n').join('\n        ')}`);
  }
}
function assert(condition, message) {
  if (!condition) throw new Error(message);
}
function equal(actual, expected, message) {
  if (actual !== expected) throw new Error(`${message}: expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// --- Mock upstream services ---------------------------------------------------
const mock = { emails: [], hooks: [], capi: [], relays: [], failEmail: false, failHook: false, failRelay: false };
// Formspree and Web3Forms are called from the page, which is on another port, so the mock answers as a cross-origin API.
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'Content-Type, Accept', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
const mockServer = createServer((req, res) => {
  let body = '';
  req.on('data', (c) => (body += c));
  req.on('end', () => {
    if (req.method === 'OPTIONS') return res.writeHead(204, CORS).end();
    const record = { headers: req.headers, raw: body, body: body ? JSON.parse(body) : null };
    const send = (status, payload) => {
      res.writeHead(status, { 'Content-Type': 'application/json', ...CORS });
      res.end(JSON.stringify(payload));
    };
    if (req.url === `/formspree/f/${FORMSPREE_FORM}`) {
      // The message repeats what was typed, to prove the page never logs a service's free text.
      if (mock.failRelay) return send(422, { error: `mock failure for ${record.body?.email}`, errors: [{ code: 'MOCK_FAILURE', message: `mock failure for ${record.body?.email}` }] });
      mock.relays.push({ ...record, url: req.url });
      return send(200, { ok: true, next: '/thanks' });
    }
    if (req.url === '/web3forms/submit') {
      if (mock.failRelay) return send(400, { success: false, message: 'mock failure' });
      mock.relays.push({ ...record, url: req.url });
      return send(200, { success: true, message: 'Email sent successfully!' });
    }
    if (req.url === '/resend/emails') {
      if (mock.failEmail) return send(500, { message: 'mock failure' });
      mock.emails.push(record);
      return send(200, { id: 'mock-email' });
    }
    if (req.url === '/hook') {
      if (mock.failHook) return send(500, { message: 'mock failure' });
      mock.hooks.push(record);
      return send(200, { ok: true });
    }
    if (req.url?.startsWith('/graph/')) {
      mock.capi.push({ ...record, url: req.url });
      return send(200, { events_received: 1 });
    }
    send(404, {});
  });
});

// --- Site servers ---------------------------------------------------------------
const servers = [];
async function startSite(port, extraEnv) {
  const logs = [];
  const child = spawn('node', [`${OUT}/server/entry.mjs`], {
    cwd: root,
    env: { PATH: process.env.PATH, HOME: process.env.HOME, HOST: '127.0.0.1', PORT: String(port), ...extraEnv },
  });
  child.stdout.on('data', (d) => logs.push(String(d)));
  child.stderr.on('data', (d) => logs.push(String(d)));
  servers.push(child);
  const base = `http://127.0.0.1:${port}`;
  for (let i = 0; i < 60; i++) {
    try {
      if ((await fetch(base + '/')).ok) return { base, logs: () => logs.join('') };
    } catch {
      /* not up yet */
    }
    await sleep(250);
  }
  throw new Error(`Site did not start on ${port}:\n${logs.join('')}`);
}

const deliveryEnv = {
  RESEND_API_KEY: 're_test_key',
  RESEND_API_URL: `http://127.0.0.1:${MOCK_PORT}/resend/emails`,
  LEAD_NOTIFY_FROM: 'M7 Leads <leads@example.com>',
  LEAD_WEBHOOK_URL: `http://127.0.0.1:${MOCK_PORT}/hook`,
  LEAD_WEBHOOK_SECRET: WEBHOOK_SECRET,
  PUBLIC_META_PIXEL_ID: PIXEL_ID,
  META_CAPI_TOKEN: 'capi_test_token',
  META_GRAPH_URL: `http://127.0.0.1:${MOCK_PORT}/graph`,
};

// --- Browser helpers ------------------------------------------------------------
let browser;
async function open(base, path = '/', options = {}) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...options });
  const page = await context.newPage();
  const state = { external: [], consoleErrors: [], leadPosts: 0, mediaRequests: 0 };

  await context.route('**/*', (route) => {
    const url = new URL(route.request().url());
    if (url.hostname === '127.0.0.1') {
      if (url.pathname === '/api/lead' && route.request().method() === 'POST') state.leadPosts++;
      if (url.pathname.startsWith('/media/') && url.pathname.endsWith('.mp4')) state.mediaRequests++;
      return route.continue();
    }
    state.external.push(url.href);
    // Tag scripts get an empty stub so their queues can be inspected; everything else is refused.
    if (/connect\.facebook\.net|googletagmanager\.com/.test(url.hostname)) {
      return route.fulfill({ status: 200, contentType: 'application/javascript', body: '/* stub */' });
    }
    return route.abort();
  });
  page.on('console', (m) => m.type() === 'error' && state.consoleErrors.push(m.text()));
  page.on('pageerror', (e) => state.consoleErrors.push(`pageerror: ${e.message}`));

  await page.goto(base + path, { waitUntil: 'networkidle' });
  return { context, page, state };
}

const events = (page, name) => page.evaluate((n) => (window.__m7Events || []).filter((e) => !n || e.event === n), name);
const fbqCalls = (page) => page.evaluate(() => (window.fbq?.queue || []).map((a) => Array.from(a)));
const gtagCalls = (page) =>
  page.evaluate(() => (window.dataLayer || []).filter((x) => x && typeof x.length === 'number' && !x.event).map((x) => Array.from(x)));

async function fillLead(page, lead) {
  await page.fill('#lead-fullName', lead.fullName);
  await page.fill('#lead-businessName', lead.businessName);
  await page.fill('#lead-email', lead.email);
  await page.fill('#lead-phone', lead.phone);
  // The endpoint treats anything submitted within 1.2s of page load as automated.
  await sleep(1300);
}

const LEAD_A = { fullName: 'Avery Testcase', businessName: 'Testcase Haulage Ltd', email: 'avery.testcase@example.com', phone: '(416) 555-0142' };
const LEAD_B = { fullName: 'Blair Sample', businessName: 'Sample Kitchen Inc', email: 'blair.sample@example.com', phone: '647-555-0177' };
const LEAD_C = { fullName: 'Casey Nojs', businessName: 'Nojs Contracting', email: 'casey.nojs@example.com', phone: '9055550111' };
const LEAD_D = { fullName: 'Devon Retry', businessName: 'Retry Logistics', email: 'devon.retry@example.com', phone: '2895550190' };
const LEAD_E = { fullName: 'Emery Partial', businessName: 'Partial Trades', email: 'emery.partial@example.com', phone: '4375550123' };

const apiBody = (lead, extra = {}) => ({
  ...lead,
  website: '',
  submissionId: crypto.randomUUID(),
  renderedAt: Date.now() - 60_000,
  consent: { marketing: false },
  attribution: {},
  ...extra,
});
const postJson = (base, body, headers = {}) =>
  fetch(base + '/api/lead', { method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(body) });

// --- Run ------------------------------------------------------------------------
async function main() {
  if (!process.argv.includes('--no-build') || !existsSync(resolve(root, OUT, 'server/entry.mjs'))) {
    console.log('Building a test copy of the site…');
    const build = spawnSync('npx', ['astro', 'build', '--outDir', OUT], {
      cwd: root,
      encoding: 'utf8',
      env: {
        ...process.env,
        VERCEL: '',
        NETLIFY: '',
        PUBLIC_SITE_ENV: 'staging',
        PUBLIC_META_PIXEL_ID: PIXEL_ID,
        PUBLIC_GA4_ID: GA4_ID,
        PUBLIC_GTM_ID: '',
        PUBLIC_CONSENT_MODE: 'opt-in',
        PUBLIC_TURNSTILE_SITE_KEY: '',
      },
    });
    if (build.status !== 0) {
      console.error(build.stdout + build.stderr);
      process.exit(2);
    }
  }

  await new Promise((r) => mockServer.listen(MOCK_PORT, '127.0.0.1', r));
  const main = await startSite(4391, deliveryEnv);
  const bare = await startSite(4392, {});
  // LEAD_NOTIFY_TO is left unset on the main site, so inquiries go to the default inbox.
  const abuse = await startSite(4393, { ...deliveryEnv, LEAD_NOTIFY_TO: 'first@example.com, second@example.com' });
  // No email service or webhook on the server: the visitor's browser sends the lead through a form service.
  const capiEnv = { PUBLIC_META_PIXEL_ID: PIXEL_ID, META_CAPI_TOKEN: 'capi_test_token', META_GRAPH_URL: `http://127.0.0.1:${MOCK_PORT}/graph` };
  // The form's whole address is given, the way it is copied from the Formspree dashboard.
  const formspreeEnv = { FORMSPREE_FORM_ID: `https://formspree.io/f/${FORMSPREE_FORM}`, FORMSPREE_API_URL: `http://127.0.0.1:${MOCK_PORT}/formspree/f` };
  const web3formsEnv = { WEB3FORMS_ACCESS_KEY: WEB3FORMS_KEY, WEB3FORMS_API_URL: `http://127.0.0.1:${MOCK_PORT}/web3forms/submit` };
  const relayed = await startSite(4394, { ...capiEnv, ...formspreeEnv });
  // Separate instances for direct API calls, so they do not use up the first one's rate limit.
  const relayedApi = await startSite(4395, { ...capiEnv, ...web3formsEnv });
  const relayedBoth = await startSite(4396, { ...formspreeEnv, ...web3formsEnv });
  browser = await chromium.launch();

  console.log('\nPage');
  await test('loads without console errors and contacts no outside host before consent', async () => {
    const { context, page, state } = await open(main.base);
    equal(await page.locator('h1').count(), 1, 'h1 count');
    assert((await page.locator('h1').innerText()).replace(/\s+/g, ' ').includes('Find Out What Your Business Could Be Saving Before 2027.'), 'headline text');
    equal(state.consoleErrors.length, 0, `console errors ${state.consoleErrors.join(' | ')}`);
    equal(state.external.length, 0, `outside requests ${state.external.join(', ')}`);
    assert(await page.locator('[data-consent]').isVisible(), 'consent notice should show when tag IDs are configured');
    equal(await page.evaluate(() => typeof window.fbq), 'undefined', 'fbq before consent');
    equal(state.mediaRequests, 0, 'video file requested before play');
    assert((await page.locator('meta[name="robots"]').getAttribute('content')).includes('noindex'), 'staging must be noindex');
    await context.close();
  });

  await test('every phone link dials M7 and is tracked with its location', async () => {
    const { context, page } = await open(main.base);
    const hrefs = await page.locator('a[href^="tel:"]').evaluateAll((els) => els.map((el) => el.getAttribute('href')));
    assert(hrefs.length >= 3, 'expected several phone links');
    assert(hrefs.every((h) => h === PHONE_HREF), `phone hrefs ${[...new Set(hrefs)].join(', ')}`);
    await page.evaluate(() => document.addEventListener('click', (e) => e.target.closest?.('a[href^="tel:"]') && e.preventDefault()));
    await page.locator('header a[href^="tel:"]').first().click();
    const clicks = await events(page, 'phone_click');
    equal(clicks.length, 1, 'phone_click count');
    equal(clicks[0].click_location, 'header', 'phone click location');
    await context.close();
  });

  await test('hero button scrolls to the form, focuses the first field and is tracked', async () => {
    const { context, page } = await open(main.base);
    await page.locator('[data-cta="hero"]').click();
    await page.waitForFunction(() => document.activeElement?.id === 'lead-fullName', null, { timeout: 5000 });
    assert(await page.locator('#claim').evaluate((el) => el.getBoundingClientRect().top < window.innerHeight), 'form section in view');
    const clicks = await events(page, 'cta_click');
    equal(clicks.length, 1, 'cta_click count');
    equal(clicks[0].cta_location, 'hero', 'cta location');
    equal((await events(page, 'form_start')).length, 1, 'form_start once the form takes focus');
    await context.close();
  });

  await test('call to action stays in the header on desktop; on mobile the action bar shows away from the form', async () => {
    const desktop = await open(main.base);
    const headerCta = desktop.page.locator('header [data-cta]');
    for (const target of ['[data-cta="hero"]', '.proof', '#claim']) {
      await desktop.page.locator(target).scrollIntoViewIfNeeded();
      await desktop.page.waitForTimeout(350);
      assert(await headerCta.isVisible(), `header button visible with ${target} on screen`);
      equal(await headerCta.evaluate((el) => getComputedStyle(el.parentElement).opacity), '1', `header button fully opaque with ${target} on screen`);
    }
    await desktop.context.close();

    const mobile = await open(main.base, '/', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    const bar = mobile.page.locator('[data-sticky-bar]');
    await bar.waitFor({ state: 'hidden', timeout: 3000 });
    await mobile.page.locator('.proof').scrollIntoViewIfNeeded();
    await bar.waitFor({ state: 'visible', timeout: 3000 });
    equal(await bar.locator('a[href^="tel:"]').getAttribute('href'), PHONE_HREF, 'bar call link');
    await mobile.page.locator('#lead-email').scrollIntoViewIfNeeded();
    await bar.waitFor({ state: 'hidden', timeout: 3000 });
    equal(await mobile.page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth), false, 'horizontal overflow at 390');
    await mobile.context.close();
  });

  await test('report illustration shows the cover and section headings, with no figures and no placeholder marker', async () => {
    const { context, page } = await open(main.base);
    const report = page.locator('.report');
    await report.scrollIntoViewIfNeeded();
    const cover = (await report.locator('.sheet--cover').innerText()).replace(/\s+/g, ' ');
    assert(cover.includes('Year-End Financial Health Check') && cover.includes('Prepared for Your business'), `cover reads "${cover}"`);
    equal((await report.locator('.block__title').allInnerTexts()).join(' / '), 'Tax position / Bookkeeping review / Action plan', 'summary page headings');
    const drawn = (await report.locator('.report__stage').innerText()).replace('December 2026', '');
    assert(!/[\d$%]/.test(drawn), 'the drawing shows no numbers or amounts');
    equal(await report.locator('.placeholder-tag').count(), 0, 'no placeholder marker');
    equal(await report.locator('.report__stage').getAttribute('aria-hidden'), 'true', 'the drawing is hidden from screen readers');
    assert(/^Illustration of/.test((await report.locator('figcaption').innerText()).trim()), 'and described to them as an illustration');
    // Text stays on its sheet (the cover's slash runs off the corner on purpose and is clipped).
    const fits = (el) =>
      [...el.querySelectorAll('.sheet--cover, .sheet--page')].every((sheet) =>
        [...sheet.querySelectorAll('.cover__logo, .cover__text, .cover__title span, .cover__for, .block, .block__title')].every(
          (item) => item.scrollWidth <= item.clientWidth + 1 && item.offsetLeft >= 0 && item.offsetLeft + item.offsetWidth <= sheet.clientWidth + 1 && item.offsetTop + item.offsetHeight <= sheet.clientHeight + 1,
        ),
      );
    assert(await report.evaluate(fits), 'cover and page text fit on their sheets at 1440');
    await context.close();

    const mobile = await open(main.base, '/', { viewport: { width: 390, height: 844 } });
    const small = mobile.page.locator('.report');
    await small.scrollIntoViewIfNeeded();
    assert(await small.evaluate(fits), 'cover and page text fit on their sheets at 390');
    await mobile.context.close();
  });

  await test('client videos sit in a carousel with the results note and one AI disclaimer for all of them', async () => {
    const { context, page } = await open(main.base);
    const proof = page.locator('section.proof');
    const items = proof.locator('.reel__item');
    equal(await items.count(), 4, 'client videos');
    equal(await items.locator('[data-kind="testimonial"]').count(), 4, 'each one is a video player');
    equal(await items.locator('img.video__poster').count(), 4, 'each has its thumbnail');
    equal(await items.filter({ hasText: '0:30' }).count(), 4, 'each shows its running time');
    equal(await proof.locator('.placeholder-tag').count(), 0, 'no placeholder marker is left on a video');
    // The play button sits clear of the speaker's face, in the lower corner.
    const corner = await items.first().evaluate((el) => {
      const box = el.querySelector('.video__facade').getBoundingClientRect();
      const play = el.querySelector('.video__play').getBoundingClientRect();
      return play.top - box.top > box.height * 0.7 && play.right - box.left < box.width * 0.2;
    });
    assert(corner, 'play button is in the lower left corner of the thumbnail');
    const first = (await items.first().innerText()).replace(/\s+/g, ' ');
    assert(first.includes('Buerhan Maierdan') && first.includes('Etlas Freight'), 'the first video is the Etlas Freight case study');
    assert(first.includes('$697,569 recovered in sales tax'), 'the published figure and what it measures');
    equal(((await proof.locator('.reel').innerText()).match(/\$[\d,]+/g) || []).join(), '$697,569', 'only the one published figure is shown');
    for (const name of ['Bruno da Silva', 'Anastasiia Karasevych', 'Ivan Monrreal']) assert((await proof.locator('.reel').innerText()).includes(name), `${name} has a video`);
    equal(await items.filter({ hasText: /AI-generated/ }).count(), 0, 'no AI label under the individual videos');
    const results = await proof.locator('[data-results-note]').innerText();
    assert(/not from the free health check/.test(results) && /not guaranteed/.test(results), 'results note is on the page');
    equal(await proof.locator('[data-ai-note]').innerText(), 'All videos are based on real case studies and presented by AI-generated models.', 'one AI disclaimer, covering all the videos');
    // The small print sits together at the bottom of the section: source line, results note, AI disclaimer.
    equal((await proof.locator('.proof__notes .proof__note').evaluateAll((els) => els.map((el) => Object.keys(el.dataset)[0]))).join(), 'sourceNote,resultsNote,aiNote', 'order of the small print');
    const below = await proof.evaluate((el) => el.querySelector('.proof__notes').getBoundingClientRect().top >= el.querySelector('.reviews').getBoundingClientRect().bottom);
    assert(below, 'the small print comes after the client reviews');
    equal(await proof.evaluate((el) => el.querySelector('.proof__notes').nextElementSibling), null, 'and nothing in the section follows it');

    // Arrows: only the one with somewhere to go is offered.
    const track = proof.locator('[data-reel-track]');
    const prev = proof.locator('[data-reel-prev]');
    const next = proof.locator('[data-reel-next]');
    const left = () => track.evaluate((t) => Math.round(t.scrollLeft));
    equal(await left(), 0, 'carousel starts at the first video');
    assert((await next.isVisible()) && !(await prev.isVisible()), 'only "next" shows at the start');
    await next.click();
    await page.waitForFunction(() => document.querySelector('[data-reel-track]').scrollLeft > 300);
    await prev.waitFor({ state: 'visible' });
    for (let i = 0; i < 4 && (await next.isVisible()); i++) {
      await next.click();
      await page.waitForTimeout(900);
    }
    assert((await prev.isVisible()) && !(await next.isVisible()), 'only "previous" shows at the end');
    assert(await items.last().evaluate((el) => el.getBoundingClientRect().right <= window.innerWidth), 'the last video is fully in view at the end');
    equal(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth), false, 'the carousel does not widen the page');
    await context.close();

    // On a phone the row is swiped; the arrows stay out of the way.
    const mobile = await open(main.base, '/', { viewport: { width: 390, height: 844 } });
    const row = mobile.page.locator('[data-reel-track]');
    await row.scrollIntoViewIfNeeded();
    equal(await mobile.page.locator('[data-reel-next]').isVisible(), false, 'no arrows at 390');
    assert(await row.evaluate((t) => t.scrollWidth > t.clientWidth), 'the row scrolls sideways at 390');
    assert(await mobile.page.locator('.reel__item').nth(1).evaluate((el) => el.getBoundingClientRect().left < window.innerWidth), 'the next video peeks in at 390');
    equal(await mobile.page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth), false, 'horizontal overflow at 390');
    await mobile.context.close();
  });

  await test('client reviews show a star rating, are not presented as quotations and link to their source', async () => {
    const { context, page } = await open(main.base);
    const proof = page.locator('section.proof');
    const reviews = proof.locator('.review');
    equal(await reviews.count(), 2, 'client reviews');
    equal(await reviews.locator('[role="img"][aria-label="5 out of 5 stars"]').count(), 2, 'each review carries its star rating');
    equal(await reviews.first().locator('.stars__star').count(), 5, 'five stars drawn');
    const reviewText = await proof.locator('.reviews').innerText();
    assert(reviewText.includes('David Vargas') && reviewText.includes('Achilles'), 'the two clients without a video');
    assert(!/["“”]/.test(reviewText), 'review summaries are not presented as quotations');
    const source = proof.locator('[data-source-note] a');
    equal(await source.getAttribute('href'), 'https://m7group.ca/odoo-accounting-case-studies/', 'reviews link to where M7 publishes them');
    await context.close();
  });

  console.log('\nVideo');
  await test('VSL loads on click with controls and captions, and reports start, 25/50/75 and complete', async () => {
    const { context, page, state } = await open(main.base);
    const facade = page.locator('[data-video="vsl"] .video__facade');
    assert(/Captions/.test(await facade.innerText()), 'play button says captions are available');
    await facade.click();
    const video = page.locator('[data-video="vsl"] video');
    await video.waitFor();
    assert(await video.evaluate((v) => v.controls), 'native controls');
    assert(await video.evaluate((v) => !v.muted), 'sound stays on because the visitor pressed play');
    const track = await video.evaluate((v) => {
      const t = v.querySelector('track');
      return t ? { kind: t.kind, default: t.default, srclang: t.srclang } : null;
    });
    if ((await page.locator('[data-video="vsl"]').getAttribute('data-open-captions')) === 'true') {
      // Captions are burned into the picture: nothing to load, and a track would double them up.
      equal(track, null, 'no caption track on a video with open captions');
    } else {
      assert(track && track.kind === 'captions' && track.default, `captions track ${JSON.stringify(track)}`);
    }
    assert(state.mediaRequests > 0, 'video file requested after play');
    await page.waitForFunction(() => window.__m7Events.some((e) => e.event === 'video_start'), null, { timeout: 8000 });
    await video.evaluate((v) => (v.currentTime = v.duration * 0.8));
    await page.waitForFunction(() => window.__m7Events.filter((e) => e.event === 'video_progress').length === 3, null, { timeout: 8000 });
    await video.evaluate((v) => (v.currentTime = v.duration - 0.2));
    await page.waitForFunction(() => window.__m7Events.some((e) => e.event === 'video_complete'), null, { timeout: 8000 });
    const progress = await events(page, 'video_progress');
    equal(progress.map((e) => e.video_percent).join(','), '25,50,75', 'milestones');
    assert(progress.every((e) => e.video_kind === 'vsl' && e.video_id === 'vsl'), 'milestones identify the VSL');
    equal((await events(page, 'video_start')).length, 1, 'video_start fires once');
    equal((await events(page, 'video_complete')).length, 1, 'video_complete fires once');
    await context.close();
  });

  await test('testimonial video reports its own events and pauses the VSL', async () => {
    const { context, page } = await open(main.base);
    await page.locator('[data-video="vsl"] .video__facade').click();
    await page.waitForFunction(() => window.__m7Events.some((e) => e.event === 'video_start'), null, { timeout: 8000 });
    const clip = page.locator('[data-kind="testimonial"]').first();
    if ((await clip.count()) === 0) {
      await context.close();
      skip('No client video is switched on in src/config/campaign.ts (clientVideos).');
    }
    await clip.scrollIntoViewIfNeeded();
    await clip.locator('.video__facade').click();
    await page.waitForFunction(() => window.__m7Events.some((e) => e.event === 'video_start' && e.video_kind === 'testimonial'), null, { timeout: 8000 });
    assert(await page.locator('[data-video="vsl"] video').evaluate((v) => v.paused), 'VSL pauses when another video starts');
    const playing = await clip.locator('video').evaluate((v) => {
      const t = v.querySelector('track');
      return { controls: v.controls, muted: v.muted, seconds: Math.round(v.duration), width: v.videoWidth, track: t ? { kind: t.kind, default: t.default, src: t.getAttribute('src') } : null };
    });
    assert(playing.controls && !playing.muted, 'client video has controls and sound');
    equal(`${playing.width}px, ${playing.seconds}s`, '1920px, 30s', 'the supplied video is what plays');
    assert(playing.track?.kind === 'captions' && playing.track.default && playing.track.src.endsWith('.en.vtt'), `captions are on by default ${JSON.stringify(playing.track)}`);
    await context.close();

    // Every client video and its captions file is really there.
    for (const file of ['client-etlas-freight', 'client-gotech', 'client-lotus-logistics', 'client-ivan-monrreal']) {
      const video = await fetch(`${main.base}/media/${file}.mp4`, { headers: { Range: 'bytes=0-1023' } });
      assert([200, 206].includes(video.status) && /video\/mp4/.test(video.headers.get('content-type') || ''), `${file}.mp4 is served as video (${video.status})`);
      const captions = await (await fetch(`${main.base}/media/${file}.en.vtt`)).text();
      assert(captions.startsWith('WEBVTT') && (captions.match(/-->/g) || []).length >= 8, `${file}.en.vtt is a captions file`);
      assert(/\bM7\b/.test(captions) && !/Msevi|Atlas|Gotek|Odio|Mayardin/.test(captions), `${file}.en.vtt has the names spelled correctly`);
    }
  });

  console.log('\nForm validation');
  await test('empty submit shows a message on every field, focuses the first and sends nothing', async () => {
    const { context, page, state } = await open(main.base);
    await page.locator('[data-submit]').click();
    for (const name of ['fullName', 'businessName', 'email', 'phone']) {
      equal(await page.locator(`#lead-${name}`).getAttribute('aria-invalid'), 'true', `${name} aria-invalid`);
      assert(await page.locator(`#lead-${name}-error`).isVisible(), `${name} error visible`);
      assert((await page.locator(`#lead-${name}-error`).innerText()).length > 5, `${name} error has text`);
    }
    equal(await page.evaluate(() => document.activeElement?.id), 'lead-fullName', 'focus moves to first invalid field');
    equal(state.leadPosts, 0, 'no request for an invalid form');
    equal((await events(page, 'form_error')).length, 1, 'form_error tracked');
    const errorEvent = (await events(page, 'form_error'))[0];
    assert(!JSON.stringify(errorEvent).includes('@'), 'no personal information in the error event');
    await context.close();
  });

  await test('bad email and phone are caught on leaving the field and clear once fixed', async () => {
    const { context, page } = await open(main.base);
    await page.fill('#lead-email', 'not-an-email');
    await page.fill('#lead-phone', '12345');
    await page.locator('#lead-fullName').focus();
    assert(await page.locator('#lead-email-error').isVisible(), 'email error on blur');
    assert(await page.locator('#lead-phone-error').isVisible(), 'phone error on blur');
    await page.fill('#lead-email', 'someone@example.com');
    await page.fill('#lead-phone', '905 555 0100');
    assert(!(await page.locator('#lead-email-error').isVisible()), 'email error clears');
    assert(!(await page.locator('#lead-phone-error').isVisible()), 'phone error clears');
    await context.close();
  });

  console.log('\nLead, consent and conversion');
  let firstEventId = '';
  await test('accepted consent loads the tags, then a valid lead is delivered and converts once with one shared event id', async () => {
    const { context, page, state } = await open(main.base, '/?utm_source=facebook&utm_medium=paid_social&utm_campaign=dec2026_health_check&utm_content=vsl_a&utm_term=year_end&fbclid=TESTCLICKID');
    await page.locator('[data-cta="hero"]').click(); // recorded before consent, sent after
    await page.locator('[data-consent-accept]').click();
    await page.waitForFunction(() => typeof window.fbq === 'function');
    assert(state.external.some((u) => u.includes('connect.facebook.net/en_US/fbevents.js')), 'Meta Pixel script requested after consent');
    assert(state.external.some((u) => u.includes(`googletagmanager.com/gtag/js?id=${GA4_ID}`)), 'GA4 script requested after consent');
    let fbq = await fbqCalls(page);
    assert(fbq.some((c) => c[0] === 'init' && c[1] === PIXEL_ID), 'pixel init');
    assert(fbq.some((c) => c[0] === 'track' && c[1] === 'PageView'), 'pixel PageView');
    assert(fbq.some((c) => c[0] === 'trackCustom' && c[1] === 'CTAClick'), 'event held before consent is sent after it');
    const gtag = await gtagCalls(page);
    assert(gtag.some((c) => c[0] === 'consent' && c[1] === 'default' && c[2].ad_storage === 'denied'), 'consent mode default denied');
    assert(gtag.some((c) => c[0] === 'consent' && c[1] === 'update' && c[2].ad_storage === 'granted'), 'consent mode update granted');
    assert(gtag.some((c) => c[0] === 'config' && c[1] === GA4_ID), 'GA4 config');
    assert(!fbq.some((c) => c[1] === 'Lead'), 'no Lead before a lead exists');

    await fillLead(page, LEAD_A);
    await page.locator('[data-submit]').click();
    await page.waitForURL('**/thank-you/');
    equal(new URL(page.url()).search, '', 'thank-you URL carries no data');
    await page.waitForFunction(() => (window.__m7Events || []).some((e) => e.event === 'generate_lead'));

    equal(mock.emails.length, 1, 'notification emails sent');
    const email = mock.emails[0];
    equal(email.body.to.join(','), 'sales@m7tax.com', 'inquiries go to the M7 sales inbox');
    equal(email.body.reply_to, LEAD_A.email, 'reply-to is the lead');
    assert(email.headers.authorization === 'Bearer re_test_key', 'email API key sent from the server');
    assert(/^lead-[0-9a-f-]{36}$/.test(email.headers['idempotency-key']), 'idempotency key');
    assert(email.body.text.includes('utm_campaign: dec2026_health_check') && email.body.text.includes('fbclid: TESTCLICKID'), 'email carries attribution');
    assert(email.body.text.includes('+14165550142'), 'phone normalised');

    equal(mock.hooks.length, 1, 'webhook deliveries');
    const hook = mock.hooks[0];
    equal(hook.headers['x-signature-sha256'], createHmac('sha256', WEBHOOK_SECRET).update(hook.raw).digest('hex'), 'webhook signature');
    const lead = hook.body.lead;
    firstEventId = lead.id;
    equal(lead.attribution.utm_source, 'facebook', 'utm_source');
    equal(lead.attribution.utm_medium, 'paid_social', 'utm_medium');
    equal(lead.attribution.utm_content, 'vsl_a', 'utm_content');
    equal(lead.attribution.utm_term, 'year_end', 'utm_term');
    assert(lead.attribution.landing_page.includes('utm_campaign=dec2026_health_check'), 'landing URL kept');
    equal(lead.consent.marketing, true, 'consent recorded with the lead');

    equal(mock.capi.length, 1, 'Conversions API events');
    const capi = mock.capi[0];
    assert(capi.url.endsWith(`/${PIXEL_ID}/events`), 'CAPI pixel id');
    const ev = capi.body.data[0];
    equal(ev.event_name, 'Lead', 'CAPI event name');
    equal(ev.event_id, firstEventId, 'CAPI event id matches the lead id');
    assert(/^[0-9a-f]{64}$/.test(ev.user_data.em[0]) && /^[0-9a-f]{64}$/.test(ev.user_data.ph[0]), 'CAPI identifiers are hashed');
    assert(!capi.raw.includes(LEAD_A.email) && !capi.raw.includes('Avery'), 'no raw personal information sent to Meta');
    assert(String(ev.user_data.fbc || '').endsWith('TESTCLICKID'), 'fbc built from fbclid');

    fbq = await fbqCalls(page);
    const leadCalls = fbq.filter((c) => c[0] === 'track' && c[1] === 'Lead');
    equal(leadCalls.length, 1, 'browser Lead events');
    equal(leadCalls[0][3]?.eventID, firstEventId, 'browser Lead eventID matches the server event id');
    const allParams = JSON.stringify(await events(page)) + JSON.stringify(fbq) + JSON.stringify(await gtagCalls(page));
    assert(!allParams.includes(LEAD_A.email) && !allParams.includes('Avery') && !allParams.includes('5550142'), 'no personal information in any analytics call');

    await page.reload({ waitUntil: 'networkidle' });
    equal((await events(page, 'generate_lead')).length, 0, 'reloading the thank-you page does not convert again');
    equal(state.consoleErrors.length, 0, `console errors ${state.consoleErrors.join(' | ')}`);
    await context.close();
  });

  await test('the same person submitting again reaches the thank-you page but is not delivered or counted twice', async () => {
    const { context, page } = await open(main.base);
    await page.locator('[data-consent-accept]').click();
    await fillLead(page, LEAD_A);
    await page.locator('[data-submit]').click();
    await page.waitForURL('**/thank-you/');
    await sleep(300);
    equal((await events(page, 'generate_lead')).length, 0, 'no second conversion');
    equal(mock.emails.length, 1, 'no second email');
    equal(mock.capi.length, 1, 'no second CAPI event');
    await context.close();
  });

  await test('declined consent: no tags, no Conversions API event, lead still delivered', async () => {
    const { context, page, state } = await open(main.base);
    await page.locator('[data-consent-decline]').click();
    await fillLead(page, LEAD_B);
    await page.locator('[data-submit]').click();
    await page.waitForURL('**/thank-you/');
    await sleep(300);
    equal(state.external.length, 0, `outside requests ${state.external.join(', ')}`);
    equal(await page.evaluate(() => typeof window.fbq), 'undefined', 'fbq after declining');
    equal(mock.emails.length, 2, 'lead email still sent');
    equal(mock.capi.length, 1, 'no CAPI event without consent');
    equal(mock.hooks.at(-1).body.lead.consent.marketing, false, 'consent recorded as declined');
    assert(!(await page.locator('[data-consent]').isVisible()), 'notice stays dismissed on the next page');
    await context.close();
  });

  await test('opening the thank-you page directly records no conversion', async () => {
    const { context, page } = await open(main.base, '/thank-you/');
    await page.locator('[data-consent-accept]').click();
    await sleep(300);
    equal((await events(page, 'generate_lead')).length, 0, 'generate_lead on direct visit');
    assert(!(await fbqCalls(page)).some((c) => c[1] === 'Lead'), 'Meta Lead on direct visit');
    equal(await page.locator('a[href^="tel:"]').first().getAttribute('href'), PHONE_HREF, 'thank-you call link');
    await context.close();
  });

  await test('without JavaScript the form still validates, delivers and lands on the thank-you page', async () => {
    const { context, page } = await open(main.base, '/', { javaScriptEnabled: false });
    await page.locator('[data-submit]').click();
    assert(new URL(page.url()).pathname === '/', "the browser's own validation blocks an empty form");
    await fillLead(page, LEAD_C);
    await page.locator('[data-submit]').click();
    await page.waitForURL('**/thank-you/');
    equal(mock.emails.length, 3, 'lead email sent');
    equal(mock.emails.at(-1).body.reply_to, LEAD_C.email, 'no-JS lead content');
    await context.close();
  });

  await test('server logs contain no personal information', async () => {
    const logs = main.logs();
    assert(logs.includes('"outcome":"delivered"'), 'delivery is logged');
    for (const lead of [LEAD_A, LEAD_B, LEAD_C]) {
      assert(!logs.includes(lead.email) && !logs.includes(lead.fullName) && !logs.includes(lead.businessName), 'lead details found in logs');
    }
  });

  console.log('\nFormspree and Web3Forms (the browser sends the lead)');
  const LEAD_F = { fullName: 'Finley Relay', businessName: 'Relay Freight Co', email: 'finley.relay@example.com', phone: '(905) 555-0166' };
  const LEAD_G = { fullName: 'Gray Refused', businessName: 'Refused Imports', email: 'gray.refused@example.com', phone: '416-555-0188' };

  await test('the lead reaches Formspree from the browser, then the thank-you page shows and the conversion is reported once', async () => {
    const capiBefore = mock.capi.length;
    const emailsAndHooks = mock.emails.length + mock.hooks.length;
    const { context, page, state } = await open(relayed.base, '/?utm_source=facebook&utm_campaign=dec2026_health_check');
    assert(!(await page.content()).includes(FORMSPREE_FORM), 'the form id is not in the page before a lead is sent');
    await page.locator('[data-consent-accept]').click();
    await fillLead(page, LEAD_F);
    await page.locator('[data-submit]').click();
    await page.waitForURL('**/thank-you/');
    await page.waitForFunction(() => (window.__m7Events || []).some((e) => e.event === 'generate_lead'));

    equal(mock.relays.length, 1, 'Formspree submissions');
    const sent = mock.relays[0];
    equal(sent.url, `/formspree/f/${FORMSPREE_FORM}`, 'posted to the form');
    assert(String(sent.headers.origin || '').startsWith('http://127.0.0.1:4394'), 'sent by the page, not by the server');
    assert(String(sent.headers.accept || '').includes('application/json'), 'asks Formspree for a JSON answer');
    equal(sent.body.name, LEAD_F.fullName, 'name');
    equal(sent.body.email, LEAD_F.email, 'email, which Formspree uses as reply-to');
    equal(sent.body.company, LEAD_F.businessName, 'business');
    equal(sent.body.phone, '+19055550166', 'phone normalised');
    equal(sent.body.subject, `New health check lead: ${LEAD_F.businessName} (${LEAD_F.fullName})`, 'subject');
    equal(sent.body.utm_campaign, 'dec2026_health_check', 'attribution travels with the lead');
    assert(/^[0-9a-f-]{36}$/.test(sent.body.Reference), 'reference id');
    equal(mock.emails.length + mock.hooks.length, emailsAndHooks, 'nothing sent by the server channels');

    // The browser reports back without holding up the visitor, so give the server a moment.
    for (let i = 0; i < 40 && mock.capi.length === capiBefore; i++) await sleep(100);
    equal(mock.capi.length, capiBefore + 1, 'Conversions API events');
    const ev = mock.capi.at(-1).body.data[0];
    equal(ev.event_id, sent.body.Reference, 'server event id matches the lead');
    const leadCalls = (await fbqCalls(page)).filter((c) => c[0] === 'track' && c[1] === 'Lead');
    equal(leadCalls.length, 1, 'browser Lead events');
    equal(leadCalls[0][3]?.eventID, sent.body.Reference, 'browser and server events share one id');
    equal(state.leadPosts, 2, 'one check and one confirmation');
    equal(state.consoleErrors.length, 0, `console errors ${state.consoleErrors.join(' | ')}`);
    await context.close();

    // The same person again: recognised, nothing sent twice.
    const again = await postJson(relayed.base, apiBody(LEAD_F));
    equal(again.status, 200, 'repeat status');
    equal((await again.json()).duplicate, true, 'repeat is a duplicate');
    equal(mock.relays.length, 1, 'no second Formspree submission');
  });

  await test('Formspree refusing the lead shows the error and no conversion; trying again sends it once', async () => {
    mock.failRelay = true;
    const relaysBefore = mock.relays.length;
    const capiBefore = mock.capi.length;
    const { context, page } = await open(relayed.base);
    const consoleLines = [];
    page.on('console', (m) => consoleLines.push(m.text()));
    await page.locator('[data-consent-accept]').click();
    await fillLead(page, LEAD_G);
    await page.locator('[data-submit]').click();
    await page.locator('[data-form-status]').waitFor({ state: 'visible' });
    equal(new URL(page.url()).pathname, '/', 'stays on the landing page');
    assert((await page.locator('[data-form-status]').innerText()).includes('(905) 764-5664'), 'message offers the phone number');
    equal(await page.locator('[data-submit]').getAttribute('aria-disabled'), 'false', 'button usable again');
    equal(await page.evaluate(() => sessionStorage.getItem('m7_lead_v1')), null, 'no conversion marker stored');
    await sleep(400);
    equal(mock.capi.length, capiBefore, 'no conversion reported for a lead that did not arrive');
    assert(consoleLines.some((line) => line.includes('answered 422 MOCK_FAILURE')), `the reason is in the console for whoever sets the form up: ${consoleLines.join(' | ')}`);
    assert(!consoleLines.join(' ').includes(LEAD_G.email), 'the visitor\'s details are not in the console');

    mock.failRelay = false;
    await page.locator('[data-submit]').click();
    await page.waitForURL('**/thank-you/');
    equal(mock.relays.length, relaysBefore + 1, 'sent once after recovery');
    await context.close();
  });

  await test('a confirmation needs the receipt issued for that lead, and a form post without JavaScript is told to call', async () => {
    const capiBefore = mock.capi.length;
    const body = apiBody({ ...LEAD_B, email: 'forged@example.com' }, { consent: { marketing: true } });
    const first = await postJson(relayedApi.base, body);
    equal(first.status, 202, 'first answer hands the lead to the browser');
    const handed = await first.json();
    equal(handed.ok, false, 'not yet a success');
    assert(handed.relay.url.endsWith('/web3forms/submit'), 'Web3Forms is used when it is the one set up');
    equal(handed.relay.body.access_key, WEB3FORMS_KEY, 'Web3Forms access key');
    equal(handed.relay.body.Business, LEAD_B.businessName, 'Web3Forms fields');
    const both = await (await postJson(relayedBoth.base, body)).json();
    assert(both.relay.url.endsWith(`/formspree/f/${FORMSPREE_FORM}`) && !('access_key' in both.relay.body), 'Formspree comes first when both are set up');

    equal((await postJson(relayedApi.base, { ...body, receipt: 'made-up' })).status, 403, 'made-up receipt');
    const other = await postJson(relayedApi.base, { ...body, email: 'someone.else@example.com', receipt: handed.receipt });
    equal(other.status, 403, 'receipt used for a different lead');
    equal(mock.capi.length, capiBefore, 'no conversion reported for refused confirmations');
    // Checked by the other instance on purpose: on a serverless host the confirmation can land anywhere.
    const real = await postJson(relayed.base, { ...body, receipt: handed.receipt });
    equal(real.status, 200, 'the real receipt is accepted');
    equal((await real.json()).ok, true, 'confirmed');
    equal(mock.capi.length, capiBefore + 1, 'the conversion is reported once the receipt checks out, on any server instance');

    const noJs = await fetch(relayedApi.base + '/api/lead', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ ...LEAD_C, email: 'nojs.relay@example.com', website: '' }),
      redirect: 'manual',
    });
    equal(noJs.status, 503, 'no-JS status');
    assert((await noJs.text()).includes(PHONE_HREF), 'plain page offers the phone number');

    const logs = relayed.logs();
    assert(logs.includes('"outcome":"handed_to_browser"') && logs.includes('"browser":"delivered"'), 'both steps are logged');
    for (const lead of [LEAD_F, LEAD_G]) {
      assert(!logs.includes(lead.email) && !logs.includes(lead.fullName) && !logs.includes(lead.businessName), 'lead details found in logs');
    }
    assert(!logs.includes(FORMSPREE_FORM) && !relayedApi.logs().includes(WEB3FORMS_KEY), 'form id or access key found in logs');
  });

  console.log('\nFailure and abuse');
  await test('no delivery channel configured: the form says so and never shows success', async () => {
    const { context, page } = await open(bare.base);
    await fillLead(page, LEAD_D);
    await page.locator('[data-submit]').click();
    await page.locator('[data-form-status]').waitFor({ state: 'visible' });
    equal(new URL(page.url()).pathname, '/', 'stays on the landing page');
    assert((await page.locator('[data-form-status]').innerText()).includes('(905) 764-5664'), 'message offers the phone number');
    equal(await page.evaluate(() => sessionStorage.getItem('m7_lead_v1')), null, 'no conversion marker stored');
    await context.close();
  });

  await test('delivery failure shows an error and no conversion; retrying after recovery succeeds exactly once', async () => {
    mock.failEmail = mock.failHook = true;
    const emailsBefore = mock.emails.length;
    const { context, page } = await open(abuse.base);
    await fillLead(page, LEAD_D);
    await page.locator('[data-submit]').click();
    await page.locator('[data-form-status]').waitFor({ state: 'visible' });
    equal(new URL(page.url()).pathname, '/', 'stays on the landing page');
    equal(await page.locator('[data-submit]').getAttribute('aria-disabled'), 'false', 'button usable again');
    equal((await events(page, 'generate_lead')).length, 0, 'no conversion on failure');
    equal(await page.evaluate(() => sessionStorage.getItem('m7_lead_v1')), null, 'no conversion marker stored');
    equal(await page.inputValue('#lead-email'), LEAD_D.email, 'entered details are kept');

    mock.failEmail = mock.failHook = false;
    await page.locator('[data-submit]').click();
    await page.waitForURL('**/thank-you/');
    await page.waitForFunction(() => (window.__m7Events || []).some((e) => e.event === 'generate_lead'));
    equal(mock.emails.length, emailsBefore + 1, 'one email after recovery');
    equal(mock.emails.at(-1).body.to.join(','), 'first@example.com,second@example.com', 'LEAD_NOTIFY_TO replaces the default inbox');
    await context.close();
  });

  await test('one channel failing does not lose the lead', async () => {
    mock.failEmail = true;
    const hooksBefore = mock.hooks.length;
    const res = await postJson(abuse.base, apiBody(LEAD_E));
    mock.failEmail = false;
    equal(res.status, 200, 'status');
    equal((await res.json()).ok, true, 'ok');
    equal(mock.hooks.length, hooksBefore + 1, 'webhook still received it');
    assert(abuse.logs().includes('"email":"failed'), 'the failed channel is logged');
  });

  await test('the server validates on its own', async () => {
    const res = await postJson(abuse.base, apiBody({ fullName: '', businessName: 'X', email: 'nope', phone: '123' }));
    equal(res.status, 422, 'status');
    const data = await res.json();
    equal(data.ok, false, 'ok');
    assert(data.errors.fullName && data.errors.email && data.errors.phone, `field errors ${JSON.stringify(data.errors)}`);
  });

  await test('a non-JavaScript post that fails gets a plain explanation, not a success page', async () => {
    const res = await fetch(abuse.base + '/api/lead', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ fullName: 'X', businessName: '', email: 'bad', phone: '1' }),
      redirect: 'manual',
    });
    equal(res.status, 422, 'status');
    const html = await res.text();
    assert(html.includes('Please check your details') && html.includes(PHONE_HREF), 'plain error page');
  });

  await test('honeypot and too-fast submissions are swallowed without creating a lead', async () => {
    const before = mock.emails.length + mock.hooks.length;
    const a = await postJson(abuse.base, apiBody({ ...LEAD_B, email: 'bot1@example.com' }, { website: 'http://spam.example' }));
    const b = await postJson(abuse.base, apiBody({ ...LEAD_B, email: 'bot2@example.com' }, { renderedAt: Date.now() }));
    equal(a.status, 200, 'honeypot status');
    equal(b.status, 200, 'too-fast status');
    equal((await a.json()).duplicate, true, 'flagged so the browser records no conversion');
    equal(mock.emails.length + mock.hooks.length, before, 'nothing delivered');
  });

  await test('cross-site, oversized and non-POST requests are refused', async () => {
    equal((await postJson(abuse.base, apiBody(LEAD_B), { Origin: 'https://evil.example' })).status, 403, 'cross-site');
    equal((await postJson(abuse.base, { ...apiBody(LEAD_B), padding: 'x'.repeat(20_000) })).status, 413, 'oversized');
    equal((await fetch(abuse.base + '/api/lead')).status, 405, 'GET');
    equal((await fetch(abuse.base + '/api/lead', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{nope' })).status, 400, 'malformed');
  });

  await test('repeated submissions from one address are rate limited', async () => {
    let limited = false;
    for (let i = 0; i < 8 && !limited; i++) {
      const res = await postJson(abuse.base, apiBody({ ...LEAD_B, email: `flood${i}@example.com`, phone: `416555${String(1000 + i)}` }));
      limited = res.status === 429;
    }
    assert(limited, 'expected a 429 within 8 requests');
  });

  await browser.close();
  const failed = results.filter((r) => !r.ok);
  const skipped = results.filter((r) => r.skipped);
  console.log(`\n${results.length - failed.length - skipped.length} passed, ${failed.length} failed${skipped.length ? `, ${skipped.length} skipped` : ''}`);
  return failed.length ? 1 : 0;
}

let code = 2;
try {
  code = await main();
} catch (error) {
  console.error(error);
} finally {
  await browser?.close().catch(() => {});
  servers.forEach((s) => s.kill());
  mockServer.close();
  process.exit(code);
}
