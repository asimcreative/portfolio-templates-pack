// html-validate (recommended preset, nothing relaxed) on the gallery and on
// every template after its content has been rendered into the page.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { HtmlValidate } from 'html-validate';
import { read, renderPage, templateDirs } from '../scripts/template-utils.mjs';

const validator = new HtmlValidate({ extends: ['html-validate:recommended'] });

async function problems(html, filename) {
  const report = await validator.validateString(html, filename);
  return report.results.flatMap((r) => r.messages.map((m) => `${m.line}:${m.column} ${m.ruleId}: ${m.message}`));
}

test('index.html (gallery) is valid HTML', async () => {
  assert.deepEqual(await problems(read('index.html'), 'index.html'), []);
});

for (const dir of templateDirs()) {
  test(`${dir}/index.html shell is valid HTML`, async () => {
    assert.deepEqual(await problems(read(`${dir}/index.html`), `${dir}/index.html`), []);
  });

  test(`${dir}: rendered page is valid HTML`, async () => {
    assert.deepEqual(await problems(renderPage(dir), `${dir}/index.html (rendered)`), []);
  });
}
