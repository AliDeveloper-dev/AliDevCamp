/* =============================================
   ALIDEVCAMP — DEMOS.JS
   Demo Systems section: cards, category filters
   and video player. Content lives in data/demos.js.
============================================= */

import { demos } from '../data/demos.js';

const WHATSAPP = 'https://wa.me/923014774748?text=';
const ICONS = {
  play: '<path d="M7 4.5v15l12-7.5z" fill="currentColor"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  close: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
};

const grid = document.getElementById('demosGrid');
const filterBar = document.getElementById('demoFilters');
const status = document.getElementById('demoStatus');
const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

const icon = (name, size) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name]}</svg>`;

const esc = (value) =>
  String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

/** Works out whether a videoUrl is a YouTube link, a Vimeo link or a video file. */
function parseVideo(url) {
  const value = (url || '').trim();
  const youtube = value.match(/(?:youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{11})/);
  if (youtube) {
    return {
      type: 'embed',
      src: `https://www.youtube-nocookie.com/embed/${youtube[1]}?autoplay=1&rel=0`,
      poster: `https://i.ytimg.com/vi/${youtube[1]}/hqdefault.jpg`,
    };
  }
  const vimeo = value.match(/vimeo\.com\/(?:video\/)?(\d+)(?:\/(\w+))?/);
  if (vimeo) {
    const hash = vimeo[2] ? `&h=${vimeo[2]}` : '';
    return { type: 'embed', src: `https://player.vimeo.com/video/${vimeo[1]}?autoplay=1${hash}`, poster: '' };
  }
  return value ? { type: 'file', src: value, poster: '' } : { type: 'none', src: '', poster: '' };
}

/* ---- Cards ---- */

// Featured demos first; otherwise the order of the config file.
const items = [...demos]
  .sort((a, b) => Number(!!b.featured) - Number(!!a.featured))
  .map((demo) => {
    const video = parseVideo(demo.videoUrl);
    // A file only counts as available once checkFile() has found it.
    return { demo, video, available: video.type === 'embed', card: null };
  });

function buildCard(item) {
  const { demo } = item;
  const card = document.createElement('article');
  card.className = 'demo-card animate-slide-up';
  card.innerHTML = `
    <button type="button" class="demo-media" data-watch aria-label="Watch demo: ${esc(demo.title)}">
      <span class="demo-play">${icon('play', 26)}</span>
      <span class="demo-soon" hidden>Demo video coming soon</span>
      ${demo.featured ? '<span class="demo-featured">Featured</span>' : ''}
    </button>
    <div class="demo-body">
      <span class="demo-category">${esc(demo.category)}</span>
      <h3 class="demo-title">${esc(demo.title)}</h3>
      <p class="demo-desc">${esc(demo.description)}</p>
      <ul class="demo-features">${(demo.features || []).map((f) => `<li>${icon('check', 14)}${esc(f)}</li>`).join('')}</ul>
      <ul class="demo-tags" aria-label="Tags">${(demo.tags || []).map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
      <div class="demo-actions">
        <button type="button" class="btn btn-primary" data-watch aria-label="Watch demo: ${esc(demo.title)}">Watch Demo</button>
        <a href="#contact" class="btn btn-outline" data-get>Get This System</a>
      </div>
      ${demo.liveUrl ? `<a class="demo-live" href="${esc(demo.liveUrl)}" target="_blank" rel="noopener noreferrer">Open live version</a>` : ''}
    </div>`;

  card.querySelectorAll('[data-watch]').forEach((button) => button.addEventListener('click', () => openPlayer(item)));
  card.querySelector('[data-get]').addEventListener('click', () => prefillContact(demo));
  if (canHover) {
    const media = card.querySelector('.demo-media');
    card.addEventListener('mouseenter', () => startPreview(item, media));
    card.addEventListener('mouseleave', () => stopPreview(media));
  }
  item.card = card;
  return card;
}

function prefillContact(demo) {
  const description = document.getElementById('description');
  if (description && !description.value.trim()) {
    description.value = `I'm interested in the ${demo.title} for my business.`;
  }
}

/* ---- Media: posters and file availability ---- */

function showPoster(item) {
  const src = item.demo.posterUrl || item.video.poster;
  if (!src) return;
  const img = document.createElement('img');
  img.className = 'demo-poster';
  img.alt = '';
  img.loading = 'lazy';
  img.decoding = 'async';
  img.addEventListener('error', () => img.remove());
  img.src = src;
  item.card.querySelector('.demo-media').prepend(img);
}

async function checkFile(item) {
  try {
    const response = await fetch(item.video.src, { method: 'HEAD' });
    item.available = response.ok && (response.headers.get('content-type') || '').startsWith('video/');
  } catch {
    // A file on another domain may refuse the check, so let the player try it.
    item.available = new URL(item.video.src, location.href).origin !== location.origin;
  }
}

async function loadMedia(item) {
  if (item.video.type === 'file') await checkFile(item);
  item.card.querySelector('.demo-soon').hidden = item.available;
  showPoster(item);
}

/* ---- Muted preview on hover (video files only) ---- */

function startPreview(item, media) {
  if (!item.available || item.video.type !== 'file' || motionQuery.matches) return;
  const video = document.createElement('video');
  video.className = 'demo-preview';
  video.muted = true;
  video.loop = true;
  video.playsInline = true;
  video.preload = 'none';
  video.src = item.video.src;
  video.addEventListener('playing', () => video.classList.add('is-playing'));
  media.append(video);
  video.play().catch(() => video.remove());
}

