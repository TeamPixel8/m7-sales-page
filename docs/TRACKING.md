# Tracking

All analytics goes through one function, `track(name, params)` in `src/scripts/tracking.ts`. It forwards each event to the `dataLayer` (for Google Tag Manager), to GA4 directly when no GTM container is set, and to the Meta Pixel.

## Status

| Layer | State |
| --- | --- |
| Event code (browser) | **Implemented and tested** with dummy tag IDs: 22 automated checks in `tests/e2e.mjs` |
| Conversions API call (server) | **Implemented and tested against a local mock** of the Graph API. Not yet sent to Meta |
| Real Pixel / GTM / GA4 IDs | **Not configured.** No IDs or tokens have been supplied |
| Verified in Meta Events Manager and GA4 | **Not done.** Needs the real IDs and a deployed URL |
| Production-ready | **No**, until the two rows above are complete |

## Consent

Google Consent Mode v2 defaults are set to denied on every page load. No tag script (Meta, GTM or GA4) is requested until the visitor accepts the cookie notice. Events that happen before the visitor answers are held (up to 40) and sent on Accept, or dropped on Decline. The choice is stored in `localStorage` and can be changed from "Cookie settings" in the footer.

`PUBLIC_CONSENT_MODE=opt-out` loads tags immediately and lets the visitor decline. The default is `opt-in`. Which mode is right is a legal decision for M7.

The cookie notice only appears when at least one tag ID is configured.

## Events

| Event | When | Parameters | Meta Pixel |
| --- | --- | --- | --- |
| page view | Page load, after consent | (standard) | `PageView` |
| `cta_click` | Any "Claim My Free Health Check" button that scrolls to the form | `cta_location`: `hero`, `header`, `sticky-bar` | `CTAClick` (custom) |
| `phone_click` | Any click-to-call link | `click_location`: `header`, `hero`, `form`, `form-error`, `sticky-bar`, `thank-you` | `Contact` |
| `form_start` | First focus inside the form | `form_id` | `FormStart` (custom) |
| `form_error` | Submit blocked by validation | `form_id`, `error_fields` (field names only) | not sent |
| `generate_lead` | Thank-you page, once, only after the server confirmed delivery | `form_id` | `Lead`, with `eventID` |
| `video_start` | First play | `video_id`, `video_kind` (`vsl` or `testimonial`), `video_title`, `video_provider` | `VideoStart` (custom) |
| `video_progress` | 25%, 50%, 75% watched | as above + `video_percent` | `VideoProgress` (custom) |
| `video_complete` | 98% watched or ended | as above + `video_percent: 100` | `VideoComplete` (custom) |

Testimonial engagement is the three `video_*` events with `video_kind: 'testimonial'`.

No event carries a name, email address, phone number or business name. The thank-you URL has no query string.

## The lead conversion

1. The server accepts a lead only after a delivery channel confirms it, and returns the lead's ID.
2. The browser stores that ID for the session and opens `/thank-you/`.
3. The thank-you page fires `generate_lead` / Meta `Lead` with `eventID` set to the lead ID, then clears the marker. Reloading or opening the page directly fires nothing. A repeat submission by the same person fires nothing.
4. If the visitor consented, the server sends `Lead` to the Meta Conversions API with `event_id` set to the same lead ID. Email, phone, first and last name are SHA-256 hashed before sending; `fbp`, `fbc`, IP address and user agent are included for matching.

Meta de-duplicates the browser and server events on `event_name` + `event_id`.

## Google Tag Manager set-up

With `PUBLIC_GTM_ID` set, the page pushes the events above to `dataLayer` as `{ event: 'cta_click', cta_location: 'hero' }` and so on. In the container:

- Create a Custom Event trigger per event name.
- Create Data Layer Variables for the parameters you want (`cta_location`, `click_location`, `video_percent`, `video_kind`, `form_id`).
- Add a GA4 Configuration tag and one GA4 Event tag per trigger. Mark `generate_lead` as a key event in GA4.
- Do not add a second Meta Pixel in GTM: the page already loads it from `PUBLIC_META_PIXEL_ID`.

Without GTM, set `PUBLIC_GA4_ID` and the same events are sent to GA4 directly.

## Testing with real IDs

1. Deploy to staging with `PUBLIC_META_PIXEL_ID`, `META_CAPI_TOKEN`, `META_TEST_EVENT_CODE` and the Google ID set.
2. Open the page with Meta Pixel Helper and GA4 DebugView (or GTM Preview) running. Accept cookies.
3. Play the video, click a CTA, click a phone link: check each event arrives.
4. Submit a test lead. In Events Manager > Test Events, confirm one browser `Lead` and one server `Lead` with the same event ID, shown as de-duplicated.
5. Remove `META_TEST_EVENT_CODE` before launch. `npm run check:launch` flags it if left in.

## Inspecting events without any account

Every event is also appended to `window.__m7Events`. Type that in the browser console on any build to see what has fired.
