// Relative links must resolve, and nothing may be loaded from another host:
// no CDN, no web fonts, no analytics, no remote images.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, statSync } from 'node:fs';
import { join, posix } from 'node:path';
import { ids, isRemote, read, renderPage, root, tags, templateDirs } from '../scripts/template-utils.mjs';

const NON_NAVIGABLE = /^(mailto:|tel:|data:|javascript:)/i;

/** What a visitor gets for a file: rendered HTML for template pages, raw text otherwise. */
function pageHtml(file) {
  const dir = file.split('/')[0];
  return templateDirs().includes(dir) && file === `${dir}/index.html` ? renderPage(dir) : read(file);
}

const pages = ['index.html', ...templateDirs().map((dir) => `${dir}/index.html`)];

for (const page of pages) {
  const html = pageHtml(page);

  test(`${page}: every relative link, asset and #anchor resolves`, () => {
    const broken = [];
    for (const tag of tags(html)) {
      for (const attr of ['href', 'src']) {
        const value = tag.attrs[attr];
        if (value === undefined || NON_NAVIGABLE.test(value) || isRemote(value) || value === '#') continue;
        const [path, fragment] = value.split('#');
        const file = path === '' ? page : posix.normalize(posix.join(posix.dirname(page), path.endsWith('/') ? `${path}index.html` : path));
        if (file.startsWith('..')) { broken.push(`${value} leaves the repo`); continue; }
        if (!existsSync(join(root, file)) || !statSync(join(root, file)).isFile()) { broken.push(`${value} -> missing ${file}`); continue; }
        if (fragment && !ids(pageHtml(file)).includes(fragment)) broken.push(`${value} -> no #${fragment} in ${file}`);
      }
    }
    assert.deepEqual(broken, []);
  });

  test(`${page}: loads nothing from another host`, () => {
    const remote = [];
    const fetching = { script: ['src'], link: ['href'], img: ['src', 'srcset'], source: ['src', 'srcset'], iframe: ['src'], video: ['src', 'poster'], audio: ['src'], embed: ['src'], object: ['data'], use: ['href', 'xlink:href'], image: ['href', 'xlink:href'], form: ['action'] };
    for (const tag of tags(html)) {
      if (tag.name === 'link' && tag.attrs.rel === 'canonical') continue; // names the page's address, downloads nothing
      for (const attr of fetching[tag.name] || []) {
        const value = tag.attrs[attr];
        if (value && value.split(',').some((part) => isRemote(part.trim().split(/\s+/)[0]))) remote.push(`${tag.name}[${attr}]=${value}`);
      }
      if (tag.name === 'link' && /preconnect|dns-prefetch|prefetch|preload/.test(tag.attrs.rel || '')) remote.push(`link[rel=${tag.attrs.rel}]`);
    }
    assert.deepEqual(remote, []);
  });
}

const assets = [
  'assets/gallery.css', 'assets/gallery.js',
  ...templateDirs().flatMap((dir) => [`${dir}/style.css`, `${dir}/app.js`, `${dir}/content.js`])
];

for (const file of assets) {
  test(`${file}: no remote requests`, () => {
    const text = read(file);
    if (file.endsWith('.css')) {
      assert.deepEqual([...text.matchAll(/url\(\s*['"]?([^'")]+)/g)].map((m) => m[1]).filter(isRemote), []);
      assert.doesNotMatch(text, /@import/);
    } else {
      assert.doesNotMatch(text, /\bfetch\s*\(|XMLHttpRequest|sendBeacon|\bimport\s*\(|new\s+WebSocket|new\s+EventSource/);
    }
  });
}

test('templates only link out from anchors, never load remote assets from content.js', () => {
  for (const dir of templateDirs()) {
    const text = read(`${dir}/content.js`);
    for (const match of text.matchAll(/\b(src|image)\s*:\s*'([^']+)'/g)) assert.ok(!isRemote(match[2]), `${dir}: ${match[2]}`);
  }
});
