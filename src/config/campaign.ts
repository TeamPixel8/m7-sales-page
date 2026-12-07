/**
 * CAMPAIGN CONTENT — the one file to edit for copy, contact details, media and
 * case studies. Nothing here needs a layout change; components read from it.
 *
 * `status` fields control what happens to unfinished content:
 *   'placeholder'  shown on staging with a visible "Placeholder" marker,
 *                  removed automatically from a production build
 *   'unconfirmed'  real content that M7 has not yet signed off for this page;
 *                  shown on staging exactly as it would appear live, removed
 *                  from a production build until switched to 'approved'
 *   'approved'     real, signed-off content; shown everywhere
 *   'off'          never shown
 *
 * Run `npm run check:launch` to list everything not yet approved.
 */
import type { ImageMetadata } from 'astro';

import vslPoster from '../assets/media/vsl-poster.jpg';
import etlasPoster from '../assets/media/client-etlas-freight.jpg';
import gotechPoster from '../assets/media/client-gotech.jpg';
import lotusPoster from '../assets/media/client-lotus-logistics.jpg';
import monrrealPoster from '../assets/media/client-ivan-monrreal.jpg';

export type ContentStatus = 'placeholder' | 'unconfirmed' | 'approved' | 'off';

export interface VideoSource {
  /** 'file' = self-hosted MP4, 'youtube' / 'vimeo' = video ID only (not the full URL) */
  provider: 'file' | 'youtube' | 'vimeo';
  src: string;
  /** WebVTT caption tracks. Used by provider 'file'; YouTube/Vimeo use their own captions. */
  captions?: { src: string; srclang: string; label: string }[];
  /** True when captions are burned into the picture. No track is loaded; the play button still says captions are there. */
  openCaptions?: boolean;
}

export interface ClientVideo {
  status: ContentStatus;
  id: string;
  /** The real client the video is based on, as M7 publishes the name. */
  name: string;
  /** Their business, or the kind of business where M7 does not name it. */
  detail: string;
  /** The result in a few words, taken from what M7 or the client has published. Never estimate one. */
  result: string;
  /**
   * True when the person on screen is an AI-generated model and not the client.
   * The page then says so in the small print at the bottom of the section.
   */
  aiModel: boolean;
  /** Running time shown beside the play button, e.g. '0:48'. */
  durationLabel?: string;
  /** Thumbnail. Leave null for the plain navy slate. */
  poster: ImageMetadata | null;
  video: VideoSource;
}

export const brand = {
  name: 'M7 Group',
  // Verified against the m7group.ca header and footer on 2026-12-04.
  phoneDisplay: '(905) 764-5664',
  phoneHref: 'tel:+19057645664',
  privacyUrl: 'https://m7group.ca/privacy-policy/',
  termsUrl: 'https://m7group.ca/terms-and-conditions-m7-group/',
  copyright: 'M7 Group™. All rights reserved.',
};

export const seo = {
  title: 'Free Year-End Financial Health Check | M7 Group',
  description:
    'Find out what your business could be saving before 2027. Claim a free year-end financial health check from M7 Group.',
};

export const cta = {
  label: 'Claim My Free Health Check',
  // Confirm against the offer terms before launch.
  reassurance: 'No cost. No obligation.',
  callLabel: 'Call Us',
  formId: 'claim',
};

export const hero = {
  label: 'December 2026 offer',
  /** One entry per line, at every screen size. `emphasis` sets the line in M7 orange.
   *  Keep each line to about 19 characters: the type is sized to fit the longest one. */
  headline: [
    { text: 'Find Out What Your' },
    { text: 'Business Could Be' },
    { text: 'Saving Before 2027.', emphasis: true },
  ],
  /** Wrap a word in *asterisks* to set it in bold. */
  sub: 'Get your *FREE* year‑end financial health check.',
};

export const vsl = {
  status: 'approved' as ContentStatus,
  id: 'vsl',
  title: 'What the M7 year-end financial health check covers',
  /** Shown beside the play button. */
  durationLabel: '0:59',
  // A frame from the video itself, so the picture does not jump when it starts.
  poster: vslPoster as ImageMetadata,
  posterAlt: 'An M7 Group presenter speaking to camera',
  captionsOnByDefault: true,
  video: {
    provider: 'file',
    // 1080p web encode of the supplied 4K master (M7_Health_Check_16x9_4K.mp4).
    src: '/media/m7-health-check-1080p.mp4',
    // The captions are part of the picture, so there is no separate track to load.
    openCaptions: true,
  } as VideoSource,
  /** Only used while `status` is 'placeholder'. */
  placeholderNote: 'Placeholder video and thumbnail. Official M7 VSL pending.',
  placeholderNoteShort: 'Placeholder video',
};

