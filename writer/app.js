/*
 * Writer portfolio renderer.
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

  function safeColor(value, fallback) {
    const v = String(value == null ? '' : value).trim();
    return HEX.test(v) ? v : fallback;
  }

  /** "2026-09-14" -> "14 September 2026" (en-GB). Dates are read as UTC so they never shift a day. */
  function formatDate(iso, locale) {
    const date = new Date(`${iso}T00:00:00Z`);
    if (Number.isNaN(date.getTime())) return String(iso || '');
    return new Intl.DateTimeFormat(locale || 'en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(date);
  }

  /** Minutes to read, rounded up, never less than one. */
  function readingMinutes(words, perMinute) {
    return Math.max(1, Math.ceil((Number(words) || 0) / (perMinute || 230)));
  }

  /** Newest first, without changing the original array. */
  function newestFirst(items) {
    return [...(items || [])].sort((a, b) => String(b.date).localeCompare(String(a.date)));
  }

  /** lang and dir attributes for a piece written in another language. */
  function langAttrs(item) {
    const lang = item.lang ? ` lang="${esc(item.lang)}"` : '';
    const dir = item.dir === 'rtl' || item.dir === 'ltr' ? ` dir="${item.dir}"` : '';
    return lang + dir;
  }

  function renderBrand(d) {
    return esc(d.person.name);
  }

  function renderNav(d) {
    return each(d.nav, (item) => `<li>${link(item)}</li>`);
  }

  function renderMasthead(d) {
    const m = d.masthead;
    return `<section class="masthead" aria-labelledby="hero-title">
  <div class="wrap">
    <p class="edition"><span>${esc(m.edition)}</span><span>${esc(d.person.location)}</span></p>
    <h1 id="hero-title">${esc(d.person.name)}</h1>
    <p class="tagline">${esc(m.tagline)}</p>
    <p class="intro">${esc(m.intro)}</p>
  </div>
</section>`;
  }

  function renderPieceMeta(item, d) {
    const minutes = readingMinutes(item.words, d.meta.wordsPerMinute);
    return `<p class="piece-meta"><span>${esc(item.publication)}</span> <time datetime="${esc(item.date)}">${esc(formatDate(item.date, d.meta.locale))}</time> <span>${minutes} min read</span></p>`;
  }

  function renderWriting(d) {
    const w = d.writing;
    const items = newestFirst(w.items);
    const lead = items.find((item) => item.featured) || items[0];
    const rest = items.filter((item) => item !== lead);
    return `<section id="writing" class="section" aria-labelledby="writing-title">
  <div class="wrap">
    <h2 id="writing-title" class="section-title"><span>${esc(w.heading)}</span></h2>
    <div class="writing-grid">
      ${lead ? `<article class="lead-piece">
        <p class="label">Featured</p>
        <h3${langAttrs(lead)}><a href="${esc(safeUrl(lead.url))}">${esc(lead.title)}</a></h3>
        ${renderPieceMeta(lead, d)}
        <p class="dropcap">${esc(lead.summary)}</p>
      </article>` : ''}
      <ol class="pieces">${each(rest, (item) => `
        <li>
          <article class="piece">
            <h3${langAttrs(item)}><a href="${esc(safeUrl(item.url))}">${esc(item.title)}</a></h3>
            ${renderPieceMeta(item, d)}
            <p>${esc(item.summary)}</p>
          </article>
        </li>`)}
      </ol>
    </div>
  </div>
</section>`;
  }

  function renderBooks(d) {
    const b = d.books;
    return `<section id="books" class="section" aria-labelledby="books-title">
  <div class="wrap">
    <h2 id="books-title" class="section-title"><span>${esc(b.heading)}</span></h2>
    <ul class="books">${each(b.items, (book) => `
      <li class="book">
        <div class="book-cover" aria-hidden="true">
          <svg class="book-cover-bg" viewBox="0 0 2 3" width="160" height="240" preserveAspectRatio="none" aria-hidden="true" focusable="false"><rect width="2" height="3" fill="${safeColor(book.color, '#9b2226')}"/></svg>
          <span class="book-cover-title">${esc(book.title)}</span>
          <span class="book-cover-author">${esc(d.person.name)}</span>
        </div>
        <div>
          <h3>${esc(book.title)}</h3>
          <p class="book-meta">${esc(book.publisher)}, ${esc(book.year)}</p>
          <p>${esc(book.blurb)}</p>
        </div>
      </li>`)}
    </ul>
  </div>
</section>`;
  }

  function renderServices(d) {
    const s = d.services;
    const p = d.publications;
    return `<section id="services" class="section" aria-labelledby="services-title">
  <div class="wrap">
    <h2 id="services-title" class="section-title"><span>${esc(s.heading)}</span></h2>
    <dl class="services">${each(s.items, (item) => `
      <div><dt>${esc(item.name)}</dt><dd>${esc(item.text)}</dd></div>`)}
    </dl>
    <div class="published">
      <h3>${esc(p.heading)}</h3>
      <ul>${each(p.names, (name) => `<li>${esc(name)}</li>`)}</ul>
    </div>
  </div>
</section>`;
  }

  function renderNewsletter(d) {
    const n = d.newsletter;
    return `<section id="newsletter" class="section newsletter" aria-labelledby="newsletter-title">
  <div class="wrap newsletter-inner">
    <div>
      <h2 id="newsletter-title">${esc(n.heading)}</h2>
      <p>${esc(n.text)}</p>
    </div>
    <form class="newsletter-form" action="#" data-contact-form>
      <input type="hidden" name="subject" value="${esc(n.subject)}">
      <label for="nl-email">Your email address</label>
      <div class="inline-field">
        <input id="nl-email" name="email" type="email" autocomplete="email" required>
        <button class="btn" type="submit">Subscribe</button>
      </div>
      <p class="form-status" role="status" data-form-status></p>
    </form>
  </div>
</section>`;
  }

  function renderContact(d) {
    const c = d.contact;
    const email = d.person.email;
    return `<section id="contact" class="section" aria-labelledby="contact-title">
  <div class="wrap contact-grid">
    <div>
      <h2 id="contact-title" class="section-title"><span>${esc(c.heading)}</span></h2>
      <p>${esc(c.text)}</p>
      <p><a class="contact-email" href="mailto:${esc(email)}">${esc(email)}</a></p>
      <ul class="socials">${each(c.socials, (s) => `<li>${link(s)}</li>`)}</ul>
    </div>
    <form class="contact-form" action="#" data-contact-form>
      <div class="field"><label for="cf-name">Name</label><input id="cf-name" name="name" type="text" autocomplete="name" required></div>
      <div class="field"><label for="cf-email">Email</label><input id="cf-email" name="email" type="email" autocomplete="email" required></div>
      <div class="field"><label for="cf-deadline">Deadline</label><input id="cf-deadline" name="deadline" type="date"></div>
      <div class="field"><label for="cf-message">Your brief</label><textarea id="cf-message" name="message" rows="5" required></textarea></div>
      <button class="btn" type="submit">Send</button>
      <p class="form-status" role="status" data-form-status></p>
    </form>
  </div>
</section>`;
  }

  function renderMain(d) {
    return [renderMasthead, renderWriting, renderBooks, renderServices, renderNewsletter, renderContact].map((fn) => fn(d)).join('\n');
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
  const extras = { renderMain, safeColor, formatDate, readingMinutes, newestFirst, langAttrs };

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
