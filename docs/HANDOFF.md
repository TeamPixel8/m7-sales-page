# Handoff — M7 year-end health check landing page

Prepared 4 December 2026 for review by Pixel8 and M7 Group. Updated 7 December 2026: staging link, real video, client reviews, lead inbox. Updated 11 December 2026: AI-presented client videos removed at M7's request; written case studies in their place. Updated 14 December 2026: M7's Meta Pixel and Tag Manager IDs added; switched to production for the public; the live address is moving to lp.m7group.ca.

## Where things stand

| Item | State |
| --- | --- |
| Landing page and thank-you page | Built, reviewed at 375, 390, 430, 768, 1024, 1440 and 1920px |
| Lead form and endpoint | Built and tested end to end against local mock services |
| Click-to-call | Working on every phone link, `tel:+19057645664` |
| Tracking | M7's Meta Pixel (`1160024011780355`) and Tag Manager container (`GTM-WZWCQQ7T`) are set in `src/config/site.ts` (14 December). Both load only after the visitor accepts cookies. Tested with stubbed scripts only. **Nothing seen yet in Meta Events Manager or Tag Manager Preview, and the Conversions API token is not set** |
| Lead delivery | Built to send every inquiry through Formspree, which emails the form straight to the inbox set on it (**sales@m7tax.com**). **Not sending yet:** it needs a Formspree form and that form's id (see "Settings still needed"). Until then the form tells visitors to call |
| Live deployment | **Public at https://m7-sales-page.vercel.app/** on Pixel8's Vercel account, in production mode since 14 December: no staging note or placeholder markers. Every push to the branch redeploys it. No inbox is connected yet, so the form points visitors to the phone number |
| Figma file | Built: desktop 1440 and mobile 390. **Sections 05, 06 and 07 are behind the build**: they still show the old report graphic, the earlier case-study cards and four reviews. See "Figma file" |
| Case studies | **Written, real people only.** On 8 December M7 said no to AI-presented client videos, so the four videos were removed on 11 December and replaced by written case studies: Etlas Freight (with the $697,569 figure), GoTech, Lotus Logistics Inc. and Ivan Monrreal. Names and result lines were approved on 7 December; the short summaries under them were rewritten on 11 December from the same published reviews |
| Client reviews | Two written reviews (David Vargas, Achilles) with star ratings. **Approved for the live site** (confirmed by Pixel8 on 7 December) |
| VSL | **In place.** M7's 59-second video, supplied 7 December, with its captions burned into the picture. The thumbnail is a frame from the video |

Screenshots of the current build are in [`docs/screenshots/`](screenshots/).

## Live link

https://m7-sales-page.vercel.app/ (moving to https://lp.m7group.ca/)

The Vercel project is connected to `TeamPixel8/m7-sales-page`, branch `claude/intelligent-franklin-29tbxe`. Pushing to the branch redeploys the link within a minute or two. The page is `noindex`.

No environment variables are set on it yet. The page is fully browsable, but until a Formspree form is connected the form tells visitors it can't take requests online and points them to the phone number. It never shows a false success. **Don't start the ads until a test lead has reached sales@m7tax.com.** To make the form deliver, add the variables in "Settings still needed" under the Vercel project's Settings, Environment Variables, then redeploy.

The site builds in production mode by default (since 14 December), which leaves out anything marked `'placeholder'` or `'unconfirmed'`. Everything is currently `'approved'`. A staging build (`PUBLIC_SITE_ENV=staging`) shows unapproved content with markers and a staging note in the footer.

## What was built

