#!/usr/bin/env node
// Export pre-rendered copies of the templates.
//
//   npm run export                     all templates into ./export/
//   npm run export -- writer agency    only some templates
//   npm run export -- --out ../site    choose the output folder
//
// Each exported index.html already contains the rendered content, so the page
// is readable with JavaScript turned off and by crawlers that do not run
// scripts. content.js and app.js are still copied: with JavaScript on, the
// theme toggle, menu, lightbox, currency switch and forms work as usual.

import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { renderPage, root, templateDirs } from './template-utils.mjs';

export function exportTemplates(names, outDir) {
  const available = templateDirs();
  const chosen = names.length ? names : available;
  const unknown = chosen.filter((name) => !available.includes(name));
  if (unknown.length) throw new Error(`Unknown template: ${unknown.join(', ')}. Choose from: ${available.join(', ')}`);

  mkdirSync(outDir, { recursive: true });
  for (const name of chosen) {
    const target = join(outDir, name);
    cpSync(join(root, name), target, { recursive: true });
    writeFileSync(join(target, 'index.html'), renderPage(name));
  }
  return chosen;
}

const isCli = process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url;

if (isCli) {
  const args = process.argv.slice(2);
  let outDir = join(root, 'export');
  const names = [];
  for (let i = 0; i < args.length; i += 1) {
    if (args[i] === '--out') outDir = resolve(args[(i += 1)] || 'export');
    else names.push(args[i]);
  }
  try {
    const done = exportTemplates(names, outDir);
    console.log(`Exported ${done.length} template(s) to ${outDir}: ${done.join(', ')}`);
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
