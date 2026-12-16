/* Gallery page: scale the live previews to their thumbnails and switch light/dark. */
(function () {
  'use strict';

  const RENDER_WIDTH = 1280;
  const thumbs = document.querySelectorAll('[data-thumb]');
  const fit = (thumb) => thumb.style.setProperty('--scale', String(thumb.clientWidth / RENDER_WIDTH));

  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver((entries) => entries.forEach((entry) => fit(entry.target)));
    thumbs.forEach((thumb) => observer.observe(thumb));
  } else {
    thumbs.forEach(fit);
    window.addEventListener('resize', () => thumbs.forEach(fit));
  }

  const button = document.querySelector('[data-theme-toggle]');
  if (!button) return;
  const html = document.documentElement;
  const media = window.matchMedia('(prefers-color-scheme: dark)');
  const current = () => html.getAttribute('data-theme') || (media.matches ? 'dark' : 'light');
  const sync = () => button.setAttribute('aria-pressed', String(current() === 'dark'));
  button.addEventListener('click', () => {
    const next = current() === 'dark' ? 'light' : 'dark';
    html.setAttribute('data-theme', next);
    try { localStorage.setItem('ptp-theme-gallery', next); } catch (e) { /* ignore */ }
    sync();
  });
  media.addEventListener('change', sync);
  sync();
})();