1. **Header.** Official M7 logo, click-to-call. On desktop the claim button is always in the header and does not change as the page scrolls. On phones the header carries the call button, and a claim bar slides up from the bottom whenever no in-page button or the form is on screen.
2. **Hero.** "December 2026 offer", the headline on three fixed lines with the last in M7 orange, the "FREE year-end financial health check" line.
3. **VSL.** Large 16:9 player showing M7's video (59 seconds). Thumbnail and play button only until the visitor presses play; then native controls and sound on. No autoplay, and nothing of the video is downloaded before play. The captions are part of the picture, so they are always on and there is no separate captions file. The player also supports a captions file, YouTube or Vimeo if the video is replaced.
4. **Primary CTA.** "Claim My Free Health Check" with "No cost. No obligation.", smooth-scrolls to the form and focuses the first field on desktop.
5. **Three benefits** as ruled rows with drawn icons, beside an illustration of the report: a navy M7 cover ("Year-End Financial Health Check", December 2026, "Prepared for Your business") with a summary page behind it headed Tax position, Bookkeeping review and Action plan. It is a drawing: body text is plain lines and it shows no figures.
6. **Case studies.** Written, no photographs or video. Etlas Freight first, on a pale panel across the width: the published figure "$697,569" set large with "recovered in sales tax", beside a short summary of the case and "Buerhan Maierdan, Etlas Freight". Under it, three ruled entries, three across on a desktop and stacked on a phone: GoTech (Bruno da Silva), Lotus Logistics Inc. (Anastasiia Karasevych) and Ivan Monrreal, each with the result in a line, a one-sentence summary of their published review and the client's name. The Etlas figure is the only number because it is the only one M7 publishes.
7. **Client reviews.** "Hear it from M7 clients": the clients who are not among the case studies, David Vargas (TerraVax) and Achilles, as a ruled list with a five-star rating under each name. They are summaries, so they carry no quotation marks, and a line beneath links to the originals on m7group.ca. All the section's small print follows in one block: that source line (which covers the case studies too), then the note that results are from full engagements, not the free health check, and are not guaranteed.
8. **Closing section.** "Start 2027 with financial clarity.", the four-field form with persistent labels, "Or call us", privacy note linking to M7's privacy policy.
9. **Footer.** Logo, copyright, Privacy Policy, Terms & Conditions, cookie settings.

Plus: mobile action bar (claim and call) that hides while a CTA, the form or a focused field is on screen; cookie notice; `/thank-you/` page; a plain fallback for visitors without JavaScript.

## Figma file

https://www.figma.com/design/eLUGVtjgUCO8Ca0LIynGKu

One page, "M7 — December 2026 Campaign", with two frames: "Desktop — 1440px wide" and "Mobile — 390px wide". Each holds nine plainly named sections, 01 Header to 09 Footer; the mobile frame also has the sticky conversion bar as its own group. Every element was positioned by hand from measurements of the built page.

A scripted audit of the file as it stands (7 December) found: 349 layers, no auto layout, no components or instances, no variables, no colour, text or effect styles, no masks, no hidden layers, 148 native Inter text layers, and a deepest nesting of five levels. Icons and the slash mark are editable vectors. Photographs are ordinary image fills with any gradient as a separate layer. Staging placeholder tags are groups named "STAGING ONLY — Placeholder Tag"; two remain in each frame, on the sample report and in the footer.

Things a designer should know:

- **Letter-spacing is tighter than in the CSS** at display sizes (for example −6.9% in Figma against −3.8% in code for the hero headline). Figma's Inter does not apply the optical sizing browsers use, so it runs 5 to 7% wider; the tighter tracking keeps line lengths and breaks the same as the built page. Use the CSS values, not the Figma ones, as the source for code.
- Phone numbers use proportional figures in Figma and tabular figures on the page.
- **Sections 05, 06 and 07 are behind the build.** Section 05 still has the earlier two-sheet report graphic, not the navy cover and summary page. They were brought up to date earlier on 7 December (real video thumbnail and 0:59 running time in section 03, three case studies, results note, four reviews) and matched the build at that point. The build has since changed to four written case studies led by Etlas Freight, and two starred reviews; that has not been redrawn. Everything else in the file still matches.
- The mobile results note is 346px wide, 4px narrower than its column, so that it breaks where the built page does.
- On mobile the three industry cards in the (outdated) section 06 are a horizontal scroller, so cards two and three run past the frame edge and are clipped.
- Only the default state is drawn. Hover, focus, form errors, the cookie notice and the thank-you page are in the build but not in Figma.
- The 12-column grid is a layout guide on the desktop frame, switched off by default.
- The file was checked through Figma's API and rendered screenshots, not by opening it in the app. Its sharing settings and folder have not been checked.

## Design decisions to review

