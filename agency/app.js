/*
 * Freelancer agency portfolio renderer.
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

  /* 24 x 24 stroke icons for the services list. Unknown names fall back to "code". */
  const ICONS = {
    design: 'M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z',
    code: 'M16 18l6-6-6-6M8 6l-6 6 6 6',
    cart: 'M3 3h2l2.4 12.2a2 2 0 0 0 2 1.6h8.8a2 2 0 0 0 2-1.6L22 7H6M9 21h.01M18 21h.01',
    chart: 'M3 3v18h18M7 15l4-4 3 3 6-6',
    shield: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10zM9 12l2 2 4-4',
    rocket: 'M5 15c-1.5 1.3-2 5-2 5s3.7-.5 5-2M14.5 4.5C17 2 21 2 21 2s0 4-2.5 6.5L12 15l-3-3zM9 12l-3-.5 3-3.5h3M12 15l.5 3 3.5-3v-3'
  };

  function icon(name) {
    return `<svg class="icon" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="${ICONS[name] || ICONS.code}"/></svg>`;
  }

  /** Format a whole amount in a currency, using the locale configured for that currency. */
  function formatMoney(amount, currency, currencies) {
    const info = (currencies || []).find((c) => c.code === currency) || { locale: 'en-US' };
    return new Intl.NumberFormat(info.locale, { style: 'currency', currency, maximumFractionDigits: 0 }).format(amount);
  }

  function defaultCurrency(d) {
    const list = d.meta.currencies || [];
    return list.length ? list[0].code : 'PKR';
  }

  function renderBrand(d) {
    return `<svg class="brand-mark" width="28" height="28" viewBox="0 0 28 28" aria-hidden="true" focusable="false"><rect width="28" height="28" rx="8" fill="currentColor"/><path d="M7 19c3-8 5-8 7-4s4 4 7-4" stroke="#ffffff" stroke-width="2.5" fill="none" stroke-linecap="round"/></svg> ${esc(d.person.name)}`;
  }

  function renderNav(d) {
    return each(d.nav, (item) => `<li>${link(item)}</li>`);
  }

  function renderHero(d) {
    const h = d.hero;
    return `<section class="hero" aria-labelledby="hero-title">
  <div class="wrap hero-grid">
    <div>
      <p class="badge">${esc(h.badge)}</p>
      <h1 id="hero-title">${esc(h.headline)}</h1>
      <p class="lead">${esc(h.intro)}</p>
      <p class="actions">${each(h.ctas, (c) => link(c, c.primary ? 'btn btn-primary' : 'btn btn-ghost'))}</p>
    </div>
    <dl class="stats">${each(h.stats, (s) => `<div><dt>${esc(s.label)}</dt><dd>${esc(s.value)}</dd></div>`)}</dl>
  </div>
</section>`;
  }

  function renderServices(d) {
    const s = d.services;
    return `<section id="services" class="section" aria-labelledby="services-title">
  <div class="wrap">
    <div class="section-head">
      <h2 id="services-title">${esc(s.heading)}</h2>
      <p>${esc(s.intro)}</p>
    </div>
    <ul class="cards services">${each(s.items, (item) => `
      <li class="card">
        <span class="card-icon">${icon(item.icon)}</span>
        <h3>${esc(item.name)}</h3>
        <p>${esc(item.text)}</p>
      </li>`)}
    </ul>
  </div>
</section>`;
  }

  function renderWork(d) {
    const w = d.work;
    return `<section id="work" class="section alt" aria-labelledby="work-title">
  <div class="wrap">
    <div class="section-head"><h2 id="work-title">${esc(w.heading)}</h2></div>
    <ul class="case-list">${each(w.items, (item) => `
      <li>
        <article class="case">
          <p class="case-client">${esc(item.client)} <span>${esc(item.industry)}</span></p>
          <h3><a href="${esc(safeUrl(item.url))}">${esc(item.title)}</a></h3>
          <p>${esc(item.text)}</p>
          <p class="case-metric"><strong>${esc(item.metric.value)}</strong> ${esc(item.metric.label)}</p>
        </article>
      </li>`)}
    </ul>
  </div>
</section>`;
  }

  function renderTeam(d) {
    const t = d.team;
    return `<section id="team" class="section" aria-labelledby="team-title">
  <div class="wrap">
    <div class="section-head"><h2 id="team-title">${esc(t.heading)}</h2></div>
    <ul class="team">${each(t.members, (m) => `
      <li class="member">
        <svg class="avatar" width="64" height="64" viewBox="0 0 64 64" aria-hidden="true" focusable="false"><circle cx="32" cy="32" r="32" fill="${safeColor(m.color, '#3a3ae0')}"/><text x="32" y="39" text-anchor="middle" font-size="20" font-weight="700" fill="#ffffff">${esc(m.initials)}</text></svg>
        <h3>${esc(m.name)}</h3>
        <p>${esc(m.role)}</p>
      </li>`)}
    </ul>
  </div>
</section>`;
  }

  function renderPlans(d, currency) {
    const code = currency || defaultCurrency(d);
    return each(d.pricing.plans, (plan) => `
      <li class="plan${plan.featured ? ' is-featured' : ''}">${plan.featured ? '\n        <p class="plan-flag">Most popular</p>' : ''}
        <h3>${esc(plan.name)}</h3>
        <p class="plan-price"><span class="amount">${esc(formatMoney(plan.prices[code], code, d.meta.currencies))}</span> <span class="period">${esc(plan.period)}</span></p>
        <ul>${each(plan.features, (f) => `<li>${esc(f)}</li>`)}</ul>
        <a class="btn ${plan.featured ? 'btn-primary' : 'btn-ghost'}" href="#contact">Choose ${esc(plan.name)}</a>
      </li>`);
  }

  function renderPricing(d) {
    const p = d.pricing;
    const currencies = d.meta.currencies || [];
    const first = defaultCurrency(d);
    const toggle = currencies.length > 1 ? `<fieldset class="currency-toggle">
      <legend>Prices in</legend>${each(currencies, (c) => `
      <input type="radio" id="currency-${esc(c.code)}" name="currency" value="${esc(c.code)}" data-currency${c.code === first ? ' checked' : ''}><label for="currency-${esc(c.code)}">${esc(c.label)}</label>`)}
    </fieldset>
    <p class="visually-hidden" role="status" data-currency-status></p>` : '';
    return `<section id="pricing" class="section alt" aria-labelledby="pricing-title">
  <div class="wrap">
    <div class="section-head">
      <h2 id="pricing-title">${esc(p.heading)}</h2>
      <p>${esc(p.intro)}</p>
      ${toggle}
    </div>
    <ul class="plans" data-plans>${renderPlans(d, first)}
    </ul>
  </div>
</section>`;
  }

  function renderTestimonials(d) {
    const t = d.testimonials;
    return `<section class="section" aria-labelledby="clients-title">
  <div class="wrap">
    <div class="section-head"><h2 id="clients-title">${esc(t.heading)}</h2></div>
    <div class="quotes">${each(t.items, (q) => `
      <figure class="quote">
        <blockquote><p>${esc(q.quote)}</p></blockquote>
        <figcaption><strong>${esc(q.name)}</strong><span>${esc(q.title)}</span></figcaption>
      </figure>`)}
    </div>
  </div>
</section>`;
  }

  function renderFaq(d) {
    const f = d.faq;
    return `<section id="faq" class="section alt" aria-labelledby="faq-title">
  <div class="wrap narrow">
    <div class="section-head"><h2 id="faq-title">${esc(f.heading)}</h2></div>
    <div class="faq">${each(f.items, (item) => `
      <details>
        <summary>${esc(item.q)}</summary>
        <p>${esc(item.a)}</p>
      </details>`)}
    </div>
  </div>
</section>`;
  }

  function renderContact(d) {
    const c = d.contact;
    const email = d.person.email;
    const options = (list) => each(list, (o) => `<option>${esc(o)}</option>`);
    return `<section id="contact" class="section" aria-labelledby="contact-title">
  <div class="wrap contact-box">
    <div>
      <h2 id="contact-title">${esc(c.heading)}</h2>
      <p>${esc(c.text)}</p>
      <p class="contact-email">Or email <a href="mailto:${esc(email)}">${esc(email)}</a></p>
    </div>
    <form class="contact-form" action="#" data-contact-form>
      <div class="field"><label for="cf-name">Name</label><input id="cf-name" name="name" type="text" autocomplete="name" required></div>
      <div class="field"><label for="cf-email">Email</label><input id="cf-email" name="email" type="email" autocomplete="email" required></div>
      <div class="field"><label for="cf-company">Company</label><input id="cf-company" name="company" type="text" autocomplete="organization"></div>
      <div class="field"><label for="cf-service">Service</label><select id="cf-service" name="service">${options(c.services)}</select></div>
      <div class="field"><label for="cf-budget">Budget</label><select id="cf-budget" name="budget">${options(c.budgets)}</select></div>
      <div class="field field-wide"><label for="cf-message">Project details</label><textarea id="cf-message" name="message" rows="4" required></textarea></div>
      <div class="field-wide form-foot">
        <button class="btn btn-primary" type="submit">Request a quote</button>
        <p class="form-status" role="status" data-form-status></p>
      </div>
    </form>
  </div>
</section>`;
  }

  function renderMain(d) {
    return [renderHero, renderServices, renderWork, renderTeam, renderPricing, renderTestimonials, renderFaq, renderContact]
      .map((fn) => fn(d)).join('\n');
  }

  function renderFooter(d) {
    const year = d.year || new Date().getFullYear();
    return `<div class="wrap footer-inner">
  <p>&copy; ${esc(year)} ${esc(d.person.name)}. ${esc(d.footer.note)}</p>
  <p>Template by <a href="https://www.asimsaleem.dev" rel="noopener">Asim Saleem</a></p>
</div>`;
  }

  /* Currency toggle: re-render the plan cards and announce the change. */
  function initCurrency(doc, data) {
    const list = doc.querySelector('[data-plans]');
    const status = doc.querySelector('[data-currency-status]');
    doc.querySelectorAll('[data-currency]').forEach((radio) => radio.addEventListener('change', () => {
      if (!radio.checked || !list) return;
      list.innerHTML = renderPlans(data, radio.value);
      if (status) status.textContent = `Prices now shown in ${radio.value}`;
    }));
  }

  const slots = { brand: renderBrand, nav: renderNav, main: renderMain, footer: renderFooter };
  const behaviours = [initCurrency];
  const extras = { renderMain, renderPlans, formatMoney, safeColor };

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