function stopPreview(media) {
  media.querySelectorAll('.demo-preview').forEach((video) => {
    video.pause();
    video.removeAttribute('src');
    video.load();
    video.remove();
  });
}

/* ---- Player ----
   A native <dialog> keeps focus inside, closes on Escape and returns
   focus to the button that opened it. */

const player = document.createElement('dialog');
player.className = 'demo-player';
player.setAttribute('aria-labelledby', 'demoPlayerTitle');
player.innerHTML = `
  <div class="demo-player-inner">
    <div class="demo-player-head">
      <h2 id="demoPlayerTitle"></h2>
      <button type="button" class="demo-player-close" aria-label="Close video">${icon('close', 20)}</button>
    </div>
    <div class="demo-player-stage"></div>
  </div>`;
document.body.append(player);

const stage = player.querySelector('.demo-player-stage');
const closeButton = player.querySelector('.demo-player-close');

closeButton.addEventListener('click', () => player.close());
player.addEventListener('click', (event) => {
  if (event.target === player) player.close();
});
// Keep Tab moving between the close button and the video or link.
player.addEventListener('keydown', (event) => {
  if (event.key !== 'Tab') return;
  const focusable = [...player.querySelectorAll('button, a[href], video, iframe')];
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last && last.tagName !== 'VIDEO') {
    event.preventDefault();
    first.focus();
  }
});
player.addEventListener('close', () => {
  stage.querySelector('video')?.pause();
  stage.replaceChildren();
  document.documentElement.classList.remove('demo-player-open');
});

function showComingSoon(demo) {
  const text = encodeURIComponent(`Hello AliDevCamp, I would like to see a demo of the ${demo.title}.`);
  stage.innerHTML = `
    <div class="demo-player-soon">
      <span class="demo-play" aria-hidden="true">${icon('play', 26)}</span>
      <p><strong>Demo video coming soon</strong></p>
      <p>Want to see it now? Ask us for a walkthrough on WhatsApp.</p>
      <a class="btn btn-primary" href="${WHATSAPP}${text}" target="_blank" rel="noopener noreferrer">Ask on WhatsApp</a>
    </div>`;
}

function openPlayer(item) {
  const { demo, video, card } = item;
  stopPreview(card.querySelector('.demo-media'));
  player.querySelector('#demoPlayerTitle').textContent = demo.title;

  if (!item.available) {
    showComingSoon(demo);
  } else if (video.type === 'embed') {
    const frame = document.createElement('iframe');
    frame.title = `${demo.title} demo video`;
    frame.allow = 'autoplay; fullscreen; picture-in-picture; encrypted-media';
    frame.allowFullscreen = true;
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    frame.src = video.src;
    stage.replaceChildren(frame);
  } else {
    const element = document.createElement('video');
    element.controls = true;
    element.autoplay = true;
    element.playsInline = true;
    if (demo.posterUrl) element.poster = demo.posterUrl;
    element.setAttribute('aria-label', `${demo.title} demo video`);
    element.addEventListener('error', () => {
      if (element.isConnected) showComingSoon(demo);
    });
    element.src = video.src;
    stage.replaceChildren(element);
  }

  document.documentElement.classList.add('demo-player-open');
  player.showModal();
  closeButton.focus();
}

/* ---- Category filters ---- */

function applyFilter(category) {
  filterBar.querySelectorAll('button').forEach((button) => {
    button.setAttribute('aria-pressed', String(button.dataset.category === category));
  });

  const before = new Map(items.filter((i) => !i.card.hidden).map((i) => [i.card, i.card.getBoundingClientRect()]));
  let shown = 0;
  items.forEach(({ demo, card }) => {
    card.hidden = category !== '' && demo.category !== category;
    if (!card.hidden) shown += 1;
  });
  status.textContent = `${shown} ${shown === 1 ? 'demo' : 'demos'} shown`;
  if (motionQuery.matches) return;

  const timing = { duration: 420, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' };
  items.filter((i) => !i.card.hidden).forEach(({ card }) => {
    const old = before.get(card);
    if (!old) {
      card.animate([{ opacity: 0, transform: 'scale(0.94)' }, { opacity: 1, transform: 'none' }], timing);
      return;
    }
    const now = card.getBoundingClientRect();
    const dx = old.left - now.left;
    const dy = old.top - now.top;
    if (dx || dy) card.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], timing);
  });
}

function buildFilters() {
  const categories = [...new Set(items.map((i) => i.demo.category))];
  [['', 'All'], ...categories.map((c) => [c, c])].forEach(([value, label]) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'demo-filter';
    button.dataset.category = value;
    button.textContent = label;
    button.setAttribute('aria-pressed', String(value === ''));
    button.addEventListener('click', () => applyFilter(value));
    filterBar.append(button);
  });
}

/* ---- Start ---- */

function onceVisible(element, options, callback) {
  if (!('IntersectionObserver' in window)) {
    callback();
    return;
  }
  const observer = new IntersectionObserver((entries) => {
    if (!entries.some((entry) => entry.isIntersecting)) return;
    observer.disconnect();
    callback();
  }, options);
  observer.observe(element);
}

if (grid && filterBar) {
  buildFilters();
  grid.append(...items.map(buildCard));

  // Nothing is requested for the videos until the section is close.
  onceVisible(grid, { rootMargin: '600px 0px' }, () => items.forEach(loadMedia));

  items.forEach(({ card }) => {
    onceVisible(card, { threshold: 0.12 }, () => {
      card.classList.add('in-view');
      setTimeout(() => card.classList.remove('animate-slide-up'), 1400);
    });
  });
}
