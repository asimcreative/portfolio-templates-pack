/*
 * Developer portfolio renderer.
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

  function renderBrand(d) {
    return `<span class="brand-prompt" aria-hidden="true">&gt;_</span> ${esc(d.person.handle || d.person.name)}`;
  }

  function renderNav(d) {
    return each(d.nav, (item) => `<li>${link(item)}</li>`);
  }

  function renderHero(d) {
    const h = d.hero;
    const p = d.person;
    const status = p.available
      ? `<p class="status"><span class="status-dot" aria-hidden="true"></span>${esc(p.availability)}</p>`
      : '';
    return `<section class="hero" aria-labelledby="hero-title">
  <div class="wrap hero-grid">
    <div class="hero-copy">
      <p class="eyebrow"><code>${esc(h.eyebrow)}</code></p>
      <h1 id="hero-title">${esc(h.headline)}</h1>
      <p class="byline">${esc(p.name)} &middot; ${esc(p.role)} &middot; ${esc(p.location)}</p>
      <p class="lead">${esc(h.intro)}</p>
      ${status}
      <p class="actions">${each(h.ctas, (c) => link(c, c.primary ? 'btn btn-primary' : 'btn'))}</p>
    </div>
    <div class="terminal">
      <div class="terminal-bar" aria-hidden="true"><span></span><span></span><span></span></div>
      <dl class="terminal-body">${each(h.terminal, (line) => `
        <dt><span aria-hidden="true">$ </span>${esc(line.cmd)}</dt>
        <dd>${esc(line.out)}</dd>`)}
      </dl>
    </div>
  </div>
</section>`;
  }

  function renderAbout(d) {
    const a = d.about;
    const s = d.skills;
    return `<section id="about" class="section" aria-labelledby="about-title">
  <div class="wrap two-col">
    <div>
      <h2 id="about-title" class="section-title">${esc(a.heading)}</h2>
      ${each(a.paragraphs, (text) => `<p>${esc(text)}</p>`)}
      <dl class="facts">${each(a.facts, (f) => `<div><dt>${esc(f.label)}</dt><dd>${esc(f.value)}</dd></div>`)}</dl>
    </div>
    <div class="stack">
      <h3 id="stack-title">${esc(s.heading)}</h3>
      ${each(s.groups, (g) => `<div class="stack-group">
        <h4>${esc(g.name)}</h4>
        <ul class="tags">${each(g.items, (item) => `<li>${esc(item)}</li>`)}</ul>
      </div>`)}
    </div>
  </div>
</section>`;
  }

  function renderProjects(d) {
    const pr = d.projects;
    return `<section id="projects" class="section" aria-labelledby="projects-title">
  <div class="wrap">
    <h2 id="projects-title" class="section-title">${esc(pr.heading)}</h2>
    <p class="section-intro">${esc(pr.intro)}</p>
    <ul class="project-grid">${each(pr.items, (item) => `
      <li>
        <article class="project">
          <header class="project-head">
            <h3>${esc(item.name)}</h3>
            <span class="project-year">${esc(item.year)}</span>
          </header>
          <p>${esc(item.summary)}</p>
          <p class="project-result"><span aria-hidden="true">&rarr; </span>${esc(item.result)}</p>
          <ul class="tags" aria-label="Built with">${each(item.stack, (t) => `<li>${esc(t)}</li>`)}</ul>
          <p class="project-links">${each(item.links, (l) => link(l))}</p>
        </article>
      </li>`)}
    </ul>
  </div>
</section>`;
  }

  function renderExperience(d) {
    const e = d.experience;
    return `<section id="experience" class="section" aria-labelledby="experience-title">
  <div class="wrap">
    <h2 id="experience-title" class="section-title">${esc(e.heading)}</h2>
    <ol class="timeline">${each(e.items, (job) => `
      <li>
        <p class="timeline-period">${esc(job.period)}</p>
        <h3>${esc(job.role)} <span class="timeline-company">@ ${esc(job.company)}</span></h3>
        <ul>${each(job.points, (pt) => `<li>${esc(pt)}</li>`)}</ul>
      </li>`)}
    </ol>
  </div>
</section>`;
  }

  function renderContact(d) {
    const c = d.contact;
    const email = d.person.email;
    return `<section id="contact" class="section contact" aria-labelledby="contact-title">
  <div class="wrap two-col">
    <div>
      <h2 id="contact-title" class="section-title">${esc(c.heading)}</h2>
      <p>${esc(c.text)}</p>
      <p class="contact-email"><a href="mailto:${esc(email)}">${esc(email)}</a></p>
      <ul class="socials">${each(c.socials, (s) => `<li>${link(s)}</li>`)}</ul>
    </div>
    <form class="contact-form" action="#" data-contact-form>
      <div class="field"><label for="cf-name">Name</label><input id="cf-name" name="name" type="text" autocomplete="name" required></div>
      <div class="field"><label for="cf-email">Email</label><input id="cf-email" name="email" type="email" autocomplete="email" required></div>
      <div class="field"><label for="cf-message">Project details</label><textarea id="cf-message" name="message" rows="5" required></textarea></div>
      <button class="btn btn-primary" type="submit">Send message</button>
      <p class="form-status" role="status" data-form-status></p>
    </form>
  </div>
</section>`;
  }

  function renderMain(d) {
    return [renderHero, renderAbout, renderProjects, renderExperience, renderContact].map((fn) => fn(d)).join('\n');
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
  const extras = { renderMain };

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
