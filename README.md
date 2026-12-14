# M7 Group — December 2026 year-end health check

Paid-ads landing page for M7 Group's "FREE December 2026 Year-End Financial Health Check" campaign: one page, one video, one form, plus a thank-you page.

Built by Pixel8. Brand values (navy `#132348`, orange `#EE8415`, Inter, 12px media radius, 1240px container, phone, policy links) were taken from the live site at m7group.ca.

- **Status and open items:** [docs/HANDOFF.md](docs/HANDOFF.md)
- **Tracking events:** [docs/TRACKING.md](docs/TRACKING.md)
- **Image and font licences:** [docs/CREDITS.md](docs/CREDITS.md)

## Run it

Needs Node 20.3 or newer.

```bash
npm install
```

```bash
cp .env.example .env
```

```bash
npm run dev
```

The page is at `http://localhost:4321`. To try the form locally without any accounts, set `LEAD_FILE_STORE=.data/leads.ndjson` in `.env`; leads are appended to that file.

| Command | What it does |
| --- | --- |
| `npm run dev` | Local development server |
| `npm run build` | Production build into `dist/` |
| `npm start` | Serve the build with Node (after `npm run build`) |
| `npm run test:e2e` | 22 end-to-end checks of the page, form, lead endpoint and tracking against local mocks |
| `npm run check:launch` | Lists placeholder content, missing settings and sign-offs still needed |

`npm run test:e2e` needs Playwright, which is not a project dependency:

```bash
npm i --no-save playwright && npx playwright install chromium
```

## Change the content

Everything a campaign manager would change lives in **`src/config/campaign.ts`**: copy, phone number, policy links, the video, the case studies and reviews, and form labels. No layout file needs touching.

Each unfinished item carries a `status`:

| Status | Staging (`PUBLIC_SITE_ENV=staging`) | Production |
| --- | --- | --- |
| `'placeholder'` | Shown with a dashed "placeholder" marker | Removed from the page |
| `'unconfirmed'` | Shown as it would appear live, no marker | Removed from the page |
| `'approved'` | Shown | Shown |
| `'off'` | Hidden | Hidden |

`'unconfirmed'` is for real content that M7 has not yet signed off for this page, such as a review taken from m7group.ca whose client has not confirmed they are happy to be featured here.

So a production build can never ship a placeholder video or a client result nobody has signed off. If no case study and no review is approved, production leaves out the whole "Real businesses. Real results." section.

### Replace the VSL

M7's video is in place (`public/media/m7-health-check-1080p.mp4`, thumbnail `src/assets/media/vsl-poster.jpg`). To replace it:

1. Put the thumbnail in `src/assets/media/` and import it at the top of `campaign.ts` in place of `vsl-poster.jpg`. A frame from the video's first second works best: the picture does not jump when it starts.
2. Set `vsl.video`:
   - Self-hosted: `{ provider: 'file', src: '/media/your-video.mp4', captions: [{ src: '/media/your-captions.en.vtt', srclang: 'en', label: 'English' }] }` with the files in `public/media/`. If the captions are burned into the picture, as in the current video, leave `captions` out and set `openCaptions: true`. Keep the file small: 1080p H.264 at about 2 Mbps with `-movflags +faststart` is plenty.
   - YouTube or Vimeo: `{ provider: 'youtube', src: 'VIDEO_ID' }` or `{ provider: 'vimeo', src: 'VIDEO_ID' }`. Captions come from the platform.
3. Set `vsl.durationLabel` (e.g. `'2:14'`) and `vsl.status: 'approved'`.

The video never autoplays. Nothing from it is requested until the visitor presses play.

### The report illustration

The picture beside the benefits (a navy M7 cover with a summary page behind it) is drawn in `src/components/SampleReport.astro` from `benefits.sampleReport`: the cover title, date, "Prepared for" line and the three headings on the summary page. It is an illustration, not a real client's report, so the body text is drawn as plain lines and it carries no figures. Keep it that way. Set `status: 'off'` to remove it; the layout closes up.

### Case studies and client reviews

Real people only: on 8 December 2026 M7 asked for no AI-presented clients, so the section is written. Etlas Freight leads on a tinted panel with its figure large; three more case studies sit under it (three across on a desktop), then the written reviews of other clients.

```ts
// caseStudies.items[n]
{
  status: 'approved',
  name: 'Buerhan Maierdan',                 // the client, as M7 publishes the name
  detail: 'Etlas Freight',                  // their business
  figure: '$697,569',                       // only a figure M7 publishes; leave out otherwise
  result: 'recovered in sales tax',         // with a figure, what it measures; without, the result in a few words
  body: 'What M7 did, summarized from M7’s case study or the client’s review.',
},

// testimonials.reviews[n] — a summary of what the client said, shown without quotation marks
{ status: 'approved', name: 'Client name', detail: 'Business or industry', rating: 5, summary: 'What they said, summarised.' },
```

The first case study with a `figure` is set as the large panel. `caseStudies.note` is the small print at the bottom of the section that says the results are not from the free health check and are not guaranteed. Keep it whenever a result is shown. `npm run check:launch` stops with a blocker if an AI-generated presenter is ever added back to the content file.

