/**
 * Pre-launch check. Lists what still stands between this build and a live
 * campaign: placeholder content, missing settings and copy that needs sign-off.
 *
 *   npm run check:launch
 *
 * Settings are read from the environment, then from .env.production and .env
 * if they exist. Exits with code 1 while any blocker remains.
 * It reads configuration only. It does not test delivery or tracking.
 */
import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = (file) => readFileSync(resolve(root, file), 'utf8');

// --- Settings -------------------------------------------------------------------
const settings = {};
for (const file of ['.env', '.env.production']) {
  if (!existsSync(resolve(root, file))) continue;
  for (const line of read(file).split('\n')) {
    const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (match) settings[match[1]] = match[2].replace(/^["']|["']$/g, '');
  }
}
Object.assign(settings, Object.fromEntries(Object.entries(process.env).filter(([, v]) => v !== undefined)));
const has = (key) => Boolean((settings[key] || '').trim());

const blockers = [];
const warnings = [];
const confirm = [];
const passed = [];
const check = (ok, list, message, okMessage) => (ok ? okMessage && passed.push(okMessage) : list.push(message));

// --- Content --------------------------------------------------------------------
const campaign = read('src/config/campaign.ts');
const block = (name) => {
  const start = campaign.indexOf(`export const ${name} =`);
  const next = campaign.indexOf('\nexport const ', start + 1);
  return campaign.slice(start, next === -1 ? undefined : next);
};
const statusOf = (text) => text.match(/status:\s*'(\w+)'/)?.[1];

const vsl = block('vsl');
check(statusOf(vsl) === 'approved', blockers, 'VSL is still a placeholder. Add the official video, thumbnail and captions, then set vsl.status to \'approved\'.', 'VSL approved');
if (statusOf(vsl) === 'approved') {
  check(!vsl.includes('placeholder-video.mp4'), blockers, 'vsl.status is approved but the video still points at the placeholder file.');
  check(!vsl.includes('vsl-poster-placeholder'), blockers, 'vsl.status is approved but the thumbnail is still the placeholder poster.');
  check(!/durationLabel:\s*''/.test(vsl), warnings, 'vsl.durationLabel is empty. Add the running time (e.g. "2:14") once the final cut is timed.');
}

const benefits = block('benefits');
const report = benefits.slice(benefits.indexOf('sampleReport'));
check(statusOf(report) !== 'placeholder', blockers, 'The report illustration is still marked as a placeholder. Set benefits.sampleReport.status to \'approved\' to keep it or \'off\' to remove it.', `Report illustration decided (${statusOf(report)})`);

const statuses = (text) => [...text.matchAll(/status:\s*'(\w+)'/g)].map((m) => m[1]);
const count = (list, value) => list.filter((s) => s === value).length;
const SIGN_OFF = "left out of a production build until M7 confirms the client name, the wording and permission to feature them, and the status is set to 'approved'";

const videoBlock = block('clientVideos');
const clips = statuses(videoBlock);
const aiClips = (videoBlock.match(/aiModel:\s*true/g) || []).length;
check(count(clips, 'placeholder') === 0, warnings, `${count(clips, 'placeholder')} of ${clips.length} client videos are placeholders. They are removed from a production build until the finished video and thumbnail are added.`);
check(count(clips, 'unconfirmed') === 0, warnings, `${count(clips, 'unconfirmed')} of ${clips.length} client videos are 'unconfirmed'. They are ${SIGN_OFF}.`);
if (count(clips, 'placeholder') + count(clips, 'unconfirmed') === 0) passed.push(`Client videos decided (${count(clips, 'approved')} approved, ${count(clips, 'off')} off)`);
check(!videoBlock.includes('placeholder-video.mp4') || count(clips, 'approved') === 0, blockers, 'A client video is approved but still points at the placeholder file.');

const reviews = statuses(block('testimonials'));
check(count(reviews, 'unconfirmed') === 0, warnings, `${count(reviews, 'unconfirmed')} of ${reviews.length} client reviews are 'unconfirmed'. They are ${SIGN_OFF}.`, `Client reviews decided (${count(reviews, 'approved')} approved)`);
if (count(clips, 'approved') + count(reviews, 'approved') === 0) warnings.push('No client video or review is approved, so a production build leaves out the whole "Real businesses. Real results." section.');

// --- Site -----------------------------------------------------------------------
check(settings.PUBLIC_SITE_ENV === 'production', blockers, 'PUBLIC_SITE_ENV is not "production". Placeholder markers are still shown.', 'Production mode');
check(/^https:\/\//.test(settings.PUBLIC_SITE_URL || ''), blockers, 'PUBLIC_SITE_URL is not set to the live https address.', 'Site URL set');

// --- Lead delivery ----------------------------------------------------------------
const email = has('RESEND_API_KEY') && has('LEAD_NOTIFY_FROM');
const webhook = has('LEAD_WEBHOOK_URL');
const formspree = has('FORMSPREE_FORM_ID') || /DEFAULT_FORMSPREE_FORM\s*=\s*'[^']+'/.test(read('src/lib/server/sinks.ts'));
const web3forms = has('WEB3FORMS_ACCESS_KEY');
check(email || webhook || formspree || web3forms, blockers, 'No lead delivery is configured. Create a Formspree form that emails sales@m7tax.com and set FORMSPREE_FORM_ID (or DEFAULT_FORMSPREE_FORM in src/lib/server/sinks.ts). Other routes: WEB3FORMS_ACCESS_KEY, RESEND_API_KEY + LEAD_NOTIFY_FROM, or LEAD_WEBHOOK_URL. Until then the form tells visitors to call instead.', `Lead delivery configured (${[email && 'email', webhook && 'webhook', formspree && 'Formspree', !formspree && web3forms && 'Web3Forms'].filter(Boolean).join(' + ')})`);
if (formspree && !email) passed.push('Inquiries go to the inbox set on the Formspree form');
else if (web3forms && !email) passed.push('Inquiries go to the inbox the Web3Forms access key was issued to');
if (has('RESEND_API_KEY') && !email) blockers.push('RESEND_API_KEY is set but LEAD_NOTIFY_FROM is missing, so no email will be sent.');
if (email) {
  const recipients = (settings.LEAD_NOTIFY_TO || '').split(',').map((v) => v.trim()).filter(Boolean);
  passed.push(recipients.length ? `Inquiries go to ${recipients.join(', ')} (LEAD_NOTIFY_TO)` : 'Inquiries go to sales@m7tax.com');
}
check(email || !webhook || has('LEAD_WEBHOOK_SECRET'), warnings, 'LEAD_WEBHOOK_SECRET is not set, so the receiving system cannot verify that a lead came from this site.');
if (has('LEAD_FILE_STORE') && !email && !webhook) blockers.push('LEAD_FILE_STORE is the only delivery channel. It does not persist on Vercel or Netlify.');

// --- Tracking ---------------------------------------------------------------------
check(has('PUBLIC_META_PIXEL_ID'), warnings, 'PUBLIC_META_PIXEL_ID is not set. No Meta Pixel events will be sent.', 'Meta Pixel ID set');
check(!has('PUBLIC_META_PIXEL_ID') || has('META_CAPI_TOKEN'), warnings, 'META_CAPI_TOKEN is not set. Lead events will be browser-only, with no Conversions API copy.', has('META_CAPI_TOKEN') && 'Conversions API token set');
check(!has('META_TEST_EVENT_CODE'), blockers, 'META_TEST_EVENT_CODE is still set. Server events are going to Test Events, not to the live dataset.');
check(has('PUBLIC_GTM_ID') || has('PUBLIC_GA4_ID'), warnings, 'Neither PUBLIC_GTM_ID nor PUBLIC_GA4_ID is set. No Google Analytics data will be collected.', 'Google tag set');
check(!(has('PUBLIC_GTM_ID') && has('PUBLIC_GA4_ID')), warnings, 'Both PUBLIC_GTM_ID and PUBLIC_GA4_ID are set. Only GTM is loaded; configure GA4 inside the container.');
check(has('PUBLIC_TURNSTILE_SITE_KEY') === has('TURNSTILE_SECRET_KEY'), blockers, 'Turnstile needs both PUBLIC_TURNSTILE_SITE_KEY and TURNSTILE_SECRET_KEY. Only one is set.');
check(has('TURNSTILE_SECRET_KEY'), warnings, 'Turnstile is not configured. The honeypot, timing check and rate limit still apply.', 'Turnstile configured');

// --- Sign-off that no script can verify -----------------------------------------------
confirm.push(
  'Phone number (905) 764-5664 is the right line for this campaign and is staffed during ad hours.',
  'Offer scope: what the free health check includes, who delivers it, and that "No cost. No obligation." is accurate.',
  'Supporting copy written for this build (benefit descriptions, closing paragraph, thank-you page steps) is approved by M7.',
  'Response time: the thank-you page promises contact but no timeframe. Add one only if M7 commits to it.',
  'Section 5 shows a drawn report (cover and summary page). M7 is happy for the health check to be pictured as ending with something written. If it does not, set benefits.sampleReport.status to \'off\'.',
  'Every client video and client review has the client\'s permission on file, and names and figures match what M7 publishes.',
  `${aiClips} client video(s) use an AI-generated model in place of the client. Each of those clients has agreed to their name and story being presented that way, and the script says nothing the client or M7 has not published.`,
  'The line "All videos are based on real case studies and presented by AI-generated models." is still on the page, in the small print at the bottom of the client section, and the disclosure also meets the ad platforms\' rules for AI-generated people.',
  'The one-line result under each client video is approved by M7 and that client.',
  'The captions on the four client videos were transcribed by machine. Someone has watched each video with captions on and corrected anything wrong (public/media/client-*.en.vtt).',
  'In two client videos the AI presenter says "I\'m" followed by the client\'s name, and the Etlas Freight logo appears in one. M7 and those clients are happy with that.',
  'The results note in that small print ("not from the free health check… not guaranteed") is worded the way M7 wants it.',
  `Consent mode is "${settings.PUBLIC_CONSENT_MODE === 'opt-out' ? 'opt-out' : 'opt-in'}". Confirm this is right for M7's privacy obligations.`,
  'Privacy policy at m7group.ca/privacy-policy/ covers this form, the Meta Pixel and analytics cookies.',
  'A real test lead has been submitted on the live URL and has arrived at sales@m7tax.com.',
  'If Formspree is the delivery route: the form emails sales@m7tax.com (confirmed in the Formspree dashboard, not only a personal inbox), CAPTCHA is off for the form, it is restricted to the live domain, its emails are not landing in spam, and the plan\'s monthly submission limit (50 on the free plan) is enough for the campaign.',
  'If Web3Forms is the delivery route instead: the access key was issued to sales@m7tax.com, its emails are not landing in spam, and 250 submissions a month is enough.',
  'A test Lead event has been seen in Meta Events Manager (browser and server, de-duplicated) and in GA4.',
);

// --- Report ---------------------------------------------------------------------------
const section = (title, items, mark) => {
  if (!items.length) return;
  console.log(`\n${title}`);
  items.forEach((item) => console.log(`  ${mark} ${item}`));
};
console.log('M7 year-end health check: pre-launch check');
section('Blockers', blockers, '✗');
section('Warnings', warnings, '!');
section('In place', passed, '✓');
section('Confirm by hand', confirm, '□');
console.log(`\n${blockers.length} blocker(s), ${warnings.length} warning(s).`);
process.exit(blockers.length ? 1 : 0);