- **Colour.** The mockup uses a bright blue. M7's site does not: its palette is navy `#132348` and orange `#EE8415` on white, with a pale tint `#F5F5FF`. The brief makes the live site the source of truth for brand, so the page is navy and white with orange for the action colour and headline emphasis. This is the one deliberate departure from the mockup. The action colour is a single token (`--accent` in `src/styles/global.css`) if M7 prefers otherwise.
- **Type.** Inter, because it is the typeface m7group.ca uses. Headings are set tight at weight 700 as on the M7 site.
- **Layout.** Left-aligned on a 12-column grid at M7's 1240px container width. The video straddles the edge where the navy hero meets the white page. Benefits are ruled rows, not cards. The slash from the M7 logo is used once large (closing section) and once small (hero label).
- **Video thumbnail.** A frame from M7's own video, about half a second in, so the picture does not jump when it starts. That frame had one caption word fading in at the bottom; it was painted out of the thumbnail only. The video itself is untouched apart from being re-encoded from the 4K master to 1080p for the web (121 MB down to 14 MB).
- **Video hosting.** The VSL is served from the site itself (about 14 MB, loaded only if played). That is fine for staging and for moderate traffic. For a heavy paid campaign, a streaming host (Vimeo or YouTube) adapts quality to each visitor's connection and takes the bandwidth off the site; the player already supports both, so it is a two-line change in `src/config/campaign.ts`.
- **Case studies and reviews.** Section 6 has been three case-study cards with stock photographs, then (7 December) four AI-presented client videos, and now (11 December) written case studies. On 8 December M7 wrote that AI testimonials were "definitely not" wanted and that it prefers to show only real people; Pixel8 replied that the visuals would go and written case studies would be used for now, including Etlas Freight. The four clients and what each said are from [M7's published case studies page](https://m7group.ca/odoo-accounting-case-studies/) and the review screenshots Pixel8 supplied on 7 December. Each summary is written for this build from that source, not the client's words, so none is set as a quotation. Reviews are a typographic list, not cards. The star ratings are five each, as on M7's page for the four case-study clients; the ratings for David Vargas and Achilles could not be re-read from M7's site on 7 December (it was not responding to automated requests) and should be confirmed.
- **Real video testimonials, later.** M7 pointed to two real recordings: Anastasiia Karasevych talking about M7 on a podcast with M7, and Bruno da Silva (GoTech) in an interview with Marcos, M7's founder. Pixel8 plans to cut these into video testimonials for a separate page. They are not on this page. The four AI videos are no longer served by the site but remain in the repository's history.
- **Report illustration.** Pixel8 confirmed on 7 December that no real sample report will be supplied, so the picture in section 5 was redrawn as the finished visual and its "pending confirmation" marker removed: a navy cover with the logo and the slash from it, and a white summary page behind with the three headings that mirror the three benefits. Everything else on the page is drawn as lines, so nothing in it can be read as a real client's result. It still pictures a written report, which is why M7's confirmation of that is listed under "Outstanding from M7".
- **Supporting copy.** The brief supplied headings and button labels. The short descriptions under each benefit, the closing paragraph and the thank-you page were written for this build and are flagged as draft in `src/config/campaign.ts`. They make no numerical or outcome claims.

## Outstanding from M7

| Needed | Used for | Until it arrives |
| --- | --- | --- |
| Confirmation that the supplied video is the final cut for this campaign | Section 3 | The supplied cut is live on staging |
| Optional: a written transcript of the video | Section 3 | Not included. The burned-in captions cover viewers who cannot hear the audio; a transcript would also serve screen-reader users |
| Response-time commitment, if any | Thank-you page | No timeframe is promised |

## Confirmed by Pixel8 on 7 December 2026

Pixel8's design director went through the open items one at a time and confirmed the following. Where M7 or a client had to agree, the confirmation is that they have.

| Item | Answer |
| --- | --- |
| Four client case studies and two client reviews: names, result lines, the $697,569 figure and each client's permission | Approved. All six are set to `'approved'` and are part of the live build. (Confirmed for the videos; the case studies use the same names, results and figure) |
| Phone number (905) 764-5664 | Correct, and staffed while the ads run |
| The offer: free, "No cost. No obligation." | Accurate as written |
| Supporting copy written for this build (benefit descriptions, closing paragraph, thank-you page steps) | Approved as written |
| Report illustration | Keep. The health check does end with something written for the client |
| Cookie notice | Stays opt-in: nothing loads until the visitor accepts |
| Privacy policy at m7group.ca/privacy-policy/ | Covers this form and the ad tracking |
| Live address | The page launches on https://m7-sales-page.vercel.app/, not on a custom domain. **Changed 11 December: see below** |
| Meta Pixel ID; GA4 or Tag Manager ID | Not available yet. **Supplied 11 December: see below** |

## Confirmed with Pixel8 on 11 December 2026

| Item | Answer |
| --- | --- |
| Meta Pixel ID | `1160024011780355`. The page fires it directly, so no Meta Pixel tag goes inside Tag Manager |
| Tag Manager | `GTM-WZWCQQ7T`, the container already on m7group.ca. GA4 (`G-R912HW0S3E`) and Google Ads (`AW-16669499348`) are configured inside it, so `PUBLIC_GA4_ID` stays empty |
| Conversions API token | Pixel8 generates it in Meta Events Manager and adds it in Vercel as `META_CAPI_TOKEN`. It is never sent in chat or committed |
| Live address | **https://lp.m7group.ca**, a subdomain pointed at Vercel. M7's web manager adds the DNS record; no WordPress access is needed and the main site is untouched |

## Settings still needed

None of these were available during the build, so none are configured. All go in the host's environment variables. Nothing secret is in the code or the repository.

| Setting | Who has it | Purpose |
| --- | --- | --- |
| `FORMSPREE_FORM_ID` | Pixel8's Formspree account: create a form, set its email to sales@m7tax.com (M7 confirms once by email), turn CAPTCHA off for the form and restrict it to the live domain. The id is the letters after `formspree.io/f/`. It is not a secret and can instead be written into `DEFAULT_FORMSPREE_FORM` in `src/lib/server/sinks.ts` | Sends each inquiry to that inbox. **Required before any inquiry is sent** (unless one of the routes below is used instead). 50 submissions a month on the free plan, 200 on Personal |
| `WEB3FORMS_ACCESS_KEY` | Optional alternative. Enter sales@m7tax.com at web3forms.com and the key arrives in that inbox. No account | Same idea as Formspree, 250 a month free. Used only when no Formspree form is set |
| `RESEND_API_KEY`, `LEAD_NOTIFY_FROM` | Optional alternative (a Resend account and a verified sending domain, which needs DNS records added by whoever manages that domain) | Lead emails sent by the site's own server. When set, Formspree or Web3Forms is only used if this fails |
| `LEAD_NOTIFY_TO` | Optional, Resend only | Resend sends to **sales@m7tax.com** without it. Set it only to send elsewhere or to add a copy (comma-separated) |
| `LEAD_WEBHOOK_URL`, `LEAD_WEBHOOK_SECRET` | Optional, if leads should also go to a CRM or sheet | Second delivery channel |
| `META_CAPI_TOKEN` | Generated in M7's Meta Events Manager, added in Vercel by Pixel8 | Conversions API copy of each lead. The pixel ID is already in `src/config/site.ts`; `PUBLIC_META_PIXEL_ID` only overrides it |
| `META_TEST_EVENT_CODE` | Meta Events Manager, Test Events tab | While testing only, so server events show in Test Events. Remove before the ads start |
| `PUBLIC_GTM_ID`, `PUBLIC_GA4_ID` | Not needed | The container ID is in `src/config/site.ts`. Set either to `off` to turn that tag off |
| `PUBLIC_CONSENT_MODE` | M7 decision | `opt-in` (default) or `opt-out` |
| `PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` | Optional, free Cloudflare account | Extra bot protection |
| `PUBLIC_SITE_ENV` | Not needed | Production is the default since 14 December. Set `staging` only for a preview build |
| `PUBLIC_SITE_URL` | Not needed on Vercel | The canonical link follows the project's production domain, so it becomes https://lp.m7group.ca on the first build after that domain is added |

Formspree is the default route because Pixel8 already uses it and it needs no sending domain: one form, pointed at the inbox it delivers to, with a copy of every submission kept in its dashboard. It is built to be posted to from a web page, so the server checks each lead and the visitor's browser sends it (see "How a lead is handled" in the README). Web3Forms works the same way. Resend and the webhook remain available for a route that runs entirely on the server.

## Live address: lp.m7group.ca

m7group.ca's DNS is on Cloudflare (checked 14 December). `lp.m7group.ca` does not exist yet.

1. In the Vercel project: Settings, Domains, add `lp.m7group.ca`. Vercel shows a CNAME record (name `lp`, and a value to copy exactly) and sometimes a TXT record for verification.
2. M7's web manager adds those records in Cloudflare. The CNAME must be **DNS only (grey cloud)**, not proxied, or Vercel cannot issue the certificate.
3. When Vercel shows the domain as valid, redeploy (or push any change) so the canonical link picks up the new address.
4. Change the ad destination URLs to https://lp.m7group.ca/ with UTM parameters.

## Tag Manager notes

The page loads M7's main container, `GTM-WZWCQQ7T`, after the visitor accepts cookies. Using the same container as m7group.ca does not double count: each page loads it once, and the landing page shows in GA4 under its own hostname. Because `lp.m7group.ca` shares the m7group.ca domain, a visitor moving between the two counts as one user with no cross-domain setup.

What the container needs:

- **Block main-site-only tags on this page.** Every tag in the container runs here too. Anything meant only for m7group.ca (chat widget, pop-ups, call tracking, a Meta Pixel tag, other scripts) needs an exception trigger on Page Hostname equals `lp.m7group.ca` (and `m7-sales-page.vercel.app` until the domain moves).
- **A lead conversion.** Add a Custom Event trigger on `generate_lead`, then a GA4 event tag (event name `generate_lead`) and mark it as a key event in GA4. If Google Ads sends traffic here, add a Google Ads conversion tag on the same trigger. Don't use GA4's automatic `form_submit` as the conversion: it fires on any submit attempt, including failed ones.
- **No Meta Pixel tag.** The page fires the pixel itself, with a matching server event, so Meta counts each lead once.

Events the page sends to the dataLayer: `generate_lead` (only after the lead is received, once per lead, never on reload), `phone_click`, `cta_click`, `form_start`, `form_error`, `video_start`, `video_progress`, `video_complete`. None carry personal information. GA4 already collects `form_start` on its own, so don't forward the page's copy.

To test in Tag Manager Preview, accept the cookie notice first: nothing loads until then. Test visits show in M7's GA4 under the hostname they were made on.

## What has been tested, and how

Everything below was run against a local build, first on 4 December 2026 and again on 7 December after the case studies and reviews went in, once more that day with the real video and the fixed header button, again after the client video carousel, the sales inbox and the redrawn report illustration went in, and on 11 December after the client videos were replaced by written case studies. Nothing has been tested against a live third-party service. What was checked on the deployed staging link is listed separately.

**Automated, 27 passing, none skipped** (`npm run test:e2e`; Resend, Formspree, Web3Forms, the webhook receiver and the Meta Graph API replaced by a local mock).

- Page loads with no console errors and contacts no outside host before consent.
- Every phone link dials `tel:+19057645664` and is tracked with its location.
- CTA scrolls to the form, focuses the first field, is tracked.
- The header button stays visible on desktop at the top of the page, mid-page and at the form; the action bar on mobile shows and hides correctly; no horizontal overflow at 390px.
- Report illustration: cover and the three summary headings present, no numbers or amounts anywhere in the drawing, no placeholder marker, hidden from screen readers and described to them as an illustration, and the text stays on its sheets at 1440 and 390px.
- Case studies: four, Etlas Freight first on its panel with the $697,569 figure and no other dollar figure on the section; the other three side by side at 1440 and stacked at 390 with no horizontal overflow; nothing set as a quotation; nothing on the page mentions AI-generated people; the VSL is the only video; the four removed video files are no longer served (404); results note and source line at the bottom of the section, after the reviews.
- Client reviews: two, each with a five-star rating that is announced to screen readers, no quotation marks, and the link to M7's published reviews.
- VSL loads only on play, has controls, sound on, and says captions are available; reports start, 25, 50, 75 and complete, each once. With the current video the captions are in the picture, so the test checks that no captions file is loaded; with a video that has a captions file it checks that the track is on by default (last run that way on 7 December, before the real video went in).
- Empty and invalid submissions show a message per field, move focus, send nothing.
- A valid lead after accepting cookies: email addressed to sales@m7tax.com with reply-to set and attribution included (and to the addresses in `LEAD_NOTIFY_TO` instead when that is set); webhook signed correctly; one Conversions API `Lead` with hashed identifiers; one browser `Lead` with the same event ID; no personal information in any analytics call; reload does not convert again.
- Same person again: thank-you page, no second delivery, no second conversion.
- Formspree route (no email service on the server): the lead is posted to the Formspree form by the page with name, email, business, phone, attribution and a reference; the thank-you page shows only after Formspree accepts it; one Conversions API `Lead` and one browser `Lead` with the same event ID; the form id is not in the page before a lead is sent. Formspree refusing it: error with phone number, no conversion, the status and error code in the browser console but none of the visitor's details, and a retry sends it once. A made-up receipt, or one issued for a different lead, is refused. Web3Forms is used when it is the only one set, and Formspree comes first when both are.
- Cookies declined: no tags, no Conversions API event, lead still delivered.
- Thank-you page opened directly: no conversion.
- JavaScript off: browser validation applies, lead is delivered, thank-you page shown.
- No delivery channel configured, or every channel failing: error with phone number, no success, no conversion; a retry after recovery succeeds once.
- One channel failing while another succeeds: lead is kept, failure is logged.
- Server-side validation, honeypot, too-fast submissions, cross-site posts, oversized bodies, wrong methods and rate limiting.
- Server logs contain no personal information.

**Also checked by hand or script:**

- Screenshots reviewed at all seven widths, plus form error, sticky bar and cookie notice states.
- Production build with everything outstanding: no placeholder text, video or report reaches the page, and no unconfirmed client name, figure or review does either. Re-checked 7 December: with every client item still unconfirmed, the whole section is left out. Re-checked 11 December with everything approved: the four case studies and two reviews are in the production page and nothing mentions AI-generated people. The sales inbox address appears only in server code, never in the page or its scripts.
- GTM mode: container requested only after consent.
- Builds succeed for the Node, Vercel and Netlify targets. The Vercel and Netlify outputs were inspected but **not deployed**.
- axe-core (WCAG 2.0/2.1/2.2 A and AA rules) on both pages, desktop and mobile, including the error and video-playing states: 0 violations. Solid colour pairs were also calculated by hand; the lowest is 4.98:1. Text over the video thumbnail (the "Play video" label on its dark gradient) cannot be measured automatically and was checked by eye only.
- Keyboard: logical tab order, visible focus ring on every control, skip link.
- Lab performance on the local build, phone profile with 4x CPU slowdown and a 1.6 Mbps connection: largest contentful paint about 0.8s, layout shift 0.0005, 10 requests, 328 KB transferred. These are lab figures from a local server, not field results. The targets in the brief (LCP 2.5s, CLS 0.1, INP 200ms) still need checking on the deployed URL with PageSpeed Insights; INP was not measured.

**Checked on the staging link** (https://m7-sales-page.vercel.app/, 7 December, headless Chromium at 1440 and 390px): the page loads with no console errors, no broken images and no horizontal overflow; it is `noindex`; the lead endpoint rejects an empty submission with a message per field. After the carousel and the report illustration went in: the four client video slots, the results note followed by the AI disclaimer (since reworded to cover all the videos, with the per-video labels removed), the two starred reviews and the redrawn report (with no placeholder marker) are all present, and on desktop the carousel's next arrow moves the row on by one video. After the video went in: the video file is not requested until play is pressed, then starts playing at 1920×1080 with sound and controls (the first seconds were watched, not the whole 59); the desktop header button is visible at the top of the page, mid-page and at the form. After the client videos went in: none of the four is requested before it is played; each then plays on the live page at 1920px wide with sound, controls and its captions showing, and starting one pauses the others (only the first second or so of each was played, not the full 30). A valid lead was **not** submitted there.

**Not tested:**

- A real email arriving in a real inbox.
- Real Meta Pixel, Conversions API, GTM or GA4 receiving events.
- Turnstile (code path is written, no keys to try it with).
- YouTube and Vimeo playback (code is written; the tests use a self-hosted file).
- Real phones. Mobile checks used Chromium's device emulation, not iOS Safari or Android Chrome on hardware.
- On the staging link: a valid lead from form to inbox, tracking, video playback, and anything beyond the load check above. The automated suite has not been run against it.

## Known limits

- **Neither Formspree nor Web3Forms has been tried with a real form.** The tests use stand-ins that answer the way each service's documentation says it does. The first real submission after the form id is set is the test: check that the email arrives, is not in spam, and that Reply goes to the lead. If the form shows its error instead, the browser console gives Formspree's status and error code; the usual cause is CAPTCHA still being on for the form.
- On these routes the lead's details pass through the form service on the way to the inbox (Formspree also keeps each submission in its dashboard), and the form id or access key is visible to any browser that submits a valid form. Both services treat those as public: all they can do is deliver a form to the one inbox. When the plan's monthly limit is reached (50 on Formspree's free plan) the service stops accepting submissions and the form shows its error with the phone number.
- On these routes a visitor with JavaScript turned off cannot send the form; they get a plain page with the phone number. With Resend or the webhook the form works without JavaScript.
- The rate limit and duplicate memory live in the server instance's memory. On serverless hosts each instance keeps its own, so they are a first line of defence, not a guarantee. Every lead carries a reference ID for de-duplication downstream, and Resend is sent an idempotency key.
- `npm audit` reports 13 advisories (9 moderate, 4 high). All are in the Vercel and Netlify adapters' build tooling (`tar`, `path-to-regexp`, `minimatch`, `archiver`), not in `astro`, `@astrojs/node` or this project's own code. The non-breaking fix changes nothing; the forced fix downgrades the Vercel adapter by four major versions. Re-run `npm audit` when the adapters publish updates.
- The repository is **public** on GitHub. It contains no secrets, but it does contain M7's logo and this campaign's copy ahead of launch. Make it private if that matters.
- English only.

## Pre-launch checklist

Run `npm run check:launch` first; it reports the configuration items automatically.

- [x] Official VSL and thumbnail in place; `vsl.status` is `'approved'` (7 December)
- [ ] M7 confirms the supplied video is the final cut
- [x] Report illustration redrawn and kept (7 December)
- [x] M7 is happy for the health check to be pictured as ending with something written (confirmed 7 December)
- [x] AI-presented client videos removed at M7's request; four written case studies in their place (11 December)
- [x] Each case study set to `'approved'`; M7 and the clients have agreed to the names and results (confirmed 7 December)
- [x] Client reviews and star ratings confirmed and set to `'approved'` (7 December)
- [x] All draft copy signed off; offer scope and "No cost. No obligation." confirmed (7 December)
- [x] Phone number confirmed and staffed during ad hours (7 December)
- [x] Switched to production in code; staging note and placeholder markers gone (14 December)
- [ ] `lp.m7group.ca` added in Vercel, CNAME set in Cloudflare as DNS only, page loads on https://lp.m7group.ca with a valid certificate, canonical link shows it
- [ ] Formspree form created and its id set; the form emails sales@m7tax.com, CAPTCHA off, restricted to the live domain, plan limit enough for the campaign; a test lead received at sales@m7tax.com, not in spam, and Reply goes to the lead
- [x] Meta Pixel ID and Tag Manager ID set (14 December)
- [ ] Conversions API token set in Vercel; test `Lead` seen in Events Manager from browser and server, de-duplicated
- [ ] `META_TEST_EVENT_CODE` removed
- [ ] GTM container: main-site-only tags blocked on this hostname; `generate_lead` trigger with a GA4 event tag (and Google Ads conversion if used); `generate_lead` marked as a key event; checked in Tag Manager Preview
- [x] Consent mode confirmed as opt-in; privacy policy covers the form and tracking (7 December)
- [ ] Page checked on a real iPhone and a real Android phone: video, captions, form, action bar, call links
- [ ] PageSpeed Insights run on the live URL
- [ ] Ad destination URLs carry UTM parameters; a test click shows them on the resulting lead
- [x] Live address decided: https://lp.m7group.ca (11 December; replaces the 7 December decision to use the Vercel link)