export const benefits = {
  heading: 'What you’ll walk away with',
  // Supporting lines are draft copy. Confirm against the offer scope before launch.
  items: [
    {
      icon: 'savings',
      title: 'Find potential tax savings',
      body: 'We look at your year so far for deductions, credits and timing moves you can still make before December\u00a031.',
    },
    {
      icon: 'gaps',
      title: 'Identify bookkeeping gaps',
      body: 'Missing entries, miscategorised expenses, unreconciled accounts. We flag what could cost you at filing time.',
    },
    {
      icon: 'plan',
      title: 'Get a clear action plan',
      body: 'You leave with a short, prioritised list of what to do next.',
    },
  ],
  /**
   * The report illustration beside the benefits: a cover and a summary page.
   * It is a drawing, not a real client's report. No real sample will be
   * supplied (Pixel8, 7 December 2026), so this is the finished visual.
   * The body text is drawn as plain lines and it shows no figures; keep it
   * that way. 'off' removes it and the layout closes up.
   */
  sampleReport: {
    status: 'approved' as ContentStatus,
    title: 'Year-End Financial Health Check',
    /** The title as it breaks on the cover. */
    titleLines: ['Year-End', 'Financial', 'Health Check'],
    date: 'December 2026',
    preparedFor: 'Your business',
    /** Headings on the summary page. They mirror the three benefits. */
    sections: ['Tax position', 'Bookkeeping review', 'Action plan'],
  },
};

/**
 * CLIENT VIDEOS: the carousel under "Real businesses. Real results."
 *
 * Four horizontal (16:9) videos, each based on a real client review or case
 * study that M7 publishes on m7group.ca. The person on screen is an
 * AI-generated model, not the client, so every one carries `aiModel: true`
 * and the page prints `aiNote`, which covers all of them, in the small print
 * at the bottom of the section.
 *
 * The videos were supplied by Pixel8 on 7 December 2026 and re-encoded for the
 * web (1080p). Each thumbnail is a frame from the first half-second of its
 * video. The caption files were transcribed by machine with the names
 * corrected by hand: have someone watch each video with captions on before
 * launch.
 *
 * To replace one: put the MP4 in public/media/ and a 16:9 thumbnail in
 * src/assets/media/, import the thumbnail at the top of this file, then set
 * `video.src`, `video.captions`, `poster` and `durationLabel`.
 *
 * All four are 'approved': Pixel8 confirmed on 7 December 2026 that M7 and each
 * client have signed off the name, business, result and being featured this way.
 * Add a new one as 'unconfirmed' (shown on staging, left out of a production
 * build) and switch it to 'approved' once the same has been confirmed for it.
 */
const clip = (file: string): VideoSource => ({
  provider: 'file',
  src: `/media/${file}.mp4`,
  captions: [{ src: `/media/${file}.en.vtt`, srclang: 'en', label: 'English' }],
});

export const clientVideos = {
  heading: ['Real businesses.', 'Real results.'],
  intro: 'See how M7 helps businesses uncover financial opportunities, improve their books and take control of their operations.',
  /** Small print at the bottom of the section. Keeps the results from reading as typical, guaranteed or part of the free offer. */
  note: 'These results come from full M7 engagements, not from the free health check. Every business is different, and results are not guaranteed.',
  /** Small print at the bottom of the section, shown while every video uses an AI-generated model. */
  aiNote: 'All videos are based on real case studies and presented by AI-generated models.',
  /**
   * Not shown today. If a video with the client in person is ever added
   * (`aiModel: false`), "All videos" stops being true, so the page drops
   * `aiNote` and puts this under each video that still uses a model.
   */
  aiLabel: 'Presented by an AI-generated model',
  /** Shown on staging only, over a slot marked 'placeholder' (a video not yet supplied). */
  placeholderNote: 'Placeholder. AI video pending.',
  items: [
    {
      status: 'approved',
      id: 'client-video-etlas',
      name: 'Buerhan Maierdan',
      detail: 'Etlas Freight',
      // The one figure M7 publishes: m7group.ca/odoo-accounting-case-studies/ (the video says "almost $700,000").
      result: '$697,569 recovered in sales tax',
      aiModel: true,
      durationLabel: '0:30',
      poster: etlasPoster,
      video: clip('client-etlas-freight'),
    },
    {
      status: 'approved',
      id: 'client-video-gotech',
      name: 'Bruno da Silva',
      // M7's site sets this in capitals ("GOTECH"). Confirm how the business writes its name.
      detail: 'GoTech',
      // From his published review, and said in the video: set up correctly from the start; the company has reached seven figures.
      result: 'Set up right from the start, now a seven-figure company',
      aiModel: true,
      durationLabel: '0:30',
      poster: gotechPoster,
      video: clip('client-gotech'),
    },
    {
      status: 'approved',
      id: 'client-video-lotus',
      name: 'Anastasiia Karasevych',
      detail: 'Lotus Logistics Inc.',
      // From the published review, and said in the video: guided through several audits; tax rebates maximized.
      result: 'Through several audits, with tax rebates maximized',
      aiModel: true,
      durationLabel: '0:30',
      poster: lotusPoster,
      video: clip('client-lotus-logistics'),
    },
    {
      status: 'approved',
      id: 'client-video-monrreal',
      name: 'Ivan Monrreal',
      detail: 'Restaurant operations',
      // From his published review, and said in the video: moved to Odoo; "much better visibility into the numbers".
      result: 'Clearer numbers after moving to Odoo',
      aiModel: true,
      durationLabel: '0:30',
      poster: monrrealPoster,
      video: clip('client-ivan-monrreal'),
    },
  ] as ClientVideo[],
};

