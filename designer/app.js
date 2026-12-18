/*
 * Designer portfolio renderer.
 * Reads window.PORTFOLIO_CONTENT (content.js) and fills every [data-slot] element.
 * The render functions are pure (content in, HTML string out), so they can be
 * tested in Node and used to export a static copy of the page.
 */
(function (root) {
  'use strict';

  /* ---------- helpers ---------- */

  const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, (c) => ESCAPES[c]);
  }

  /** Allow http(s), mailto, tel, #anchors and relative paths. Anything else (javascript:, data:) becomes "#". */
  function safeUrl(url) {
    // Browsers drop tabs and line breaks inside a URL and control characters
    // around it, so "java\tscript:" must be caught as "javascript:".
    const value = String(url == null ? '' : url).replace(/[\t\n\r]/g, '').replace(/^[\x00-\x20]+|[\x00-\x20]+$/g, '');
    if (/^(https?:|mailto:|tel:)/i.test(value)) return value;
    if (/^[a-z][a-z\d+.-]*:/i.test(value)) return '#';
    return value || '#';
  }

  function each(items, render) {
    return (items || []).map(render).join('');
  }

  function link(item, className) {
    const url = safeUrl(item.url || item.href);
    const cls = className ? ` class="${className}"` : '';
    const rel = /^https?:/i.test(url) ? ' rel="noopener"' : '';
    return `<a${cls} href="${esc(url)}"${rel}>${esc(item.label)}</a>`;
  }

  /**
   * mailto: link with the visitor's message prefilled, so the form works on any static host.
   * Fields other than name, email, message and subject are listed above the message.
   */
  function mailtoHref(to, fields) {
    const f = fields || {};
    const known = ['name', 'email', 'message', 'subject'];
    const details = Object.keys(f)
      .filter((key) => !known.includes(key) && String(f[key]).trim())
      .map((key) => `${key.charAt(0).toUpperCase()}${key.slice(1).replace(/[-_]/g, ' ')}: ${String(f[key]).trim()}`);
    const subject = f.subject || `Project enquiry from ${f.name || 'your website'}`;
    const signature = [f.name, f.email ? `<${f.email}>` : ''].filter(Boolean).join(' ');
    const body = [details.join('\n'), String(f.message || '').trim(), signature].filter(Boolean).join('\n\n');
    return `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }

  /* ---------- render ---------- */

  const HEX = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;

  /** Colours go into SVG attributes, so only plain hex values are accepted. */
  function safeColor(value, fallback) {
    const v = String(value == null ? '' : value).trim();
    return HEX.test(v) ? v : fallback;
  }

  /** Abstract cover art for a project, drawn from three colours. Decorative only. */
  function renderCover(cover) {
    const c = (cover && cover.colors) || [];
    const a = safeColor(c[0], '#ffd166');
    const b = safeColor(c[1], '#ef476f');
    const k = safeColor(c[2], '#2b2d42');
    const shapes = {
      circles: `<circle cx="130" cy="160" r="92" fill="${b}"/><circle cx="280" cy="105" r="58" fill="${k}"/><circle cx="305" cy="225" r="34" fill="${b}" opacity="0.75"/>`,
      arch: `<path d="M95 300V175a105 105 0 0 1 210 0v125z" fill="${b}"/><path d="M150 300V190a50 50 0 0 1 100 0v110z" fill="${k}"/><circle cx="330" cy="70" r="26" fill="${b}"/>`,
      stripes: `<g transform="rotate(-20 200 150)">${[0, 1, 2, 3, 4].map((i) => `<rect x="-60" y="${20 + i * 62}" width="520" height="30" rx="15" fill="${i % 2 ? k : b}"/>`).join('')}</g>`,
      grid: [0, 1, 2].map((row) => [0, 1, 2, 3].map((col) => `<rect x="${52 + col * 78}" y="${42 + row * 78}" width="62" height="62" rx="${(row + col) % 2 ? 31 : 14}" fill="${(row + col) % 3 ? b : k}"/>`).join('')).join('')
    };
    const art = shapes[cover && cover.style] || shapes.circles;
    return `<svg class="cover" viewBox="0 0 400 300" width="400" height="300" aria-hidden="true" focusable="false"><rect width="400" height="300" fill="${a}"/>${art}</svg>`;
  }

  function renderMedia(item) {
    if (item.image) {
      return `<img class="cover" src="${esc(item.image)}" alt="${esc(item.imageAlt || '')}" width="800" height="600" loading="lazy">`;
    }
    return renderCover(item.cover);
  }

  function renderBrand(d) {
    return `<span class="brand-dot" aria-hidden="true"></span>${esc(d.person.name)}`;
  }

  function renderNav(d) {
    return each(d.nav, (item) => `<li>${link(item)}</li>`);
  }

  function renderHero(d) {
    const h = d.hero;
    return `<section class="hero" aria-labelledby="hero-title">
  <div class="wrap">
    <p class="hello">${esc(h.hello)}</p>
    <h1 id="hero-title">${esc(h.headline)}</h1>
    <div class="hero-foot">
      <p class="lead">${esc(h.intro)}</p>
      <div class="hero-meta">
        <p class="pill"><span class="pill-dot" aria-hidden="true"></span>${esc(d.person.availability)}</p>
        ${link(h.cta, 'btn')}
      </div>
    </div>
  </div>
  <div class="hero-shapes" aria-hidden="true"><span></span><span></span><span></span></div>
</section>`;
  }

  function renderWork(d) {
    const w = d.work;
    return `<section id="work" class="section" aria-labelledby="work-title">
  <div class="wrap">
    <h2 id="work-title" class="section-title">${esc(w.heading)}</h2>
    <ul class="work-grid">${each(w.items, (item) => `
      <li>
        <article class="work-card">
          <div class="work-media">${renderMedia(item)}</div>
          <p class="work-meta">${esc(item.client)} &middot; ${esc(item.year)}</p>
          <h3><a class="work-link" href="${esc(safeUrl(item.url))}">${esc(item.title)}</a></h3>
          <p>${esc(item.summary)}</p>
          <ul class="chips" aria-label="Scope">${each(item.tags, (t) => `<li>${esc(t)}</li>`)}</ul>
        </article>
      </li>`)}
    </ul>
  </div>
</section>`;
  }

  function renderServices(d) {
    const s = d.services;
    return `<section id="services" class="section" aria-labelledby="services-title">
  <div class="wrap">
    <h2 id="services-title" class="section-title">${esc(s.heading)}</h2>
    <ul class="service-grid">${each(s.items, (item) => `
      <li class="service">
        <h3>${esc(item.name)}</h3>
        <p>${esc(item.text)}</p>
      </li>`)}
    </ul>
  </div>
</section>`;
  }

  function renderProcess(d) {
    const p = d.process;
    return `<section id="process" class="section" aria-labelledby="process-title">
  <div class="wrap">
    <h2 id="process-title" class="section-title">${esc(p.heading)}</h2>
    <ol class="steps">${each(p.steps, (step) => `
      <li>
        <h3>${esc(step.name)}</h3>
        <p>${esc(step.text)}</p>
      </li>`)}
    </ol>
  </div>
</section>`;
  }

  function renderClients(d) {
    const c = d.clients;
    return `<section class="section clients" aria-labelledby="clients-title">
  <div class="wrap">
    <h2 id="clients-title" class="section-title">${esc(c.heading)}</h2>
    <ul class="client-list">${each(c.names, (name) => `<li>${esc(name)}</li>`)}</ul>
  </div>
</section>`;
  }

  function renderTestimonials(d) {
    const t = d.testimonials;
    return `<section class="section" aria-labelledby="kind-title">
  <div class="wrap">
    <h2 id="kind-title" class="section-title">${esc(t.heading)}</h2>
    <div class="quotes">${each(t.items, (q) => `
      <figure class="quote">
        <blockquote><p>${esc(q.quote)}</p></blockquote>
        <figcaption><strong>${esc(q.name)}</strong> ${esc(q.title)}</figcaption>
      </figure>`)}
    </div>
  </div>
</section>`;
  }

  function renderContact(d) {
    const c = d.contact;
    const email = d.person.email;
    return `<section id="contact" class="section contact" aria-labelledby="contact-title">
  <div class="wrap contact-grid">
    <div>
      <h2 id="contact-title" class="contact-title">${esc(c.heading)}</h2>
      <p>${esc(c.text)}</p>
      <p><a class="big-email" href="mailto:${esc(email)}">${esc(email)}</a></p>
      <ul class="socials">${each(c.socials, (s) => `<li>${link(s)}</li>`)}</ul>
    </div>
    <form class="contact-form" action="#" data-contact-form>
      <div class="field"><label for="cf-name">Your name</label><input id="cf-name" name="name" type="text" autocomplete="name" required></div>
      <div class="field"><label for="cf-email">Email</label><input id="cf-email" name="email" type="email" autocomplete="email" required></div>
      <div class="field"><label for="cf-message">Tell me about the project</label><textarea id="cf-message" name="message" rows="5" required></textarea></div>
      <button class="btn" type="submit">Send it over</button>
      <p class="form-status" role="status" data-form-status></p>
    </form>
  </div>
</section>`;
  }

  function renderMain(d) {
    return [renderHero, renderWork, renderServices, renderProcess, renderClients, renderTestimonials, renderContact]
      .map((fn) => fn(d)).join('\n');
  }

  function renderFooter(d) {
    const year = d.year || new Date().getFullYear();
    return `<div class="wrap footer-inner">
  <p>&copy; ${esc(year)} ${esc(d.person.name)}. ${esc(d.footer.note)}</p>
  <p>Template by <a href="https://www.asimsaleem.dev" rel="noopener">Asim Saleem</a></p>
</div>`;
  }

  const slots = { brand: renderBrand, nav: renderNav, main: renderMain, footer: renderFooter };
  const behaviours = [];
  const extras = { renderMain, renderCover, safeColor };

  /* ---------- behaviour (browser only) ---------- */

  function initTheme(doc, key) {
    const button = doc.querySelector('[data-theme-toggle]');
    if (!button) return;
    const html = doc.documentElement;
    const media = root.matchMedia ? root.matchMedia('(prefers-color-scheme: dark)') : null;
    const current = () => html.getAttribute('data-theme') || (media && media.matches ? 'dark' : 'light');
    const sync = () => button.setAttribute('aria-pressed', String(current() === 'dark'));
    button.addEventListener('click', () => {
      const next = current() === 'dark' ? 'light' : 'dark';
      html.setAttribute('data-theme', next);
      try { root.localStorage.setItem(key, next); } catch (e) { /* private mode: ignore */ }
      sync();
    });
    if (media && media.addEventListener) media.addEventListener('change', sync);
    sync();
  }

  function initMenu(doc) {
    const button = doc.querySelector('[data-menu-toggle]');
    const nav = button && doc.getElementById(button.getAttribute('aria-controls'));
    if (!nav) return;
    const isOpen = () => button.getAttribute('aria-expanded') === 'true';
    const set = (open) => {
      button.setAttribute('aria-expanded', String(open));
      nav.classList.toggle('is-open', open);
    };
    button.addEventListener('click', () => set(!isOpen()));
    nav.addEventListener('click', (event) => { if (event.target.closest('a')) set(false); });
    doc.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && isOpen()) { set(false); button.focus(); }
    });
    if (root.matchMedia) {
      root.matchMedia('(min-width: 48em)').addEventListener('change', (event) => { if (event.matches) set(false); });
    }
  }

  function initContactForm(doc, email) {
    doc.querySelectorAll('[data-contact-form]').forEach((form) => {
      form.addEventListener('submit', (event) => {
        event.preventDefault();
        const fields = Object.fromEntries(new FormData(form).entries());
        const status = form.querySelector('[data-form-status]');
        root.location.href = mailtoHref(email, fields);
        if (status) status.textContent = `Your email app should open with the message ready to send. If it does not, write to ${email}.`;
      });
    });
  }

  function mount(doc, data) {
    doc.querySelectorAll('[data-slot]').forEach((el) => {
      const render = slots[el.getAttribute('data-slot')];
      if (render) el.innerHTML = render(data);
    });
    initTheme(doc, data.meta.storageKey);
    initMenu(doc);
    initContactForm(doc, data.person.email);
    behaviours.forEach((init) => init(doc, data));
    // The sections did not exist when the browser first looked for #hash, so jump now.
    const id = root.location && decodeURIComponent(root.location.hash.slice(1));
    const target = id && doc.getElementById(id);
    if (target) target.scrollIntoView();
  }

  root.PortfolioTemplate = Object.assign({ esc, safeUrl, mailtoHref, slots, mount }, extras);

  if (root.document && root.PORTFOLIO_CONTENT) mount(root.document, root.PORTFOLIO_CONTENT);
})(typeof window !== 'undefined' ? window : globalThis);
