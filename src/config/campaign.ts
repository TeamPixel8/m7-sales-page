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
import trucking from '../assets/industries/trucking.jpg';
import construction from '../assets/industries/construction.jpg';
import retail from '../assets/industries/retail.jpg';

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

export interface CaseStudy {
  status: ContentStatus;
  /** Client name, as M7 publishes it. */
  client: string;
  /** A figure M7 has published, e.g. "$697,569". Leave out when there is none: never estimate one. */
  figure?: string;
  /** With a figure: what it measures. Without one: the outcome in a few words. */
  outcome: string;
  /** One or two sentences on what M7 did. */
  body: string;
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
      body: 'We look at your year so far for deductions, credits and timing moves you can still make before December 31.',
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
   * The sample report visual. Only switch to 'approved' once M7 confirms a
   * written report is part of the offer. 'off' removes it; the layout closes up.
   */
  sampleReport: {
    status: 'placeholder' as ContentStatus,
    title: 'Year-End Financial Health Check',
    kicker: 'Sample report',
    contents: ['Tax position', 'Bookkeeping review', 'Action plan'],
    placeholderNote: 'Sample report shown pending M7 confirmation that a report is part of the offer.',
  },
};

/**
 * Case studies and client reviews come from M7's published case studies page,
 * https://m7group.ca/odoo-accounting-case-studies/ (checked 2026-12-07), using
 * the wording in Pixel8's content handoff. Each one stays 'unconfirmed' until M7
 * has confirmed the client name, the result and permission to feature the client
 * on this page. Then switch it to 'approved'.
 */
export const industries = {
  heading: ['Real businesses.', 'Real results.'],
  intro: 'See how M7 helps businesses uncover financial opportunities, improve their books and take control of their operations.',
  /**
   * Used instead of `heading` and `intro` in production when no case study is
   * approved, so the page never promises outcomes it does not show.
   */
  fallbackHeading: ['Built for the way', 'your industry runs.'],
  fallbackIntro: 'M7 works with owner-operators and growing companies in the industries that keep Canada moving.',
  /** Shown under the case studies. Keeps the results from reading as typical, guaranteed or part of the free offer. */
  note: 'These results come from full M7 engagements, not from the free health check. Every business is different, and results are not guaranteed.',
  items: [
    {
      name: 'Trucking & Logistics',
      image: trucking as ImageMetadata,
      alt: 'A transport truck on the highway',
      focus: 'center',
      caseStudy: {
        status: 'unconfirmed',
        client: 'Etlas Freight',
        figure: '$697,569',
        outcome: 'recovered in sales tax',
        body: 'M7 identified overlooked tax credits, helped recover the funds through CRA audit assistance and migrated the cross-border freight business from Sage 50 to Odoo.',
      } as CaseStudy | null,
    },
    {
      name: 'Construction & Trades',
      image: construction as ImageMetadata,
      alt: 'A building under construction',
      focus: 'center',
      caseStudy: {
        status: 'unconfirmed',
        client: 'TerraVax',
        outcome: 'Field operations and accounting connected',
        body: 'M7 helped integrate truck operations, staff timekeeping and financial processes, giving management better oversight.',
      } as CaseStudy | null,
    },
    {
      name: 'Retail & E-commerce',
      image: retail as ImageMetadata,
      alt: 'A shopping street at dusk with lit shop windows',
      focus: 'center',
      caseStudy: {
        status: 'unconfirmed',
        client: 'GoodMinds and associated businesses',
        outcome: 'Reliable reporting across multiple companies',
        body: 'M7 resolved inventory and reconciliation problems and aligned online and in-store sales with accounting.',
      } as CaseStudy | null,
    },
    /*
     * Also supplied, ready to swap in or add as a fourth card (needs a manufacturing photo):
     *   name: 'Manufacturing', client: 'Michigan cabinetry company',
     *   outcome: 'Financial records restored',
     *   body: 'M7 corrected outstanding receivables and payables, reconciled bank accounts and addressed stock valuation errors.'
     */
  ],
  /** Shown on staging only, for an industry whose case study is still missing. */
  placeholderResult: {
    title: 'Verified result pending',
    body: 'Figure and client details to be supplied by M7.',
  },
};

export const testimonials = {
  heading: 'Hear it from M7 clients',
  /**
   * Written reviews. Each `summary` is a summary of what the client said, not
   * their exact words, so the page sets it without quotation marks. Use an exact
   * excerpt only once M7 has confirmed it with the client.
   */
  reviews: [
    {
      status: 'unconfirmed' as ContentStatus,
      name: 'Buerhan Maierdan',
      detail: 'Etlas Freight',
      summary: 'Praised M7’s cross-border accounting expertise, Odoo migration and assistance recovering nearly $700,000.',
    },
    {
      status: 'unconfirmed' as ContentStatus,
      name: 'David Vargas',
      detail: 'TerraVax',
      summary: 'Highlighted the team’s ability to unify scheduling, employee tracking and accounting.',
    },
    {
      status: 'unconfirmed' as ContentStatus,
      name: 'Ivan Monrreal',
      detail: 'Restaurant operations',
      summary: 'Reported better financial organization and visibility after transitioning to Odoo.',
    },
    {
      status: 'unconfirmed' as ContentStatus,
      name: 'Achilles',
      detail: 'Retail / multi-entity operations',
      summary: 'Praised M7’s bookkeeping cleanup, inventory improvements and combined ERP and accounting expertise.',
    },
  ],
  /** Tells readers the reviews are summaries and where the originals are. */
  reviewsSource: {
    text: 'Summarised from client reviews published on',
    label: 'm7group.ca',
    href: 'https://m7group.ca/odoo-accounting-case-studies/',
  },
  /**
   * Client videos. Off until M7 supplies real ones: add the video, a poster,
   * the client's name and business, then set the status to 'approved'.
   * They appear above the written reviews.
   */
  videos: [
    {
      status: 'off' as ContentStatus,
      id: 'testimonial-1',
      title: 'Client video 1',
      name: 'Client name',
      detail: 'Business name, industry',
      poster: null as ImageMetadata | null,
      video: {
        provider: 'file',
        src: '/media/placeholder-video.mp4',
        captions: [{ src: '/media/placeholder-captions.en.vtt', srclang: 'en', label: 'English' }],
      } as VideoSource,
    },
    {
      status: 'off' as ContentStatus,
      id: 'testimonial-2',
      title: 'Client video 2',
      name: 'Client name',
      detail: 'Business name, industry',
      poster: null as ImageMetadata | null,
      video: {
        provider: 'file',
        src: '/media/placeholder-video.mp4',
        captions: [{ src: '/media/placeholder-captions.en.vtt', srclang: 'en', label: 'English' }],
      } as VideoSource,
    },
  ],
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
