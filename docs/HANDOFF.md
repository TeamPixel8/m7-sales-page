# Handoff — M7 year-end health check landing page

Prepared 4 December 2026 for review by Pixel8 and M7 Group. Updated 7 December 2026: staging link, real video, client video carousel and reviews, lead inbox.

## Where things stand

| Item | State |
| --- | --- |
| Landing page and thank-you page | Built, reviewed at 375, 390, 430, 768, 1024, 1440 and 1920px |
| Lead form and endpoint | Built and tested end to end against local mock services |
| Click-to-call | Working on every phone link, `tel:+19057645664` |
| Tracking | Built and tested with dummy IDs. **No real IDs configured, nothing verified in Meta or GA4** |
| Lead delivery | Built to send every inquiry through Formspree, which emails the form straight to the inbox set on it (**sales@m7tax.com**). **Not sending yet:** it needs a Formspree form and that form's id (see "Settings still needed"). Until then the form tells visitors to call |
| Staging deployment | **Live at https://m7-sales-page.vercel.app/** on Pixel8's Vercel account. Every push to the branch redeploys it. No settings are configured there yet, so the form points visitors to the phone number |
| Figma file | Built: desktop 1440 and mobile 390. **Sections 05, 06 and 07 are behind the build**: they still show the old report graphic, the three case-study cards and four reviews. See "Figma file" |
| Client videos | **In place.** Four 30-second videos supplied by Pixel8 on 7 December (Etlas Freight, GoTech, Lotus Logistics Inc., Ivan Monrreal), in a carousel with thumbnails and captions. **Approved for the live site**: Pixel8 confirmed on 7 December that M7 and each client have signed off the names, result lines and being featured |
| Client reviews | Two written reviews (David Vargas, Achilles) with star ratings. **Approved for the live site** (confirmed by Pixel8 on 7 December) |
| VSL | **In place.** M7's 59-second video, supplied 7 December, with its captions burned into the picture. The thumbnail is a frame from the video |
| AI-generated presenters | The four client videos will use AI-generated models, not the clients themselves. One line in the small print at the bottom of the section covers all four: "All videos are based on real case studies and presented by AI-generated models." See "Design decisions to review" |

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
5. **Three benefits** as ruled rows with drawn icons, beside an illustration of the report: a navy M7 cover ("Year-End Financial Health Check", December 2026, "Prepared for Your business") with a summary page behind it headed Tax position, Bookkeeping review and Action plan. It is a drawing: body text is plain lines and it shows no figures.
6. **Client videos.** Four horizontal (16:9) videos in a row that scrolls sideways: Buerhan Maierdan of Etlas Freight ($697,569 recovered in sales tax), Bruno da Silva of GoTech, Anastasiia Karasevych of Lotus Logistics Inc., and Ivan Monrreal. Two show at once on desktop with the third at the edge and arrow buttons; on a phone one shows with the next peeking in, and the row is swiped. Each thumbnail is a frame from its video, with the play button and running time (0:30) in the lower left corner so the button never covers the speaker's face. Nothing of a video is downloaded until it is played; captions are on by default. Under each video: the result in a line, then the client and business. The small print for the videos is at the bottom of the section, under the client reviews (see 7). The Etlas figure is the only number because it is the only one M7 publishes.
7. **Client reviews.** "Hear it from M7 clients": the clients without a video, David Vargas (TerraVax) and Achilles, as a ruled list with a five-star rating under each name. They are summaries, so they carry no quotation marks, and a line beneath links to the originals on m7group.ca. All the section's small print follows in one block: that source line; the note that results are from full engagements, not the free health check, and are not guaranteed; then "All videos are based on real case studies and presented by AI-generated models."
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
- **Sections 05, 06 and 07 are behind the build.** Section 05 still has the earlier two-sheet report graphic, not the navy cover and summary page. They were brought up to date earlier on 7 December (real video thumbnail and 0:59 running time in section 03, three case studies, results note, four reviews) and matched the build at that point. Later that day the build changed to the four-video carousel, the AI disclaimer and two starred reviews; that has not been redrawn. Best done once the real video thumbnails exist. Everything else in the file still matches.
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
- **Video hosting.** All five videos are served from the site itself (about 50 MB in total, each loaded only if played). That is fine for staging and for moderate traffic. For a heavy paid campaign, a streaming host (Vimeo or YouTube) adapts quality to each visitor's connection and takes the bandwidth off the site; the player already supports both, so it is a two-line change per video in `src/config/campaign.ts`.
- **Client videos and reviews.** Section 6 was three case-study cards with stock photographs; on 7 December Pixel8 changed it to four client videos, with the remaining clients' reviews listed below. The four names and what each said are from the reviews on [M7's published case studies page](https://m7group.ca/odoo-accounting-case-studies/). The one-line result under each video is a short summary written for this build from that review, not the client's words, and needs approval. Reviews are a typographic list, not cards. The star ratings are five each, as on M7's page for the four video clients; the ratings for David Vargas and Achilles could not be re-read from M7's site on 7 December (it was not responding to automated requests) and should be confirmed.
- **What the client videos say.** The sound of each video was transcribed by machine to make the captions and to check the line printed under it. Each printed result matches what its video says (the Etlas video says "almost $700,000"; the page prints the published $697,569). Two things for M7 to be aware of: in the Etlas Freight and GoTech videos the AI presenter opens with "I'm" and the client's name, while the other two open with "I'm here to share a testimonial from"; and the Etlas Freight logo is on the wall in that video. The captions have not been checked by someone listening.
- **AI-generated presenters.** The original brief said not to use AI-generated people as actual M7 clients. Pixel8 has since directed that the four client videos be presented by AI-generated models, with a disclaimer. On Pixel8's direction the disclaimer is a single line that covers all four videos, "All videos are based on real case studies and presented by AI-generated models.", with no separate label under each video (an earlier version had both), and it sits with the rest of the small print at the bottom of the section, below the client reviews, not directly under the videos. It is the only AI disclosure on the page and it is now about a screen below the videos, so it should not be removed or made smaller while a model stands in for a client, and M7 should consider putting the same disclosure inside the videos themselves. If a video with a client in person is ever added, the page switches to labelling the AI videos one by one. Before launch M7 should have each client's agreement to their name and story being presented this way, and the wording should be checked against the ad platforms' rules on AI-generated people in ads. The old case-study wording (TerraVax, GoodMinds, the Michigan cabinetry company) is kept as a comment in the content file.
- **Report illustration.** Pixel8 confirmed on 7 December that no real sample report will be supplied, so the picture in section 5 was redrawn as the finished visual and its "pending confirmation" marker removed: a navy cover with the logo and the slash from it, and a white summary page behind with the three headings that mirror the three benefits. Everything else on the page is drawn as lines, so nothing in it can be read as a real client's result. It still pictures a written report, which is why M7's confirmation of that is listed under "Outstanding from M7".
- **Supporting copy.** The brief supplied headings and button labels. The short descriptions under each benefit, the closing paragraph and the thank-you page were written for this build and are flagged as draft in `src/config/campaign.ts`. They make no numerical or outcome claims.

## Outstanding from M7

| Needed | Used for | Until it arrives |
| --- | --- | --- |
| Confirmation that the supplied video is the final cut for this campaign | Section 3 | The supplied cut is live on staging |
| Optional: a written transcript of the video | Section 3 | Not included. The burned-in captions cover viewers who cannot hear the audio; a transcript would also serve screen-reader users |
| Sign-off on the results note and the AI disclaimer, and on their place at the bottom of the section | Section 6 | "These results come from full M7 engagements, not from the free health check. Every business is different, and results are not guaranteed." then "All videos are based on real case studies and presented by AI-generated models." |
| Response-time commitment, if any | Thank-you page | No timeframe is promised |

## Confirmed by Pixel8 on 7 December 2026

Pixel8's design director went through the open items one at a time and confirmed the following. Where M7 or a client had to agree, the confirmation is that they have.

| Item | Answer |
| --- | --- |
| Four client videos and two client reviews: names, result lines, the $697,569 figure and each client's permission | Approved. All six are set to `'approved'` and are part of the live build |
| The two videos in which the AI presenter introduces themselves by the client's name (Etlas Freight, GoTech), and the Etlas Freight logo in one | Keep as they are |
| Machine-made captions on the four client videos | Leave as they are; no proofread planned |
| Phone number (905) 764-5664 | Correct, and staffed while the ads run |
| The offer: free, "No cost. No obligation." | Accurate as written |
| Supporting copy written for this build (benefit descriptions, closing paragraph, thank-you page steps) | Approved as written |
| Report illustration | Keep. The health check does end with something written for the client |
| Cookie notice | Stays opt-in: nothing loads until the visitor accepts |
| Privacy policy at m7group.ca/privacy-policy/ | Covers this form and the ad tracking |
| Live address | The page launches on https://m7-sales-page.vercel.app/, not on a custom domain |
| Meta Pixel ID; GA4 or Tag Manager ID | **Not available yet.** No tracking runs until they are supplied |

## Settings still needed

None of these were available during the build, so none are configured. All go in the host's environment variables. Nothing secret is in the code or the repository.

| Setting | Who has it | Purpose |
| --- | --- | --- |
| `FORMSPREE_FORM_ID` | Pixel8's Formspree account: create a form, set its email to sales@m7tax.com (M7 confirms once by email), turn CAPTCHA off for the form and restrict it to the live domain. The id is the letters after `formspree.io/f/`. It is not a secret and can instead be written into `DEFAULT_FORMSPREE_FORM` in `src/lib/server/sinks.ts` | Sends each inquiry to that inbox. **Required before any inquiry is sent** (unless one of the routes below is used instead). 50 submissions a month on the free plan, 200 on Personal |
| `WEB3FORMS_ACCESS_KEY` | Optional alternative. Enter sales@m7tax.com at web3forms.com and the key arrives in that inbox. No account | Same idea as Formspree, 250 a month free. Used only when no Formspree form is set |
| `RESEND_API_KEY`, `LEAD_NOTIFY_FROM` | Optional alternative (a Resend account and a verified sending domain, which needs DNS records added by whoever manages that domain) | Lead emails sent by the site's own server. When set, Formspree or Web3Forms is only used if this fails |
| `LEAD_NOTIFY_TO` | Optional, Resend only | Resend sends to **sales@m7tax.com** without it. Set it only to send elsewhere or to add a copy (comma-separated) |
| `LEAD_WEBHOOK_URL`, `LEAD_WEBHOOK_SECRET` | Optional, if leads should also go to a CRM or sheet | Second delivery channel |
| `PUBLIC_META_PIXEL_ID`, `META_CAPI_TOKEN` | M7's Meta Business account | Pixel and Conversions API |
| `PUBLIC_GTM_ID` or `PUBLIC_GA4_ID` | M7's Google account | Analytics |
| `PUBLIC_CONSENT_MODE` | M7 decision | `opt-in` (default) or `opt-out` |
| `PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` | Optional, free Cloudflare account | Extra bot protection |
| `PUBLIC_SITE_ENV=production`, `PUBLIC_SITE_URL` | Set at launch | Removes placeholder content, sets canonical URL |

Formspree is the default route because Pixel8 already uses it and it needs no sending domain: one form, pointed at the inbox it delivers to, with a copy of every submission kept in its dashboard. It is built to be posted to from a web page, so the server checks each lead and the visitor's browser sends it (see "How a lead is handled" in the README). Web3Forms works the same way. Resend and the webhook remain available for a route that runs entirely on the server.

## What has been tested, and how

Everything below was run against a local build, first on 4 December 2026 and again on 7 December after the case studies and reviews went in, once more that day with the real video and the fixed header button, and again after the client video carousel, the sales inbox and the redrawn report illustration went in. Nothing has been tested against a live third-party service. What was checked on the deployed staging link is listed separately.

**Automated, 28 passing, none skipped** (`npm run test:e2e`; Resend, Formspree, Web3Forms, the webhook receiver and the Meta Graph API replaced by a local mock). The client-video test plays the first of the supplied videos.

- Page loads with no console errors and contacts no outside host before consent.
- Every phone link dials `tel:+19057645664` and is tracked with its location.
- CTA scrolls to the form, focuses the first field, is tracked.
- The header button stays visible on desktop at the top of the page, mid-page and at the form; the action bar on mobile shows and hides correctly; no horizontal overflow at 390px.
- Report illustration: cover and the three summary headings present, no numbers or amounts anywhere in the drawing, no placeholder marker, hidden from screen readers and described to them as an illustration, and the text stays on its sheets at 1440 and 390px.
- Client videos: four players in the carousel, each with its thumbnail and running time and the play button in the lower left corner, Etlas Freight first with its figure and no other dollar figure shown, no AI label under the individual videos, the results note and the one AI disclaimer that covers all of them, both in the small print at the bottom of the section after the reviews and the source line. The arrows show only in the direction there is something to scroll to, the last video ends fully in view, and the row does not widen the page; at 390px there are no arrows, the row scrolls and the next video peeks in.
- Client reviews: two, each with a five-star rating that is announced to screen readers, no quotation marks, and the link to M7's published reviews.
- VSL loads only on play, has controls, sound on, and says captions are available; reports start, 25, 50, 75 and complete, each once. With the current video the captions are in the picture, so the test checks that no captions file is loaded; with a video that has a captions file it checks that the track is on by default (last run that way on 7 December, before the real video went in). A client video reports separately and pauses the VSL; it plays the supplied file (1920px wide, 30 seconds) with controls, sound, and its captions on by default. All four video files and captions files are served, and the captions spell the names, "M7" and "Odoo" correctly.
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
- Production build with everything outstanding: no placeholder text, video or report reaches the page, and no unconfirmed client name, figure or review does either. Re-checked 7 December after the carousel went in: with all four videos and both reviews still unconfirmed, the whole section is left out. The sales inbox address appears only in server code, never in the page or its scripts.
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
- [x] Four client videos, thumbnails and captions added (7 December)
- [x] Captions: left as transcribed, with names corrected (Pixel8's decision, 7 December)
- [x] Each client video set to `'approved'`; M7 and the clients have agreed (confirmed 7 December)
- [x] Each client has agreed to an AI-generated model presenting their story (confirmed 7 December); the disclaimer line is on the page, in the small print at the bottom of the client section
- [x] Client reviews and star ratings confirmed and set to `'approved'` (7 December)
- [x] All draft copy signed off; offer scope and "No cost. No obligation." confirmed (7 December)
- [x] Phone number confirmed and staffed during ad hours (7 December)
- [ ] `PUBLIC_SITE_ENV=production` and `PUBLIC_SITE_URL=https://m7-sales-page.vercel.app` set; site rebuilt
- [ ] Formspree form created and its id set; the form emails sales@m7tax.com, CAPTCHA off, restricted to the live domain, plan limit enough for the campaign; a test lead received at sales@m7tax.com, not in spam, and Reply goes to the lead
- [ ] Meta Pixel ID and Conversions API token set; test `Lead` seen in Events Manager from browser and server, de-duplicated
- [ ] `META_TEST_EVENT_CODE` removed
- [ ] GTM or GA4 configured; events visible; `generate_lead` marked as a key event
- [x] Consent mode confirmed as opt-in; privacy policy covers the form and tracking (7 December)
- [ ] Page checked on a real iPhone and a real Android phone: video, captions, form, action bar, call links
- [ ] PageSpeed Insights run on the live URL
- [ ] Ad destination URLs carry UTM parameters; a test click shows them on the resulting lead
- [x] Live address decided: the Vercel link, which already has HTTPS. No custom domain (7 December)
