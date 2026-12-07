# Handoff — M7 year-end health check landing page

Prepared 4 December 2026 for review by Pixel8 and M7 Group. Updated 7 December 2026: staging link, case studies and client reviews.

## Where things stand

| Item | State |
| --- | --- |
| Landing page and thank-you page | Built, reviewed at 375, 390, 430, 768, 1024, 1440 and 1920px |
| Lead form and endpoint | Built and tested end to end against local mock services |
| Click-to-call | Working on every phone link, `tel:+19057645664` |
| Tracking | Built and tested with dummy IDs. **No real IDs configured, nothing verified in Meta or GA4** |
| Lead delivery to M7 and Pixel8 inboxes | **Not configured.** Needs an email API key and recipient addresses |
| Staging deployment | **Live at https://m7-sales-page.vercel.app/** on Pixel8's Vercel account. Every push to the branch redeploys it. No settings are configured there yet, so the form points visitors to the phone number |
| Figma file | Built: desktop 1440 and mobile 390. Brought up to date with the build on 7 December (video thumbnail, case studies, reviews). See "Figma file" |
| Case studies and client reviews | In place from Pixel8's content handoff, checked against M7's published case studies. **Awaiting M7 sign-off**; left out of a production build until approved |
| VSL | **In place.** M7's 59-second video, supplied 7 December, with its captions burned into the picture. The thumbnail is a frame from the video |
| Client videos | **Outstanding.** Switched off; the written reviews stand in |

Screenshots of the current build are in [`docs/screenshots/`](screenshots/).

## Staging

https://m7-sales-page.vercel.app/

The Vercel project is connected to `TeamPixel8/m7-sales-page`, branch `claude/intelligent-franklin-29tbxe`. Pushing to the branch redeploys the link within a minute or two. The page is `noindex`.

No environment variables are set on it yet. The page is fully browsable, but the form tells visitors it is not accepting requests yet and points them to the phone number. It never shows a false success. To make the form deliver, add the variables in "Settings still needed" under the Vercel project's Settings, Environment Variables, then redeploy.

Staging shows everything, including content M7 has not signed off. A production build (`PUBLIC_SITE_ENV=production`) leaves out anything still marked `'placeholder'` or `'unconfirmed'`.

## What was built

