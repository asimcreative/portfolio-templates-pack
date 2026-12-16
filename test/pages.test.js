// Page basics for the gallery and every template: metadata, landmarks,
// skip link, theme support and accessibility rules in the stylesheets.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ids, metaContent, read, renderPage, tags, templateDirs, titleOf } from '../scripts/template-utils.mjs';

const BASE = 'https://asimcreative.github.io/portfolio-templates-pack/';

const pages = [
  { name: 'gallery', file: 'index.html', html: read('index.html'), url: BASE, skip: '#templates' },
  ...templateDirs().map((dir) => ({ name: dir, file: `${dir}/index.html`, html: renderPage(dir), url: `${BASE}${dir}/`, skip: '#main' }))
];

for (const page of pages) {
  const { html } = page;
  const all = tags(html);

  test(`${page.name}: document basics`, () => {
    assert.match(html, /^<!DOCTYPE html>\n<html lang="[a-z]{2}(-[A-Z]{2})?">/);
    assert.ok(all.some((t) => t.name === 'meta' && t.attrs.charset === 'utf-8'), 'utf-8');
    assert.equal(metaContent(html, 'viewport'), 'width=device-width, initial-scale=1');
    assert.ok(titleOf(html).length > 10, 'title');
    assert.ok((metaContent(html, 'description') || '').length > 70, 'description');
  });

  test(`${page.name}: canonical and social tags`, () => {
    const canonical = all.find((t) => t.name === 'link' && t.attrs.rel === 'canonical');
    assert.equal(canonical && canonical.attrs.href, page.url);
    assert.equal(metaContent(html, 'og:url'), page.url);
    for (const key of ['og:type', 'og:title', 'og:description', 'twitter:card']) assert.ok(metaContent(html, key), key);
    assert.equal(metaContent(html, 'color-scheme'), 'light dark');
    const themeColors = all.filter((t) => t.name === 'meta' && t.attrs.name === 'theme-color');
    assert.deepEqual(themeColors.map((t) => t.attrs.media), ['(prefers-color-scheme: light)', '(prefers-color-scheme: dark)']);
    assert.ok(all.some((t) => t.name === 'link' && t.attrs.rel === 'icon' && t.attrs.href.startsWith('data:image/svg+xml')), 'inline favicon');
  });

  test(`${page.name}: landmarks, one h1 and a working skip link`, () => {
    for (const landmark of ['header', 'main', 'footer']) assert.ok(all.some((t) => t.name === landmark), landmark);
    assert.equal(all.filter((t) => t.name === 'main').length, 1);
    assert.equal(all.filter((t) => t.name === 'h1').length, 1);
    const firstLink = all.find((t) => t.name === 'a');
    assert.equal(firstLink.attrs.class, 'skip-link');
    assert.equal(firstLink.attrs.href, page.skip);
    const target = all.find((t) => t.attrs.id === page.skip.slice(1));
    assert.ok(target, 'skip target exists');
    assert.equal(target.attrs.tabindex, '-1', 'skip target can take focus');
  });

  test(`${page.name}: scripts are deferred and there are no inline event handlers`, () => {
    for (const script of all.filter((t) => t.name === 'script' && t.attrs.src)) assert.ok('defer' in script.attrs, script.attrs.src);
    const handlers = all.flatMap((t) => Object.keys(t.attrs).filter((a) => /^on[a-z]+$/.test(a)).map((a) => `${t.name}[${a}]`));
    assert.deepEqual(handlers, []);
  });

  test(`${page.name}: theme toggle button and early theme script`, () => {
    const toggle = all.find((t) => 'data-theme-toggle' in t.attrs);
    assert.ok(toggle, 'toggle');
    assert.equal(toggle.name, 'button');
    assert.equal(toggle.attrs.type, 'button');
    assert.equal(toggle.attrs['aria-pressed'], 'false');
    const head = html.slice(0, html.indexOf('</head>'));
    assert.ok(head.indexOf('localStorage.getItem') < head.indexOf('rel="stylesheet"'), 'saved theme is applied before the stylesheet loads');
  });

  test(`${page.name}: images and SVGs reserve their size and have text alternatives`, () => {
    for (const img of all.filter((t) => t.name === 'img')) {
      assert.ok('alt' in img.attrs, 'img alt');
      assert.ok(img.attrs.width && img.attrs.height, 'img size');
    }
    for (const svg of all.filter((t) => t.name === 'svg')) {
      assert.ok(svg.attrs.width && svg.attrs.height && svg.attrs.viewbox, 'svg width, height and viewBox');
      assert.ok(svg.attrs['aria-hidden'] === 'true' || (svg.attrs.role === 'img' && svg.attrs['aria-label'] !== undefined), 'svg is hidden or labelled');
    }
    for (const frame of all.filter((t) => t.name === 'iframe')) assert.ok(frame.attrs.title, 'iframe title');
  });

  test(`${page.name}: external links open safely`, () => {
    for (const a of all.filter((t) => t.name === 'a' && t.attrs.target === '_blank')) assert.match(a.attrs.rel || '', /noopener/);
  });
}

