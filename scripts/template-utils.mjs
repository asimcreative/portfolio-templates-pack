// Helpers shared by the tests and the static export.
// Each template is a folder with index.html, content.js and app.js. The two
// scripts are plain browser scripts, so they are run here in a small sandbox
// with a fake "window" and no document: app.js then only exposes its pure
// render functions on window.PortfolioTemplate instead of touching the DOM.

import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

export const root = fileURLToPath(new URL('..', import.meta.url));

export function read(relativePath) {
  return readFileSync(join(root, relativePath), 'utf8');
}

/** Template folders: any top-level folder with index.html, content.js and app.js. */
export function templateDirs() {
  return readdirSync(root)
    .filter((name) => !name.startsWith('.') && name !== 'node_modules')
    .filter((name) => statSync(join(root, name)).isDirectory())
    .filter((name) => ['index.html', 'content.js', 'app.js'].every((file) => existsSync(join(root, name, file))))
    .sort();
}

/**
 * Run a template's content.js and app.js in a sandbox.
 * `edit` may change the content before anything is rendered (used to test escaping).
 * Returns { content, api } where api is window.PortfolioTemplate.
 */
export function loadTemplate(dir, edit) {
  const sandbox = {};
  sandbox.window = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(read(`${dir}/content.js`), sandbox, { filename: `${dir}/content.js` });
  if (edit) edit(sandbox.PORTFOLIO_CONTENT);
  vm.runInContext(read(`${dir}/app.js`), sandbox, { filename: `${dir}/app.js` });
  return { content: sandbox.PORTFOLIO_CONTENT, api: sandbox.PortfolioTemplate };
}

const SLOT_RE = /(<([a-z][a-z0-9]*)\b[^>]*\bdata-slot="([^"]+)"[^>]*>)[\s\S]*?(<\/\2>)/g;

/** Names of the [data-slot] elements in a page shell, in document order. */
export function slotNames(html) {
  return [...html.matchAll(SLOT_RE)].map((match) => match[3]);
}

/** The template's index.html with every [data-slot] filled, i.e. what visitors see once app.js has run. */
export function renderPage(dir, loaded = loadTemplate(dir)) {
  const { content, api } = loaded;
  return read(`${dir}/index.html`).replace(SLOT_RE, (whole, open, tag, name, close) => {
    const render = api.slots[name];
    if (!render) throw new Error(`${dir}: no renderer for data-slot="${name}"`);
    return `${open}${render(content)}${close}`;
  });
}

/* ---------- tiny HTML scanner (the pages are well-formed; html-validate checks that) ---------- */

export function stripNonMarkup(html) {
  return html
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/(<script\b[^>]*>)[\s\S]*?(<\/script>)/gi, '$1$2')
    .replace(/(<style\b[^>]*>)[\s\S]*?(<\/style>)/gi, '$1$2');
}

const TAG_RE = /<([a-zA-Z][\w:-]*)(\s[^<>]*?)?\/?>/g;
const ATTR_RE = /([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;

export function tags(html) {
  const out = [];
  for (const match of stripNonMarkup(html).matchAll(TAG_RE)) {
    const attrs = {};
    for (const a of (match[2] || '').matchAll(ATTR_RE)) attrs[a[1].toLowerCase()] = a[2] ?? a[3] ?? a[4] ?? '';
    out.push({ name: match[1].toLowerCase(), attrs });
  }
  return out;
}

export function ids(html) {
  return tags(html).map((tag) => tag.attrs.id).filter(Boolean);
}

export function metaContent(html, key) {
  const tag = tags(html).find((t) => t.name === 'meta' && (t.attrs.name === key || t.attrs.property === key));
  return tag ? tag.attrs.content : undefined;
}

export function decodeEntities(text) {
  return text
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&middot;/g, '·');
}

export function titleOf(html) {
  const match = html.match(/<title>([\s\S]*?)<\/title>/i);
  return match ? decodeEntities(match[1].trim()) : null;
}

/** True for URLs that would make the browser contact another host. */
export function isRemote(url) {
  return /^(?:[a-z][a-z\d+.-]*:)?\/\//i.test(String(url).trim());
}
