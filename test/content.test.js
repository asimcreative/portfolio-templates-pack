// Every template keeps all of its text in content.js. These checks catch a
// missing or mistyped field before it turns into an empty section on the page.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadTemplate, metaContent, read, tags, templateDirs, titleOf } from '../scripts/template-utils.mjs';

const EXPECTED = ['agency', 'designer', 'developer', 'photographer', 'writer'];

/** Fields every content.js needs. "[]" means a non-empty array. */
const COMMON = ['meta.title', 'meta.description', 'meta.url', 'meta.storageKey', 'person.name', 'person.email', 'nav[]', 'contact.heading', 'footer.note'];

const REQUIRED = {
  developer: ['hero.headline', 'hero.intro', 'hero.ctas[]', 'hero.terminal[]', 'about.paragraphs[]', 'about.facts[]', 'skills.groups[]', 'projects.items[]', 'experience.items[]', 'contact.socials[]'],
  designer: ['hero.headline', 'hero.cta.href', 'work.items[]', 'services.items[]', 'process.steps[]', 'clients.names[]', 'testimonials.items[]'],
  photographer: ['meta.locale', 'meta.currency', 'hero.headline', 'hero.photo.alt', 'gallery.photos[]', 'about.paragraphs[]', 'about.portrait.alt', 'packages.items[]', 'contact.shootTypes[]'],
  writer: ['meta.locale', 'masthead.tagline', 'writing.items[]', 'books.items[]', 'services.items[]', 'publications.names[]', 'newsletter.subject'],
  agency: ['meta.currencies[]', 'hero.headline', 'hero.stats[]', 'services.items[]', 'work.items[]', 'team.members[]', 'pricing.plans[]', 'testimonials.items[]', 'faq.items[]', 'contact.services[]', 'contact.budgets[]']
};

/** Fields each item of a list must have. */
const ITEM_FIELDS = {
  developer: { 'projects.items': ['name', 'summary', 'stack', 'links'], 'experience.items': ['role', 'company', 'period', 'points'] },
  designer: { 'work.items': ['title', 'client', 'year', 'summary', 'tags', 'url'], 'testimonials.items': ['quote', 'name'] },
  photographer: { 'gallery.photos': ['title', 'category', 'location', 'year', 'alt'], 'packages.items': ['name', 'price', 'features'] },
  writer: { 'writing.items': ['title', 'publication', 'date', 'words', 'summary', 'url'], 'books.items': ['title', 'year', 'blurb'] },
  agency: { 'work.items': ['client', 'title', 'text', 'metric', 'url'], 'pricing.plans': ['name', 'prices', 'period', 'features'], 'faq.items': ['q', 'a'] }
};

function get(object, path) {
  return path.replace(/\[\]$/, '').split('.').reduce((value, key) => (value == null ? undefined : value[key]), object);
}

function isFilled(value) {
  if (typeof value === 'string') return value.trim() !== '';
  if (typeof value === 'number') return Number.isFinite(value);
  return value != null;
}

test('the five templates are present', () => {
  assert.deepEqual(templateDirs(), EXPECTED);
});

for (const dir of templateDirs()) {
  const { content } = loadTemplate(dir);

  test(`${dir}: content.js defines window.PORTFOLIO_CONTENT`, () => {
    assert.equal(typeof content, 'object');
    assert.ok(content);
  });

  test(`${dir}: required fields are filled in`, () => {
    const missing = [];
    for (const path of [...COMMON, ...(REQUIRED[dir] || [])]) {
      const value = get(content, path);
      if (path.endsWith('[]') ? !(Array.isArray(value) && value.length) : !isFilled(value)) missing.push(path);
    }
    assert.deepEqual(missing, []);
  });

  test(`${dir}: list items have their fields`, () => {
    const missing = [];
    for (const [path, fields] of Object.entries(ITEM_FIELDS[dir] || {})) {
      get(content, path).forEach((item, index) => {
        for (const field of fields) if (!isFilled(item[field])) missing.push(`${path}[${index}].${field}`);
      });
    }
    assert.deepEqual(missing, []);
  });

  test(`${dir}: placeholder contact details only`, () => {
    assert.match(content.person.email, /@example\.(com|org|net)$/);
    assert.doesNotMatch(JSON.stringify(content), /\b03\d{2}[\s-]?\d{7}\b|\+92\s?3\d{2}/, 'no real-looking phone numbers');
  });

  test(`${dir}: nav links point at in-page anchors`, () => {
    for (const item of content.nav) {
      assert.ok(item.label, 'nav label');
      assert.match(item.href, /^#[a-z][\w-]*$/);
    }
  });

  test(`${dir}: index.html meta matches content.js`, () => {
    const html = read(`${dir}/index.html`);
    assert.equal(titleOf(html), content.meta.title);
    assert.equal(metaContent(html, 'description'), content.meta.description);
    assert.equal(metaContent(html, 'og:title'), content.meta.title);
    assert.equal(metaContent(html, 'og:url'), content.meta.url);
    const canonical = tags(html).find((t) => t.name === 'link' && t.attrs.rel === 'canonical');
    assert.equal(canonical && canonical.attrs.href, content.meta.url);
    assert.equal(content.meta.url, `https://asimcreative.github.io/portfolio-templates-pack/${dir}/`);
    assert.ok(html.includes(`localStorage.getItem('${content.meta.storageKey}')`), 'theme script uses the same storage key');
  });

  test(`${dir}: title and description are a sensible length for search results`, () => {
    assert.ok(content.meta.title.length >= 20 && content.meta.title.length <= 90, `title is ${content.meta.title.length} chars`);
    assert.ok(content.meta.description.length >= 70 && content.meta.description.length <= 200, `description is ${content.meta.description.length} chars`);
  });
}

test('each template stores its theme under its own key', () => {
  const keys = templateDirs().map((dir) => loadTemplate(dir).content.meta.storageKey);
  assert.equal(new Set(keys).size, keys.length);
});

test('photographer: every photo is either a real image with a size or a known scene', () => {
  const { content } = loadTemplate('photographer');
  const scenes = ['mountains', 'sea', 'meadow', 'city', 'lights', 'desert', 'forest', 'portrait'];
  for (const photo of content.gallery.photos) {
    if (photo.src) assert.ok(photo.width && photo.height, `${photo.title}: give width and height`);
    else assert.ok(scenes.includes(photo.scene), `${photo.title}: unknown scene "${photo.scene}"`);
  }
});

test('writer: dates are real ISO dates and word counts are positive', () => {
  const { content } = loadTemplate('writer');
  for (const item of content.writing.items) {
    assert.match(item.date, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(!Number.isNaN(new Date(`${item.date}T00:00:00Z`).getTime()), item.date);
    assert.ok(item.words > 0);
  }
});

test('agency: every plan has a price in every currency', () => {
  const { content } = loadTemplate('agency');
  const codes = content.meta.currencies.map((c) => c.code);
  for (const plan of content.pricing.plans) {
    for (const code of codes) assert.equal(typeof plan.prices[code], 'number', `${plan.name} has no ${code} price`);
  }
});