test('gallery: lists every template and credits the author and repo', () => {
  const html = read('index.html');
  const hrefs = tags(html).filter((t) => t.name === 'a').map((t) => t.attrs.href);
  for (const dir of templateDirs()) {
    assert.ok(hrefs.includes(`${dir}/index.html`), `link to ${dir}`);
    assert.ok(tags(html).some((t) => t.name === 'iframe' && t.attrs.src === `${dir}/index.html`), `preview of ${dir}`);
  }
  assert.match(html, /Built by <a href="https:\/\/www\.asimsaleem\.dev">Asim Saleem<\/a>/);
  assert.ok(hrefs.includes('https://github.com/asimcreative/portfolio-templates-pack'));
  for (const frame of tags(html).filter((t) => t.name === 'iframe')) {
    assert.equal(frame.attrs.tabindex, '-1', 'previews stay out of the tab order');
    assert.equal(frame.attrs.loading, 'lazy');
  }
});

const stylesheets = ['assets/gallery.css', ...templateDirs().map((dir) => `${dir}/style.css`)];

for (const file of stylesheets) {
  const css = read(file);

  test(`${file}: light and dark themes`, () => {
    assert.match(css, /:root\s*\{[^}]*color-scheme: light/);
    assert.match(css, /:root\[data-theme="dark"\]\s*\{[^}]*color-scheme: dark/);
    assert.match(css, /@media \(prefers-color-scheme: dark\)\s*\{\s*:root:not\(\[data-theme="light"\]\)/);
  });

  test(`${file}: dark palettes in both places stay identical`, () => {
    const explicit = css.match(/:root\[data-theme="dark"\]\s*\{([^}]*)\}/)[1].replace(/\s+/g, ' ').trim();
    const system = css.match(/:root:not\(\[data-theme="light"\]\)\s*\{([^}]*)\}/)[1].replace(/\s+/g, ' ').trim();
    assert.equal(system, explicit);
  });

  test(`${file}: focus styles, reduced motion and smooth scrolling only when allowed`, () => {
    assert.match(css, /:focus-visible\s*\{[^}]*outline/);
    assert.match(css, /@media \(prefers-reduced-motion: reduce\)/);
    assert.match(css, /\.skip-link:focus\s*\{/);
    for (const match of css.matchAll(/scroll-behavior:\s*smooth/g)) {
      const before = css.slice(0, match.index);
      assert.ok(before.lastIndexOf('prefers-reduced-motion: no-preference') > before.lastIndexOf('}\n}'), 'smooth scroll is inside a no-preference block');
    }
  });

  test(`${file}: no fixed widths that overflow a 360px screen`, () => {
    for (const match of css.matchAll(/(?:^|[;{\s])(?:min-)?width:\s*(\d+)px/g)) {
      assert.ok(Number(match[1]) <= 320 || file === 'assets/gallery.css', `width ${match[1]}px`);
    }
  });
}

test('templates do not share styles or scripts, so a folder can be copied on its own', () => {
  for (const dir of templateDirs()) {
    const refs = tags(read(`${dir}/index.html`)).map((t) => t.attrs.src || (t.name === 'link' && t.attrs.rel === 'stylesheet' ? t.attrs.href : null)).filter(Boolean);
    assert.deepEqual(refs.sort(), ['app.js', 'content.js', 'style.css']);
  }
});