/**
 * WRITTEN REVIEWS: the list under "Hear it from M7 clients". These are the
 * clients on M7's case studies page who do not have a video above.
 *
 * Each `summary` is a summary of what the client said, not their exact words,
 * so the page sets it without quotation marks. Use an exact excerpt only once
 * M7 has confirmed it with the client. `rating` is the number of stars; M7's
 * own site shows its client reviews with five.
 *
 * Case study wording for these clients, from Pixel8's content handoff, kept
 * here in case it is wanted again:
 *   TerraVax (Construction & Trades): Field operations and accounting connected.
 *     M7 helped integrate truck operations, staff timekeeping and financial
 *     processes, giving management better oversight.
 *   GoodMinds and associated businesses (Retail & E-commerce): Reliable reporting
 *     across multiple companies. M7 resolved inventory and reconciliation problems
 *     and aligned online and in-store sales with accounting.
 *   Michigan cabinetry company (Manufacturing): Financial records restored. M7
 *     corrected outstanding receivables and payables, reconciled bank accounts
 *     and addressed stock valuation errors. (No published review, so not listed.)
 */
export const testimonials = {
  heading: 'Hear it from M7 clients',
  reviews: [
    {
      status: 'approved' as ContentStatus,
      name: 'David Vargas',
      detail: 'TerraVax',
      rating: 5,
      summary: 'Highlighted the team’s ability to unify scheduling, employee tracking and accounting.',
    },
    {
      status: 'approved' as ContentStatus,
      name: 'Achilles',
      detail: 'Retail / multi-entity operations',
      rating: 5,
      summary: 'Praised M7’s bookkeeping cleanup, inventory improvements and combined ERP and accounting expertise.',
    },
  ],
  /** Tells readers the reviews are summaries and where the originals are. */
  reviewsSource: {
    text: 'Summarized from client reviews published on',
    label: 'm7group.ca',
    href: 'https://m7group.ca/odoo-accounting-case-studies/',
  },
};

export const closing = {
  headline: [{ text: 'Start 2027 with' }, { text: 'financial clarity.', emphasis: true }],
  // Draft supporting copy. Confirm who makes the call and how soon before launch.
  body: 'Tell us where to reach you and a member of the M7 team will be in touch to book your free year‑end health check.',
  form: {
    fields: {
      fullName: { label: 'Full name', autocomplete: 'name' },
      businessName: { label: 'Business name', autocomplete: 'organization' },
      email: { label: 'Email address', autocomplete: 'email' },
      phone: { label: 'Phone number', autocomplete: 'tel' },
    },
    submitting: 'Sending your request…',
    callPrefix: 'Or call us',
    consentNote:
      'By sending this form you agree that M7 Group may contact you about your health check. We handle your details as set out in our',
    errorGeneric: 'Your request was not sent. Check your connection and try again, or call us at',
    errorNotConfigured:
      'This form is not accepting requests yet. Call us and we will book your health check by phone:',
  },
};

export const thankYou = {
  title: 'Request received | M7 Group',
  headline: [{ text: 'Your request is in.' }, { text: 'We’ll be in touch.', emphasis: true }],
  // Draft copy. Confirm the response time M7 can commit to before launch.
  body: 'Thanks for asking for a year‑end financial health check. A member of the M7 team will contact you to book a time.',
  steps: [
    { title: 'We review your request', body: 'Your details go straight to the M7 team.' },
    { title: 'We call to book a time', body: 'Have your latest bookkeeping or year-to-date figures close by if you can.' },
    { title: 'Your health check', body: 'We walk through what we find and what to do before year-end.' },
  ],
  callPrompt: 'Prefer not to wait?',
};
