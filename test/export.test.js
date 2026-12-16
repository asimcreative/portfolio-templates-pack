// npm run export: each template comes out with its content already in the HTML.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { exportTemplates } from '../scripts/export-static.mjs';
import { loadTemplate, templateDirs } from '../scripts/template-utils.mjs';

test('exports every template with pre-rendered content and its assets', (t) => {
  const out = mkdtempSync(join(tmpdir(), 'ptp-export-'));
  t.after(() => rmSync(out, { recursive: true, force: true }));

  assert.deepEqual(exportTemplates([], out), templateDirs());
  for (const dir of templateDirs()) {
    for (const file of ['index.html', 'style.css', 'content.js', 'app.js']) assert.ok(existsSync(join(out, dir, file)), `${dir}/${file}`);
    const html = readFileSync(join(out, dir, 'index.html'), 'utf8');
    const { content } = loadTemplate(dir);
    assert.ok(!html.includes('<noscript>'), `${dir}: placeholder replaced`);
    assert.match(html, /<h1[ >]/, `${dir}: has its heading`);
    for (const item of content.nav) assert.ok(html.includes(`id="${item.href.slice(1)}"`), `${dir}: section ${item.href}`);
  }
});

test('exports only the templates asked for and rejects unknown names', (t) => {
  const out = mkdtempSync(join(tmpdir(), 'ptp-export-'));
  t.after(() => rmSync(out, { recursive: true, force: true }));

  assert.deepEqual(exportTemplates(['writer'], out), ['writer']);
  assert.ok(existsSync(join(out, 'writer', 'index.html')));
  assert.ok(!existsSync(join(out, 'agency')));
  assert.throws(() => exportTemplates(['nope'], out), /Unknown template: nope/);
});
