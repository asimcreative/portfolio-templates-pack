// The render functions in each app.js are pure: content in, HTML out.
// These tests run them in Node and check the output, including escaping.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ids, loadTemplate, renderPage, slotNames, read, tags, templateDirs } from '../scripts/template-utils.mjs';

const ATTACK = '<img src=x onerror="alert(1)">';

for (const dir of templateDirs()) {
  const loaded = loadTemplate(dir);
  const { content, api } = loaded;
  const page = renderPage(dir, loaded);

  test(`${dir}: app.js exposes its renderer`, () => {
    for (const name of ['esc', 'safeUrl', 'mailtoHref', 'mount', 'renderMain']) assert.equal(typeof api[name], 'function', name);
    assert.deepEqual(Object.keys(api.slots).sort(), ['brand', 'footer', 'main', 'nav']);
  });

  test(`${dir}: every data-slot in index.html has a renderer`, () => {
    assert.deepEqual(slotNames(read(`${dir}/index.html`)).sort(), Object.keys(api.slots).sort());
  });

  test(`${dir}: rendered page has one h1 and every nav link lands on a section`, () => {
    const h1s = tags(page).filter((t) => t.name === 'h1');
    assert.equal(h1s.length, 1);
    const pageIds = new Set(ids(page));
    for (const item of content.nav) assert.ok(pageIds.has(item.href.slice(1)), `missing #${item.href.slice(1)}`);
  });

  test(`${dir}: ids are unique and ARIA/label references resolve`, () => {
    const all = ids(page);
    assert.deepEqual(all.filter((id, i) => all.indexOf(id) !== i), []);
    const known = new Set(all);
    const broken = [];
    for (const tag of tags(page)) {
      for (const attr of ['aria-labelledby', 'aria-describedby', 'aria-controls', 'for']) {
        for (const id of (tag.attrs[attr] || '').split(/\s+/).filter(Boolean)) if (!known.has(id)) broken.push(`${tag.name}[${attr}=${id}]`);
      }
    }
    assert.deepEqual(broken, []);
  });

  test(`${dir}: every form control has a label`, () => {
    const all = tags(page);
    const labelled = new Set(all.filter((t) => t.name === 'label').map((t) => t.attrs.for));
    for (const control of all.filter((t) => ['input', 'select', 'textarea'].includes(t.name) && t.attrs.type !== 'hidden' && t.attrs.type !== 'radio')) {
      assert.ok(labelled.has(control.attrs.id), `${control.name}#${control.attrs.id} has no label`);
    }
  });

  test(`${dir}: contact form is wired for the mailto handler`, () => {
    const forms = tags(page).filter((t) => t.name === 'form');
    assert.ok(forms.length >= 1);
    for (const form of forms) {
      assert.ok('data-contact-form' in form.attrs);
      assert.equal(form.attrs.action, '#');
    }
    assert.ok(page.includes('data-form-status'));
  });

  test(`${dir}: footer credits the template author`, () => {
    assert.match(page, /Template by <a href="https:\/\/www\.asimsaleem\.dev"/);
  });

  test(`${dir}: text from content.js is escaped`, () => {
    const hostile = loadTemplate(dir, (c) => {
      c.person.name = ATTACK;
      c.nav[0].label = ATTACK;
      c.contact.heading = ATTACK;
    });
    const html = Object.values(hostile.api.slots).map((render) => render(hostile.content)).join('');
    assert.ok(!html.includes('<img src=x'), 'raw tag leaked into the page');
    assert.ok(html.includes('&lt;img src=x onerror=&quot;alert(1)&quot;&gt;'));
  });

  test(`${dir}: unsafe link schemes are neutralised`, () => {
    assert.equal(api.safeUrl('javascript:alert(1)'), '#');
    assert.equal(api.safeUrl(' JavaScript:alert(1)'), '#');
    assert.equal(api.safeUrl('data:text/html,hi'), '#');
    assert.equal(api.safeUrl('java\tscript:alert(1)'), '#');
    assert.equal(api.safeUrl('java\nscript:alert(1)'), '#');
    assert.equal(api.safeUrl('\x01javascript:alert(1)'), '#');
    assert.equal(api.safeUrl('\u0000 javascript:alert(1)'), '#');
    assert.equal(api.safeUrl('https://example.com/a'), 'https://example.com/a');
    assert.equal(api.safeUrl('mailto:hello@example.com'), 'mailto:hello@example.com');
    assert.equal(api.safeUrl('#contact'), '#contact');
    assert.equal(api.safeUrl('work/case.html'), 'work/case.html');
    assert.equal(api.safeUrl(''), '#');
    const hostile = loadTemplate(dir, (c) => { c.nav[0].href = 'javascript:alert(1)'; });
    assert.ok(!hostile.api.slots.nav(hostile.content).includes('javascript:'));
  });

  test(`${dir}: esc handles every special character and empty values`, () => {
    assert.equal(api.esc(`<a href="x">Tom & 'Jerry'</a>`), '&lt;a href=&quot;x&quot;&gt;Tom &amp; &#39;Jerry&#39;&lt;/a&gt;');
    assert.equal(api.esc(null), '');
    assert.equal(api.esc(undefined), '');
    assert.equal(api.esc(2026), '2026');
  });

  test(`${dir}: footer year can be pinned for reproducible output`, () => {
    const pinned = loadTemplate(dir, (c) => { c.year = 2030; });
    assert.match(pinned.api.slots.footer(pinned.content), /&copy; 2030 /);
  });
}

