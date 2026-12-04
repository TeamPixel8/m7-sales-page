/**
 * CAMPAIGN CONTENT — the one file to edit for copy, contact details, media and
 * case studies. Nothing here needs a layout change; components read from it.
 *
 * `status` fields control what happens to unfinished content:
 *   'placeholder'  shown on staging with a visible "Placeholder" marker,
 *                  removed automatically from a production build
 *   'approved'     real, signed-off content; shown everywhere
 *   'off'          never shown
 *
 * Run `npm run check:launch` to list everything still marked as a placeholder.
 */
import type { ImageMetadata } from 'astro';

import vslPoster from '../assets/media/vsl-poster-placeholder.jpg';
import trucking from '../assets/industries/trucking.jpg';
import construction from '../assets/industries/construction.jpg';
import restaurant from '../assets/industries/restaurant.jpg';

export type ContentStatus = 'placeholder' | 'approved' | 'off';

export interface VideoSource {
  /** 'file' = self-hosted MP4, 'youtube' / 'vimeo' = video ID only (not the full URL) */
  provider: 'file' | 'youtube' | 'vimeo';
  src: string;
  /** WebVTT caption tracks. Used by provider 'file'; YouTube/Vimeo use their own captions. */
  captions?: { src: string; srclang: string; label: string }[];
}

export interface CaseStudyResult {
  /** The measured outcome, e.g. "$48,200" */
  figure: string;
  /** What the figure measures, e.g. "in tax savings identified" */
  label: string;
  /** Who it was for, as approved by the client, e.g. "12-truck fleet, Ontario" */
  context?: string;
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
  status: 'placeholder' as ContentStatus,
  id: 'vsl',
  title: 'What the M7 year-end financial health check covers',
  /** Shown beside the play button. Leave empty until the final cut is timed. */
  durationLabel: '',
  poster: vslPoster as ImageMetadata,
  posterAlt: 'M7 Group team member at the M7 office',
  captionsOnByDefault: true,
  video: {
    provider: 'file',
    src: '/media/placeholder-video.mp4',
    captions: [{ src: '/media/placeholder-captions.en.vtt', srclang: 'en', label: 'English' }],
  } as VideoSource,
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

export const industries = {
  heading: ['Real businesses.', 'Real results.'],
  /**
   * Used instead of `heading` in production when no case study has an approved
   * result, so the page never promises outcomes it does not show.
   */
  fallbackHeading: ['Built for the way', 'your industry runs.'],
  intro: 'M7 works with owner-operators and growing companies in the industries that keep Canada moving.',
  items: [
    {
      name: 'Trucking & Logistics',
      image: trucking as ImageMetadata,
      alt: 'A transport truck on the highway',
      focus: 'center',
      result: null as CaseStudyResult | null,
    },
    {
      name: 'Construction & Trades',
      image: construction as ImageMetadata,
      alt: 'A building under construction',
      focus: 'center',
      result: null as CaseStudyResult | null,
    },
    {
      name: 'Restaurants & Hospitality',
      image: restaurant as ImageMetadata,
      alt: 'A restaurant dining room set for service',
      focus: 'center',
      result: null as CaseStudyResult | null,
    },
  ],
  placeholderResult: {
    title: 'Verified result pending',
    body: 'Figure and client details to be supplied by M7.',
  },
};

export const testimonials = {
  heading: 'Hear it from M7 clients',
  items: [
    {
      status: 'placeholder' as ContentStatus,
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
      status: 'placeholder' as ContentStatus,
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
