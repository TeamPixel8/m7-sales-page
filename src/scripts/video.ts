/**
 * Video players. A poster and play button are all that load with the page; the
 * player itself is created on the first press of play.
 *
 * Supports a self-hosted file, YouTube and Vimeo, and reports the same
 * engagement events for each: video_start, video_progress (25/50/75) and
 * video_complete. `video_kind` tells the VSL apart from testimonials.
 */
import { track } from './tracking';

interface Reporter {
  start(): void;
  progress(current: number, duration: number): void;
  complete(): void;
}

const MILESTONES = [25, 50, 75];
const pausers = new Map<HTMLElement, () => void>();

function createReporter(root: HTMLElement): Reporter {
  const base = {
    video_id: root.dataset.video || 'video',
    video_kind: root.dataset.kind || 'vsl',
    video_title: root.dataset.title || '',
    video_provider: root.dataset.provider || 'file',
  };
  const sent = new Set<string>();
  const once = (key: string, fn: () => void) => {
    if (!sent.has(key)) {
      sent.add(key);
      fn();
    }
  };

  return {
    start: () => once('start', () => track('video_start', base)),
    progress(current, duration) {
      if (!duration || !isFinite(duration)) return;
      const percent = (current / duration) * 100;
      for (const mark of MILESTONES) {
        if (percent >= mark) once(`p${mark}`, () => track('video_progress', { ...base, video_percent: mark }));
      }
      if (percent >= 98) this.complete();
    },
    complete: () => once('complete', () => track('video_complete', { ...base, video_percent: 100 })),
  };
}

function loadScriptOnce(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${src}"]`);
    if (existing) {
      if (existing.dataset.ready) resolve();
      else existing.addEventListener('load', () => resolve());
      return;
    }
    const s = document.createElement('script');
    s.src = src;
    s.async = true;
    s.addEventListener('load', () => {
      s.dataset.ready = '1';
      resolve();
    });
    s.addEventListener('error', () => reject(new Error(`Could not load ${src}`)));
    document.head.appendChild(s);
  });
}

function pauseOthers(current: HTMLElement): void {
  pausers.forEach((pause, root) => {
    if (root !== current) pause();
  });
}

function mountFile(root: HTMLElement, stage: HTMLElement, report: Reporter): void {
  const video = document.createElement('video');
  video.controls = true;
  video.playsInline = true;
  video.preload = 'auto';
  video.setAttribute('aria-label', root.dataset.title || 'Video');

  const source = document.createElement('source');
  source.src = root.dataset.src || '';
  source.type = 'video/mp4';
  video.appendChild(source);

  const captionsOn = root.dataset.captionsDefault === 'on';
  const tracks: { src: string; srclang: string; label: string }[] = JSON.parse(root.dataset.captions || '[]');
  tracks.forEach((t, i) => {
    const el = document.createElement('track');
    el.kind = 'captions';
    el.src = t.src;
    el.srclang = t.srclang;
    el.label = t.label;
    if (i === 0 && captionsOn) el.default = true;
    video.appendChild(el);
  });

  video.addEventListener('playing', () => {
    report.start();
    pauseOthers(root);
  });
  video.addEventListener('timeupdate', () => report.progress(video.currentTime, video.duration));
  video.addEventListener('ended', () => report.complete());
  video.addEventListener('error', () => {
    root.dataset.state = 'error';
  });

  pausers.set(root, () => video.pause());
  stage.appendChild(video);
  // Started by the visitor's own click, so playing with sound is allowed.
  video.play().catch(() => {
    /* the native controls remain available */
  });
  video.focus({ preventScroll: true });
}

function embed(stage: HTMLElement, src: string, title: string): HTMLIFrameElement {
  const iframe = document.createElement('iframe');
  iframe.src = src;
  iframe.title = title;
  iframe.allow = 'autoplay; fullscreen; picture-in-picture; encrypted-media';
  iframe.allowFullscreen = true;
  iframe.referrerPolicy = 'strict-origin-when-cross-origin';
  stage.appendChild(iframe);
  return iframe;
}

async function mountYouTube(root: HTMLElement, stage: HTMLElement, report: Reporter): Promise<void> {
  const id = encodeURIComponent(root.dataset.src || '');
  const params = new URLSearchParams({
    autoplay: '1',
    playsinline: '1',
    rel: '0',
    enablejsapi: '1',
    origin: window.location.origin,
    cc_load_policy: root.dataset.captionsDefault === 'on' ? '1' : '0',
  });
  const iframe = embed(stage, `https://www.youtube-nocookie.com/embed/${id}?${params}`, root.dataset.title || 'Video');

  const apiReady = new Promise<void>((resolve) => {
    if (window.YT?.Player) return resolve();
    const previous = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      previous?.();
      resolve();
    };
  });
  await loadScriptOnce('https://www.youtube.com/iframe_api').catch(() => undefined);
  await apiReady;

  let timer = 0;
  const player = new window.YT.Player(iframe, {
    events: {
      onStateChange(e: { data: number }) {
        window.clearInterval(timer);
        if (e.data === window.YT.PlayerState.PLAYING) {
          report.start();
          pauseOthers(root);
          timer = window.setInterval(() => report.progress(player.getCurrentTime(), player.getDuration()), 500);
        } else if (e.data === window.YT.PlayerState.ENDED) {
          report.complete();
        }
      },
    },
  });
  pausers.set(root, () => player.pauseVideo?.());
}

async function mountVimeo(root: HTMLElement, stage: HTMLElement, report: Reporter): Promise<void> {
  const id = encodeURIComponent(root.dataset.src || '');
  const params = new URLSearchParams({ autoplay: '1', playsinline: '1', dnt: '1' });
  if (root.dataset.captionsDefault === 'on') params.set('texttrack', 'en');
  const iframe = embed(stage, `https://player.vimeo.com/video/${id}?${params}`, root.dataset.title || 'Video');

  await loadScriptOnce('https://player.vimeo.com/api/player.js').catch(() => undefined);
  if (!window.Vimeo?.Player) return;

  const player = new window.Vimeo.Player(iframe);
  player.on('play', () => {
    report.start();
    pauseOthers(root);
  });
  player.on('timeupdate', (data: { seconds: number; duration: number }) => report.progress(data.seconds, data.duration));
  player.on('ended', () => report.complete());
  pausers.set(root, () => player.pause().catch(() => undefined));
}

function mount(root: HTMLElement): void {
  const stage = root.querySelector<HTMLElement>('.video__stage');
  if (!stage || root.dataset.state) return;

  root.dataset.state = 'playing';
  stage.hidden = false;
  const report = createReporter(root);

  switch (root.dataset.provider) {
    case 'youtube':
      void mountYouTube(root, stage, report);
      break;
    case 'vimeo':
      void mountVimeo(root, stage, report);
      break;
    default:
      mountFile(root, stage, report);
  }
}

export function initVideos(): void {
  document.querySelectorAll<HTMLElement>('[data-video]').forEach((root) => {
    root.querySelector('.video__facade')?.addEventListener('click', () => mount(root));
  });
}