test('mailtoHref builds a ready-to-send email with extra fields listed first', () => {
  const { api } = loadTemplate('developer');
  const href = api.mailtoHref('hello@example.com', { name: 'Ali Khan', email: 'ali@example.com', message: ' Need a store. ', budget: 'PKR 100k to 300k', shoot_type: 'Wedding' });
  const url = new URL(href);
  assert.equal(url.protocol, 'mailto:');
  assert.equal(url.pathname, 'hello@example.com');
  assert.equal(url.searchParams.get('subject'), 'Project enquiry from Ali Khan');
  assert.equal(url.searchParams.get('body'), 'Budget: PKR 100k to 300k\nShoot type: Wedding\n\nNeed a store.\n\nAli Khan <ali@example.com>');
  assert.ok(!href.includes(' '), 'spaces are encoded');
});

test('mailtoHref keeps a given subject and skips empty fields', () => {
  const { api } = loadTemplate('writer');
  const url = new URL(api.mailtoHref('hello@example.com', { subject: 'Please add me', email: 'reader@example.com', deadline: '' }));
  assert.equal(url.searchParams.get('subject'), 'Please add me');
  assert.equal(url.searchParams.get('body'), '<reader@example.com>');
});

test('designer: covers only accept hex colours and fall back for unknown styles', () => {
  const { api } = loadTemplate('designer');
  assert.equal(api.safeColor('#ABCDEF', '#000'), '#ABCDEF');
  assert.equal(api.safeColor('#abc', '#000'), '#abc');
  assert.equal(api.safeColor('red"/><script>', '#000'), '#000');
  assert.equal(api.safeColor('url(x)', '#000'), '#000');
  const svg = api.renderCover({ style: 'nope', colors: ['#111111', 'bad', '#333333'] });
  assert.match(svg, /^<svg class="cover"/);
  assert.match(svg, /aria-hidden="true"/);
  assert.ok(svg.includes('fill="#111111"') && svg.includes('fill="#ef476f"'));
  for (const style of ['circles', 'arch', 'stripes', 'grid']) assert.match(api.renderCover({ style, colors: [] }), /<\/svg>$/);
});

test('photographer: categories, filtering and placeholder art', () => {
  const { api, content } = loadTemplate('photographer');
  const photos = [{ category: 'A' }, { category: 'B' }, { category: 'A' }, {}];
  assert.deepEqual([...api.categoriesOf(photos)], ['A', 'B']);
  assert.deepEqual([...api.visibleIndexes(photos, 'A')], [0, 2]);
  assert.deepEqual([...api.visibleIndexes(photos, '')], [0, 1, 2, 3]);
  assert.deepEqual([...api.visibleIndexes(photos, 'Z')], []);

  const first = content.gallery.photos[0];
  const decorative = api.renderArt(first, 'x', false);
  assert.match(decorative, /aria-hidden="true"/);
  assert.match(decorative, /id="x-sky"/);
  const labelled = api.renderArt(first, 'y', true);
  assert.match(labelled, /role="img"/);
  assert.ok(labelled.includes(`aria-label="${api.esc(first.alt)}"`));

  const img = api.renderArt({ src: 'photos/a.webp', width: 1600, height: 1067, alt: 'A "quoted" view' }, 'z', true);
  assert.equal(img, '<img class="art" src="photos/a.webp" alt="A &quot;quoted&quot; view" width="1600" height="1067" loading="lazy">');
  assert.match(api.renderArt({ ratio: 'portrait', scene: 'city' }, 'p', false), /viewBox="50 0 200 260"/);
});