1. **Header.** Official M7 logo, click-to-call. On desktop the claim button is always in the header and does not change as the page scrolls. On phones the header carries the call button, and a claim bar slides up from the bottom whenever no in-page button or the form is on screen.
2. **Hero.** "December 2026 offer", the headline on three fixed lines with the last in M7 orange, the "FREE year-end financial health check" line.
3. **VSL.** Large 16:9 player showing M7's video (59 seconds). Thumbnail and play button only until the visitor presses play; then native controls and sound on. No autoplay, and nothing of the video is downloaded before play. The captions are part of the picture, so they are always on and there is no separate captions file. The player also supports a captions file, YouTube or Vimeo if the video is replaced.
4. **Primary CTA.** "Claim My Free Health Check" with "No cost. No obligation.", smooth-scrolls to the form and focuses the first field on desktop.
5. **Three benefits** as ruled rows with drawn icons, beside a sample report visual (conditional on M7's confirmation).
6. **Case studies by industry.** Trucking & Logistics (Etlas Freight, $697,569 recovered in sales tax), Construction & Trades (TerraVax), Retail & E-commerce (GoodMinds and associated businesses). Only the Etlas figure is shown as a number because it is the only one M7 publishes. A line under the cards says the results are from full engagements, not the free health check, and are not guaranteed.
7. **Client reviews.** Four written reviews as a ruled list: Buerhan Maierdan, David Vargas, Ivan Monrreal, Achilles. They are summaries, so they carry no quotation marks, and a line beneath links to the originals on m7group.ca. Two client video slots remain in the content file, switched off until real videos arrive.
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
- **Updated on 7 December to match the build.** Section 03 now has the real video thumbnail and the 0:59 running time; section 06 has the three case studies and the results note; section 07 has the four client reviews in place of the two video slots, and keeps its name. Every line break in those sections was checked against the built page, and both frames were compared with screenshots of the build side by side. The frames are now 4757px (desktop) and 4921px (mobile) tall.
- The mobile results note is 346px wide, 4px narrower than its column, so that it breaks where the built page does.
- On mobile the three industry cards are a horizontal scroller, so cards two and three run past the frame edge and are clipped.
- Only the default state is drawn. Hover, focus, form errors, the cookie notice and the thank-you page are in the build but not in Figma.
- The 12-column grid is a layout guide on the desktop frame, switched off by default.
- The file was checked through Figma's API and rendered screenshots, not by opening it in the app. Its sharing settings and folder have not been checked.

## Design decisions to review

- **Colour.** The mockup uses a bright blue. M7's site does not: its palette is navy `#132348` and orange `#EE8415` on white, with a pale tint `#F5F5FF`. The brief makes the live site the source of truth for brand, so the page is navy and white with orange for the action colour and headline emphasis. This is the one deliberate departure from the mockup. The action colour is a single token (`--accent` in `src/styles/global.css`) if M7 prefers otherwise.
- **Type.** Inter, because it is the typeface m7group.ca uses. Headings are set tight at weight 700 as on the M7 site.
- **Layout.** Left-aligned on a 12-column grid at M7's 1240px container width. The video straddles the edge where the navy hero meets the white page. Benefits are ruled rows, not cards. The slash from the M7 logo is used once large (closing section) and once small (hero label).
- **Video thumbnail.** A frame from M7's own video, about half a second in, so the picture does not jump when it starts. That frame had one caption word fading in at the bottom; it was painted out of the thumbnail only. The video itself is untouched apart from being re-encoded from the 4K master to 1080p for the web (121 MB down to 14 MB).
- **Video hosting.** The video is served from the site itself. That is fine for staging and for moderate traffic. For a heavy paid campaign, a streaming host (Vimeo or YouTube) adapts quality to each visitor's connection and takes the bandwidth off the site; the player already supports both, so it is a two-line change in `src/config/campaign.ts`.
- **Case studies and reviews.** Wording is from Pixel8's content handoff (7 December), each item checked against [M7's published case studies](https://m7group.ca/odoo-accounting-case-studies/). The handoff offered retail or manufacturing for the third card; retail (GoodMinds) is used because the client is named, and the manufacturing study (a Michigan cabinetry company) is kept in the content file ready to swap in or add as a fourth card. The reviews are a typographic list, not cards, with the name and the summary on the same column lines as the case studies above. The industry photographs are stock and are not the clients' own premises or vehicles; the retail one is a European shopping street at dusk, chosen to sit with the truck and crane photographs, with its few small shop signs softened so no real business can be read from it.
- **Supporting copy.** The brief supplied headings and button labels. The short descriptions under each benefit, the closing paragraph and the thank-you page were written for this build and are flagged as draft in `src/config/campaign.ts`. They make no numerical or outcome claims.

## Outstanding from M7

| Needed | Used for | Until it arrives |
| --- | --- | --- |
| Confirmation that the supplied video is the final cut for this campaign | Section 3 | The supplied cut is live on staging |
| Optional: a written transcript of the video | Section 3 | Not included. The burned-in captions cover viewers who cannot hear the audio; a transcript would also serve screen-reader users |
| Sign-off on the three case studies: client names, the $697,569 figure, permission to feature each client on this page | Section 6 | Shown on staging; left out of production, where the heading changes to "Built for the way your industry runs." |
| Sign-off on the four client reviews: names, the summaries, any exact excerpts M7 would rather use | Section 7 | Shown on staging as summaries; left out of production |
| Sign-off on the results note under the case studies | Section 6 | "These results come from full M7 engagements, not from the free health check. Every business is different, and results are not guaranteed." |
| Client testimonial videos, with names, business names and permission | Section 7 | Switched off; the written reviews stand in |
| Confirmation that a written report is part of the offer | Sample report in section 5 | Shown with a note on staging; removed in production |
| Offer scope and sign-off on draft supporting copy | Sections 5, 8, thank-you page | Draft copy in place |
| Confirmation of phone number and staffed hours | Every call link | `(905) 764-5664`, taken from m7group.ca |
| Response-time commitment, if any | Thank-you page | No timeframe is promised |
| Own or client-supplied photography for the three case studies, if available | Section 6 | Licensed stock photographs ([credits](CREDITS.md)) |
| Confirmation that the privacy policy covers this form and ad tracking | Form note, cookie notice | Links to m7group.ca/privacy-policy/ |

## Settings still needed

None of these were available during the build, so none are configured. All go in the host's environment variables. Nothing secret is in the code or the repository.

| Setting | Who has it | Purpose |
| --- | --- | --- |
| `RESEND_API_KEY`, `LEAD_NOTIFY_FROM` | Pixel8 (create a Resend account, verify a sending domain) | Sends lead emails |
| `LEAD_NOTIFY_TO` | M7 and Pixel8 inbox addresses | Who receives leads |
| `LEAD_WEBHOOK_URL`, `LEAD_WEBHOOK_SECRET` | Optional, if leads should also go to a CRM or sheet | Second delivery channel |
| `PUBLIC_META_PIXEL_ID`, `META_CAPI_TOKEN` | M7's Meta Business account | Pixel and Conversions API |
| `PUBLIC_GTM_ID` or `PUBLIC_GA4_ID` | M7's Google account | Analytics |
| `PUBLIC_CONSENT_MODE` | M7 decision | `opt-in` (default) or `opt-out` |
| `PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` | Optional, free Cloudflare account | Extra bot protection |
| `PUBLIC_SITE_ENV=production`, `PUBLIC_SITE_URL` | Set at launch | Removes placeholder content, sets canonical URL |

Resend was chosen as the email service because it needs only an API key. Any other route works through the webhook channel.

## What has been tested, and how

Everything below was run against a local build, first on 4 December 2026 and again on 7 December after the case studies and reviews went in, and once more that day with the real video and the fixed header button. Nothing has been tested against a live third-party service. What was checked on the deployed staging link is listed separately.

**Automated, 22 passing and 1 skipped** (`npm run test:e2e`; Resend, the webhook receiver and the Meta Graph API replaced by a local mock). The skipped test is the client-video one: no client video is switched on, so there is nothing for it to play. It passed on 4 December against the placeholder client videos and runs again as soon as a video is switched on.

- Page loads with no console errors and contacts no outside host before consent.
- Every phone link dials `tel:+19057645664` and is tracked with its location.
- CTA scrolls to the form, focuses the first field, is tracked.
- The header button stays visible on desktop at the top of the page, mid-page and at the form; the action bar on mobile shows and hides correctly; no horizontal overflow at 390px.
- Case studies and client reviews show the supplied content: the Etlas Freight figure, the results note beneath, four reviews with no quotation marks, and the link to M7's published reviews.
- VSL loads only on play, has controls, sound on, and says captions are available; reports start, 25, 50, 75 and complete, each once. With the current video the captions are in the picture, so the test checks that no captions file is loaded; with a video that has a captions file it checks that the track is on by default (last run that way on 7 December, before the real video went in). A client video reports separately and pauses the VSL (skipped for now, see above).
- Empty and invalid submissions show a message per field, move focus, send nothing.
- A valid lead after accepting cookies: email sent to both recipients with reply-to set and attribution included; webhook signed correctly; one Conversions API `Lead` with hashed identifiers; one browser `Lead` with the same event ID; no personal information in any analytics call; reload does not convert again.
- Same person again: thank-you page, no second delivery, no second conversion.
- Cookies declined: no tags, no Conversions API event, lead still delivered.
- Thank-you page opened directly: no conversion.
- JavaScript off: browser validation applies, lead is delivered, thank-you page shown.
- No delivery channel configured, or every channel failing: error with phone number, no success, no conversion; a retry after recovery succeeds once.
- One channel failing while another succeeds: lead is kept, failure is logged.
- Server-side validation, honeypot, too-fast submissions, cross-site posts, oversized bodies, wrong methods and rate limiting.
- Server logs contain no personal information.

**Also checked by hand or script:**

- Screenshots reviewed at all seven widths, plus form error, sticky bar and cookie notice states.
- Production build with everything outstanding: no placeholder text, video or report reaches the page, and no unconfirmed client name, figure or review does either (re-checked 7 December).
- GTM mode: container requested only after consent.
- Builds succeed for the Node, Vercel and Netlify targets. The Vercel and Netlify outputs were inspected but **not deployed**.
- axe-core (WCAG 2.0/2.1/2.2 A and AA rules) on both pages, desktop and mobile, including the error and video-playing states: 0 violations. Solid colour pairs were also calculated by hand; the lowest is 4.98:1. Text over the video thumbnail (the "Play video" label on its dark gradient) cannot be measured automatically and was checked by eye only.
- Keyboard: logical tab order, visible focus ring on every control, skip link.
- Lab performance on the local build, phone profile with 4x CPU slowdown and a 1.6 Mbps connection: largest contentful paint about 0.8s, layout shift 0.0005, 10 requests, 328 KB transferred. These are lab figures from a local server, not field results. The targets in the brief (LCP 2.5s, CLS 0.1, INP 200ms) still need checking on the deployed URL with PageSpeed Insights; INP was not measured.

**Checked on the staging link** (https://m7-sales-page.vercel.app/, 7 December, headless Chromium at 1440 and 390px): the page loads with no console errors, no broken images and no horizontal overflow; it is `noindex`; the case studies, results note and four reviews are present; the lead endpoint rejects an empty submission with a message per field. After the video went in: the video file is not requested until play is pressed, then starts playing at 1920×1080 with sound and controls (the first seconds were watched, not the whole 59); the desktop header button is visible at the top of the page, mid-page and at the form. A valid lead was **not** submitted there.

**Not tested:**

- A real email arriving in a real inbox.
- Real Meta Pixel, Conversions API, GTM or GA4 receiving events.
- Turnstile (code path is written, no keys to try it with).
- YouTube and Vimeo playback (code is written; the tests use a self-hosted file).
- Real phones. Mobile checks used Chromium's device emulation, not iOS Safari or Android Chrome on hardware.
- On the staging link: a valid lead from form to inbox, tracking, video playback, and anything beyond the load check above. The automated suite has not been run against it.

## Known limits

- The rate limit and duplicate memory live in the server instance's memory. On serverless hosts each instance keeps its own, so they are a first line of defence, not a guarantee. Every lead carries a reference ID for de-duplication downstream, and Resend is sent an idempotency key.
- `npm audit` reports 13 advisories (9 moderate, 4 high). All are in the Vercel and Netlify adapters' build tooling (`tar`, `path-to-regexp`, `minimatch`, `archiver`), not in `astro`, `@astrojs/node` or this project's own code. The non-breaking fix changes nothing; the forced fix downgrades the Vercel adapter by four major versions. Re-run `npm audit` when the adapters publish updates.
- The repository is **public** on GitHub. It contains no secrets, but it does contain M7's logo and this campaign's copy ahead of launch. Make it private if that matters.
- English only.

## Pre-launch checklist

Run `npm run check:launch` first; it reports the configuration items automatically.

- [x] Official VSL and thumbnail in place; `vsl.status` is `'approved'` (7 December)
- [ ] M7 confirms the supplied video is the final cut
- [ ] Sample report set to `'approved'` or `'off'`
- [ ] Case studies and client reviews confirmed by M7 and set to `'approved'`, or left out; results note wording confirmed
- [ ] Client videos either approved with permission, or left off
- [ ] All draft copy signed off by M7; offer scope and "No cost. No obligation." confirmed
- [ ] Phone number confirmed and staffed during ad hours
- [ ] `PUBLIC_SITE_ENV=production` and `PUBLIC_SITE_URL` set; site rebuilt
- [ ] Lead delivery configured; a test lead received by both M7 and Pixel8
- [ ] Meta Pixel ID and Conversions API token set; test `Lead` seen in Events Manager from browser and server, de-duplicated
- [ ] `META_TEST_EVENT_CODE` removed
- [ ] GTM or GA4 configured; events visible; `generate_lead` marked as a key event
- [ ] Consent mode confirmed; privacy policy covers the form and tracking
- [ ] Page checked on a real iPhone and a real Android phone: video, captions, form, action bar, call links
- [ ] PageSpeed Insights run on the live URL
- [ ] Ad destination URLs carry UTM parameters; a test click shows them on the resulting lead
- [ ] Custom domain and HTTPS in place
