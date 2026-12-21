/*
 * Photographer portfolio renderer.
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

  /* Each scene is drawn on a 300 x 300 canvas; the ratio picks the visible window. */
  const RATIOS = {
    landscape: { viewBox: '0 60 300 200', width: 300, height: 200 },
    portrait: { viewBox: '50 0 200 260', width: 200, height: 260 },
    square: { viewBox: '0 0 300 300', width: 300, height: 300 },
    wide: { viewBox: '0 80 300 150', width: 300, height: 150 }
  };

  function gradient(id, top, bottom) {
    return `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/></linearGradient>`;
  }

  const SCENES = {
    mountains: (c, id) => `<defs>${gradient(id, c[0], c[1])}</defs><rect width="300" height="300" fill="url(#${id})"/>
      <circle cx="248" cy="128" r="18" fill="${c[3]}"/>
      <polygon points="0,215 70,120 115,170 180,85 250,160 300,118 300,300 0,300" fill="${c[2]}" opacity="0.55"/>
      <polygon points="180,85 166,106 181,100 194,108" fill="#ffffff" opacity="0.85"/>
      <polygon points="0,240 60,185 110,222 170,158 232,230 300,198 300,300 0,300" fill="${c[2]}"/>
      <rect y="250" width="300" height="50" fill="${c[1]}" opacity="0.7"/>`,
    sea: (c, id) => `<defs>${gradient(id, c[0], c[1])}</defs><rect width="300" height="300" fill="url(#${id})"/>
      <circle cx="150" cy="178" r="34" fill="${c[3]}"/>
      <rect y="190" width="300" height="110" fill="${c[2]}"/>
      <rect x="110" y="200" width="80" height="4" rx="2" fill="${c[3]}" opacity="0.6"/>
      <rect x="122" y="214" width="56" height="4" rx="2" fill="${c[3]}" opacity="0.45"/>
      <rect x="134" y="228" width="32" height="4" rx="2" fill="${c[3]}" opacity="0.3"/>
      <path d="M40 252c6-14 18-14 22-4l6-6 4 10h-3v10h-3v-8h-14v8h-3v-10z" fill="#111111" opacity="0.8"/>`,
    meadow: (c, id) => `<defs>${gradient(id, c[0], c[1])}</defs><rect width="300" height="300" fill="url(#${id})"/>
      <ellipse cx="80" cy="230" rx="170" ry="70" fill="${c[2]}" opacity="0.75"/>
      <ellipse cx="240" cy="250" rx="160" ry="70" fill="${c[2]}"/>
      ${Array.from({ length: 26 }, (_, i) => `<circle cx="${(i * 47) % 300}" cy="${215 + ((i * 29) % 80)}" r="${2 + (i % 3)}" fill="${c[3]}"/>`).join('')}`,
    city: (c, id) => `<defs>${gradient(id, c[2], c[3])}</defs><rect width="300" height="300" fill="url(#${id})"/>
      ${[[0, 150, 50], [48, 120, 40], [86, 170, 60], [144, 105, 44], [186, 140, 56], [240, 125, 60]].map(([x, y, w]) => `<rect x="${x}" y="${y}" width="${w}" height="${300 - y}" fill="${c[0]}"/>`).join('')}
      ${Array.from({ length: 18 }, (_, i) => `<rect x="${10 + ((i * 53) % 280)}" y="${180 + ((i * 37) % 100)}" width="6" height="8" fill="${c[3]}" opacity="0.8"/>`).join('')}
      <path d="M210 60l14 10-14 10-14-10z" fill="${c[1]}"/><path d="M210 80q-6 20 4 40" stroke="${c[1]}" fill="none"/>`,
    lights: (c, id) => `<defs>${gradient(id, c[0], c[0])}</defs><rect width="300" height="300" fill="url(#${id})"/>
      ${[90, 130, 170].map((y, row) => `<path d="M0 ${y}Q150 ${y + 50} 300 ${y}" stroke="${c[2]}" stroke-width="1" fill="none" opacity="0.5"/>${Array.from({ length: 11 }, (_, i) => {
        const x = i * 30;
        const t = x / 300;
        const cy = (1 - t) * (1 - t) * y + 2 * (1 - t) * t * (y + 50) + t * t * y;
        return `<circle cx="${x}" cy="${cy.toFixed(1)}" r="${3 + ((i + row) % 2)}" fill="${c[3]}"/>`;
      }).join('')}`).join('')}
      <rect y="250" width="300" height="50" fill="${c[1]}" opacity="0.35"/>
      ${[60, 120, 175, 230].map((x) => `<rect x="${x}" y="${215 + (x % 15)}" width="16" height="${85 - (x % 15)}" rx="8" fill="#000000" opacity="0.55"/>`).join('')}`,
    desert: (c, id) => `<defs>${gradient(id, c[3], c[0])}</defs><rect width="300" height="300" fill="url(#${id})"/>
      <circle cx="90" cy="110" r="22" fill="#ffffff" opacity="0.7"/>
      <path d="M0 200Q90 150 170 205T300 190V300H0z" fill="${c[1]}"/>
      <path d="M0 245Q110 200 200 250T300 240V300H0z" fill="${c[2]}"/>`,
    forest: (c, id) => `<defs>${gradient(id, c[0], c[1])}</defs><rect width="300" height="300" fill="url(#${id})"/>
      <circle cx="70" cy="95" r="20" fill="${c[3]}" opacity="0.8"/>
      ${[[0.35, 190, 22], [0.6, 215, 26], [1, 245, 32]].map(([o, base, size]) => Array.from({ length: 9 }, (_, i) => {
        const x = i * 36 + (base % 20);
        return `<polygon points="${x},${base - size * 3} ${x - size},${base + 10} ${x + size},${base + 10}" fill="${c[2]}" opacity="${o}"/>`;
      }).join('')).join('')}
      <rect y="255" width="300" height="45" fill="${c[2]}"/>`,
    portrait: (c, id) => `<defs>${gradient(id, c[0], c[1])}</defs><rect width="300" height="300" fill="url(#${id})"/>
      <circle cx="85" cy="70" r="26" fill="${c[3]}" opacity="0.35"/><circle cx="230" cy="55" r="18" fill="${c[3]}" opacity="0.3"/><circle cx="215" cy="140" r="12" fill="${c[3]}" opacity="0.25"/>
      <path d="M70 300c0-60 36-92 80-92s80 32 80 92z" fill="${c[2]}"/>
      <circle cx="150" cy="140" r="44" fill="${c[2]}"/>
      <path d="M106 132a44 44 0 0 1 88 0c-10-14-26-20-44-20s-34 6-44 20z" fill="${c[0]}" opacity="0.6"/>`
  };

  /**
   * One photo: a real <img> when "src" is set, otherwise an illustrated placeholder.
   * idPrefix keeps gradient ids unique when the same photo is drawn twice (grid and lightbox).
   * Pass labelled=true where the image should be announced with its alt text.
   */
  function renderArt(photo, idPrefix, labelled) {
    const ratio = RATIOS[photo.ratio] || RATIOS.landscape;
    const alt = labelled ? photo.alt || '' : '';
    if (photo.src) {
      return `<img class="art" src="${esc(photo.src)}" alt="${esc(alt)}" width="${esc(photo.width || ratio.width * 4)}" height="${esc(photo.height || ratio.height * 4)}" loading="lazy">`;
    }
    const p = photo.palette || [];
    const colors = [safeColor(p[0], '#1d3557'), safeColor(p[1], '#457b9d'), safeColor(p[2], '#2a3d45'), safeColor(p[3], '#f1c27d')];
    const scene = SCENES[photo.scene] || SCENES.mountains;
    const a11y = labelled ? `role="img" aria-label="${esc(alt)}"` : 'aria-hidden="true"';
    return `<svg class="art" viewBox="${ratio.viewBox}" width="${ratio.width}" height="${ratio.height}" preserveAspectRatio="xMidYMid slice" ${a11y} focusable="false">${scene(colors, `${idPrefix}-sky`)}</svg>`;
  }

  /** Unique categories in the order they first appear. */
  function categoriesOf(photos) {
    return [...new Set((photos || []).map((photo) => photo.category).filter(Boolean))];
  }

  /** Indexes of the photos in a category, or of every photo when the category is empty. */
  function visibleIndexes(photos, category) {
    return (photos || []).reduce((out, photo, index) => {
      if (!category || photo.category === category) out.push(index);
      return out;
    }, []);
  }

  /** "Hunza, 2025", or just the part that is filled in. */
  function photoMeta(photo) {
    return [photo.location, photo.year].filter(Boolean).join(', ');
  }

  function formatPrice(amount, locale, currency) {
    return new Intl.NumberFormat(locale || 'en-PK', { style: 'currency', currency: currency || 'PKR', maximumFractionDigits: 0 }).format(amount);
  }

  function renderBrand(d) {
    return esc(d.person.brand || d.person.name);
  }

  function renderNav(d) {
    return each(d.nav, (item) => `<li>${link(item)}</li>`);
  }

  function renderHero(d) {
    const h = d.hero;
    return `<section class="hero" aria-labelledby="hero-title">
  <div class="hero-art">${renderArt(Object.assign({ ratio: 'wide' }, h.photo), 'hero', true)}</div>
  <div class="hero-text">
    <div class="wrap">
      <p class="kicker">${esc(h.kicker)}</p>
      <h1 id="hero-title">${esc(h.headline)}</h1>
      <p class="hero-by">${esc(d.person.name)} &mdash; ${esc(d.person.role)}, ${esc(d.person.location)}</p>
    </div>
  </div>
</section>`;
  }

  function renderGallery(d) {
    const g = d.gallery;
    const photos = g.photos || [];
    return `<section id="gallery" class="section" aria-labelledby="gallery-title">
  <div class="wrap">
    <div class="gallery-head">
      <h2 id="gallery-title" class="section-title">${esc(g.heading)}</h2>
      <div class="filters" role="group" aria-label="Filter photos by category">
        <button type="button" data-filter="" aria-pressed="true">${esc(g.allLabel || 'All')}</button>${each(categoriesOf(photos), (cat) => `
        <button type="button" data-filter="${esc(cat)}" aria-pressed="false">${esc(cat)}</button>`)}
      </div>
    </div>
    <p class="visually-hidden" role="status" data-gallery-status></p>
    <ul class="masonry">${each(photos, (photo, i) => `
      <li data-photo-item>
        <figure class="photo">
          <button class="photo-btn" type="button" data-photo="${i}" aria-haspopup="dialog">${renderArt(photo, `g${i}`, false)}<span class="visually-hidden">View larger: ${esc(photo.title)}</span></button>
          <figcaption><span class="photo-title">${esc(photo.title)}</span> <span class="photo-meta">${esc(photoMeta(photo))}</span></figcaption>
        </figure>
      </li>`)}
    </ul>
  </div>
  <dialog class="lightbox" id="lightbox" aria-labelledby="lightbox-title">
    <div class="lightbox-art" data-lightbox-art></div>
    <div class="lightbox-bar">
      <div aria-live="polite" aria-atomic="true">
        <h3 id="lightbox-title" data-lightbox-title>${esc(g.heading)}</h3>
        <p data-lightbox-meta></p>
      </div>
      <p class="lightbox-count" data-lightbox-count></p>
      <div class="lightbox-controls">
        <button type="button" class="lb-btn" data-lightbox-prev aria-label="Previous photo"><span aria-hidden="true">&larr;</span></button>
        <button type="button" class="lb-btn" data-lightbox-next aria-label="Next photo"><span aria-hidden="true">&rarr;</span></button>
        <button type="button" class="lb-btn" data-lightbox-close aria-label="Close"><span aria-hidden="true">&times;</span></button>
      </div>
    </div>
  </dialog>
</section>`;
  }

  function renderAbout(d) {
    const a = d.about;
    return `<section id="about" class="section about" aria-labelledby="about-title">
  <div class="wrap about-grid">
    <div class="about-art">${renderArt(Object.assign({ ratio: 'portrait' }, a.portrait), 'about', true)}</div>
    <div>
      <h2 id="about-title" class="section-title">${esc(a.heading)}</h2>
      ${each(a.paragraphs, (text) => `<p>${esc(text)}</p>`)}
      <div class="about-lists">
        <div><h3>In the bag</h3><ul>${each(a.gear, (item) => `<li>${esc(item)}</li>`)}</ul></div>
        <div><h3>Featured</h3><ul>${each(a.featured, (item) => `<li>${esc(item)}</li>`)}</ul></div>
      </div>
    </div>
  </div>
</section>`;
  }

  function renderPackages(d) {
    const pk = d.packages;
    return `<section id="packages" class="section" aria-labelledby="packages-title">
  <div class="wrap">
    <h2 id="packages-title" class="section-title">${esc(pk.heading)}</h2>
    <ul class="packages">${each(pk.items, (item) => `
      <li class="package${item.featured ? ' is-featured' : ''}">
        <h3>${esc(item.name)}</h3>
        <p class="price">${esc(formatPrice(item.price, d.meta.locale, d.meta.currency))}</p>
        <p class="duration">${esc(item.duration)}</p>
        <ul>${each(item.features, (f) => `<li>${esc(f)}</li>`)}</ul>
      </li>`)}
    </ul>
    <p class="note">${esc(pk.note)}</p>
  </div>
</section>`;
  }

  function renderContact(d) {
    const c = d.contact;
    const email = d.person.email;
    return `<section id="contact" class="section contact" aria-labelledby="contact-title">
  <div class="wrap contact-grid">
    <div>
      <h2 id="contact-title" class="section-title">${esc(c.heading)}</h2>
      <p>${esc(c.text)}</p>
      <p><a class="contact-email" href="mailto:${esc(email)}">${esc(email)}</a></p>
      <ul class="socials">${each(c.socials, (s) => `<li>${link(s)}</li>`)}</ul>
    </div>
    <form class="contact-form" action="#" data-contact-form>
      <div class="field"><label for="cf-name">Name</label><input id="cf-name" name="name" type="text" autocomplete="name" required></div>
      <div class="field"><label for="cf-email">Email</label><input id="cf-email" name="email" type="email" autocomplete="email" required></div>
      <div class="field-row">
        <div class="field"><label for="cf-shoot">Type of shoot</label><select id="cf-shoot" name="shoot">${each(c.shootTypes, (t) => `<option>${esc(t)}</option>`)}</select></div>
        <div class="field"><label for="cf-date">Date</label><input id="cf-date" name="date" type="date"></div>
      </div>
      <div class="field"><label for="cf-message">Details</label><textarea id="cf-message" name="message" rows="4" required></textarea></div>
      <button class="btn" type="submit">Send enquiry</button>
      <p class="form-status" role="status" data-form-status></p>
    </form>
  </div>
</section>`;
  }

  function renderMain(d) {
    return [renderHero, renderGallery, renderAbout, renderPackages, renderContact].map((fn) => fn(d)).join('\n');
  }

  function renderFooter(d) {
    const year = d.year || new Date().getFullYear();
    return `<div class="wrap footer-inner">
  <p>&copy; ${esc(year)} ${esc(d.person.brand || d.person.name)}. ${esc(d.footer.note)}</p>
  <p>Template by <a href="https://www.asimsaleem.dev" rel="noopener">Asim Saleem</a></p>
</div>`;
  }

  /* Gallery filters and the lightbox. */
  function initGallery(doc, data) {
    const photos = data.gallery.photos || [];
    const items = [...doc.querySelectorAll('[data-photo-item]')];
    const filters = [...doc.querySelectorAll('[data-filter]')];
    const status = doc.querySelector('[data-gallery-status]');
    let visible = visibleIndexes(photos, '');

    filters.forEach((button) => button.addEventListener('click', () => {
      const category = button.getAttribute('data-filter');
      visible = visibleIndexes(photos, category);
      items.forEach((item, i) => { item.hidden = !visible.includes(i); });
      filters.forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
      if (status) status.textContent = `Showing ${visible.length} of ${photos.length} photos`;
    }));

    const dialog = doc.getElementById('lightbox');
    if (!dialog || typeof dialog.showModal !== 'function') return;
    const art = dialog.querySelector('[data-lightbox-art]');
    const title = dialog.querySelector('[data-lightbox-title]');
    const meta = dialog.querySelector('[data-lightbox-meta]');
    const count = dialog.querySelector('[data-lightbox-count]');
    let current = 0;
    let opener = null;

    const show = (index) => {
      const photo = photos[index];
      current = index;
      art.innerHTML = renderArt(photo, 'lightbox', true);
      title.textContent = photo.title;
      meta.textContent = photoMeta(photo);
      count.textContent = `${visible.indexOf(index) + 1} / ${visible.length}`;
    };
    const step = (direction) => {
      const position = visible.indexOf(current);
      show(visible[(position + direction + visible.length) % visible.length]);
    };

    doc.querySelectorAll('[data-photo]').forEach((button) => button.addEventListener('click', () => {
      opener = button;
      show(Number(button.getAttribute('data-photo')));
      dialog.showModal();
    }));
    dialog.querySelector('[data-lightbox-prev]').addEventListener('click', () => step(-1));
    dialog.querySelector('[data-lightbox-next]').addEventListener('click', () => step(1));
    dialog.querySelector('[data-lightbox-close]').addEventListener('click', () => dialog.close());
    dialog.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowLeft') step(-1);
      if (event.key === 'ArrowRight') step(1);
    });
    dialog.addEventListener('click', (event) => { if (event.target === dialog) dialog.close(); });
    dialog.addEventListener('close', () => { if (opener) opener.focus(); });
  }

  const slots = { brand: renderBrand, nav: renderNav, main: renderMain, footer: renderFooter };
  const behaviours = [initGallery];
  const extras = { renderMain, renderArt, categoriesOf, visibleIndexes, photoMeta, formatPrice, safeColor };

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