test('photographer: a caption leaves out a missing place or year', () => {
  const { api, content } = loadTemplate('photographer');
  assert.equal(api.photoMeta({ location: 'Hunza', year: 2025 }), 'Hunza, 2025');
  assert.equal(api.photoMeta({ location: 'Hunza' }), 'Hunza');
  assert.equal(api.photoMeta({ year: 2025 }), '2025');
  assert.equal(api.photoMeta({}), '');
  const gallery = { ...content.gallery, photos: [{ title: 'Studio', category: 'Portraits', year: 2025, alt: 'A studio' }] };
  assert.match(api.renderMain({ ...content, gallery }), /<span class="photo-meta">2025<\/span>/);
});

test('photographer: screen readers hear the new photo when the lightbox moves on', () => {
  const { api, content } = loadTemplate('photographer');
  assert.match(api.renderMain(content), /<div aria-live="polite" aria-atomic="true">\s*<h3 id="lightbox-title" data-lightbox-title>[^<]*<\/h3>\s*<p data-lightbox-meta><\/p>\s*<\/div>/);
});

test('photographer: prices are shown in rupees', () => {
  const { api } = loadTemplate('photographer');
  assert.equal(api.formatPrice(25000, 'en-PK', 'PKR'), 'Rs 25,000');
  assert.equal(api.formatPrice(180000), 'Rs 180,000');
});

test('writer: dates, reading time and ordering', () => {
  const { api } = loadTemplate('writer');
  assert.equal(api.formatDate('2026-09-14', 'en-GB'), '14 September 2026');
  assert.equal(api.formatDate('2026-01-01', 'en-US'), 'January 1, 2026');
  assert.equal(api.formatDate('not a date'), 'not a date');
  assert.equal(api.readingMinutes(4200, 230), 19);
  assert.equal(api.readingMinutes(10), 1);
  assert.equal(api.readingMinutes(undefined), 1);
  const items = [{ date: '2024-01-01' }, { date: '2026-01-01' }, { date: '2025-01-01' }];
  assert.deepEqual([...api.newestFirst(items).map((i) => i.date)], ['2026-01-01', '2025-01-01', '2024-01-01']);
  assert.equal(items[0].date, '2024-01-01', 'original array untouched');
  assert.equal(api.langAttrs({ lang: 'ur', dir: 'rtl' }), ' lang="ur" dir="rtl"');
  assert.equal(api.langAttrs({ dir: 'sideways' }), '');
});

test('writer: the Urdu piece renders right to left', () => {
  const page = renderPage('writer');
  assert.match(page, /<h3 lang="ur" dir="rtl"><a href="https:\/\/example\.com\/karachi-baarish">/);
});

test('agency: plans switch between PKR and USD', () => {
  const { api, content } = loadTemplate('agency');
  assert.equal(api.formatMoney(240000, 'PKR', content.meta.currencies), 'Rs 240,000');
  assert.equal(api.formatMoney(950, 'USD', content.meta.currencies), '$950');
  const pkr = api.renderPlans(content, 'PKR');
  const usd = api.renderPlans(content, 'USD');
  assert.ok(pkr.includes('Rs 85,000') && !pkr.includes('$'));
  assert.ok(usd.includes('$350') && usd.includes('$99') && !usd.includes('Rs'));
  assert.equal(api.renderPlans(content), pkr, 'first currency is the default');
  assert.equal((pkr.match(/class="plan is-featured"/g) || []).length, 1);
});

test('agency: the currency toggle is a labelled radio group', () => {
  const page = renderPage('agency');
  assert.match(page, /<fieldset class="currency-toggle">\s*<legend>Prices in<\/legend>/);
  assert.equal((page.match(/type="radio"/g) || []).length, 2);
  assert.equal((page.match(/ checked/g) || []).length, 1);
});