The names, results and reviews come from [M7's published case studies](https://m7group.ca/odoo-accounting-case-studies/). Switch each to `'approved'` once M7 has confirmed the client name, the wording and permission to feature the client. `rating` is the star rating the client gave; use a client's exact words only once M7 has confirmed the excerpt.

Only add figures and people M7 has verified and has permission to publish.

### Colours and type

Tokens are in `src/styles/global.css` under `:root`. The call-to-action colour is one token, `--accent` (M7 orange with navy text). Typography is Inter, self-hosted from `src/assets/brand/`.

## Settings

All settings are environment variables; see [`.env.example`](.env.example) for the full annotated list.

- `PUBLIC_*` values are compiled into the page at **build** time and are public by nature (tag IDs, site mode). Changing one needs a rebuild.
- Everything else (API keys, tokens, recipients) is read on the **server** at request time by `src/lib/server/env.ts` and never reaches the browser. The exceptions are `FORMSPREE_FORM_ID` and `WEB3FORMS_ACCESS_KEY`, which are public by design and are given to a browser once its lead has passed the server's checks.

Minimum for a working form: **a Formspree form**. In the [Formspree](https://formspree.io) dashboard create a form, set its email to the inbox that should receive inquiries (**sales@m7tax.com**, which has to confirm once), turn CAPTCHA off in the form's settings, and put the form's id (the letters after `formspree.io/f/`) in `FORMSPREE_FORM_ID`, or in `DEFAULT_FORMSPREE_FORM` in `src/lib/server/sinks.ts`. There is no sending domain or DNS record to set up. Formspree's free plan takes 50 submissions a month and keeps a copy of each in its dashboard.

The alternatives are `WEB3FORMS_ACCESS_KEY` (same idea, no account, 250 a month free; used when no Formspree form is set), `RESEND_API_KEY` with `LEAD_NOTIFY_FROM` (email sent by this site's own server; needs a verified sending domain; goes to sales@m7tax.com unless `LEAD_NOTIFY_TO` says otherwise) and `LEAD_WEBHOOK_URL`. With none of them set the form does not pretend to work: it tells the visitor it is not accepting requests yet and shows the phone number.

## How a lead is handled

1. The browser validates the four fields with the same rules the server uses (`src/lib/validation.ts`).
2. `POST /api/lead` (`src/pages/api/lead.ts`) checks the request origin, body size, honeypot field, time-to-submit, a per-address rate limit (5 in 10 minutes), the fields again, and Turnstile if configured.
3. A repeat of the same submission or the same email and phone within 10 minutes is recognised and not delivered twice.
4. The lead goes to every channel configured on the server (`src/lib/server/sinks.ts`): email through Resend and/or a signed webhook. When at least one confirms receipt the endpoint answers `ok`.
5. With Formspree or Web3Forms (and no server channel, or none that worked) the endpoint answers `202` instead, with the form to post and a signed receipt. Both services are built to be posted to from a web page, so the visitor's browser sends it, and treats the lead as received only when the service answers that it has it. It then returns the receipt to the endpoint, which records the lead.
6. If nothing confirms receipt the visitor sees an error with the phone number, and nothing is recorded as a conversion.
7. On success the browser goes to `/thank-you/`, which fires the lead conversion once. A reload or a direct visit fires nothing.
8. If the visitor accepted cookies, the server also sends the `Lead` event to the Meta Conversions API with the same event ID as the browser event, so Meta counts it once. On the Formspree and Web3Forms routes this happens when the receipt comes back.

UTM parameters, click IDs (`gclid`, `fbclid`, `msclkid` and others), the landing URL and the referrer are captured on arrival, kept for the browser session and sent with the lead. Server logs record outcomes and a reference ID only, never names, emails or phone numbers.

The form also works without JavaScript: the browser's own validation applies and the server redirects to the thank-you page.

## Deploy

The page is static HTML; only `/api/lead` runs on a server. The adapter is chosen from the build environment, so the same repo deploys three ways with no code changes.

**Vercel (simplest for a staging link).** Import the repository at vercel.com/new, pick the branch, keep the detected Astro settings, add the environment variables, deploy. Vercel sets `VERCEL=1`, which selects `@astrojs/vercel`. Every push to the branch gets a preview URL.

**Netlify.** Import the repository, build command `npm run build`, publish directory `dist`. Netlify sets `NETLIFY=true`, which selects `@astrojs/netlify`.

**Any Node host.**

```bash
npm ci && npm run build
```

```bash
HOST=0.0.0.0 PORT=8080 npm start
```

Put it behind HTTPS. On a Node host behind a proxy the lead endpoint compares the browser's `Origin` with the `Host` it addressed, so no extra setting is normally needed.

The site builds in production mode by default. For a staging build that shows placeholder content with markers, set `PUBLIC_SITE_ENV=staging`. Run `npm run check:launch` before any campaign change. On Vercel the canonical address follows the project's production domain; elsewhere set `PUBLIC_SITE_URL`. M7's Meta Pixel and Tag Manager IDs are defaults in `src/config/site.ts`.

Both pages send `noindex, nofollow` unless `PUBLIC_ALLOW_INDEXING=true` in production.

## Project layout

```
src/
  config/campaign.ts     all copy, contact details, media, case studies and reviews
  config/site.ts         public build-time settings; staging/production switch
  styles/global.css      design tokens, base styles, buttons
  layouts/Base.astro     document head, header, footer, consent notice
  components/            Header, Hero, VideoPlayer, Benefits, SampleReport, Proof,
                         Closing, LeadForm, StickyCta, ConsentBanner, Footer, Icon
  pages/index.astro      the landing page
  pages/thank-you.astro  shown only after a confirmed lead
  pages/api/lead.ts      the lead endpoint
  lib/validation.ts      field rules shared by browser and server
  lib/server/            delivery channels, Conversions API, abuse guards, secrets
  scripts/               browser code: consent, tracking, attribution, video, form
scripts/prelaunch-check.mjs
tests/e2e.mjs
```
