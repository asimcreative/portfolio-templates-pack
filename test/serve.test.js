// npm start: the preview server must not hand out dotfiles such as .git/config.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import { fileURLToPath } from 'node:url';

const script = fileURLToPath(new URL('../scripts/serve.mjs', import.meta.url));

function freePort() {
  return new Promise((resolve, reject) => {
    const probe = createServer();
    probe.once('error', reject);
    probe.listen(0, '127.0.0.1', () => {
      const { port } = probe.address();
      probe.close(() => resolve(port));
    });
  });
}

function started(child) {
  return new Promise((resolve, reject) => {
    child.once('error', reject);
    child.once('exit', (code) => reject(new Error(`server exited with code ${code}`)));
    child.stdout.on('data', (chunk) => {
      if (String(chunk).includes('running at')) resolve();
    });
  });
}

test('the preview server serves pages but answers 404 for dotfiles and dot folders', async (t) => {
  const port = await freePort();
  const child = spawn(process.execPath, [script], {
    env: { ...process.env, PORT: String(port), HOST: '127.0.0.1' },
    stdio: ['ignore', 'pipe', 'ignore'],
  });
  t.after(() => child.kill());
  await started(child);

  const get = (path) => fetch(`http://127.0.0.1:${port}${path}`);

  assert.equal((await get('/')).status, 200);
  assert.equal((await get('/developer/')).status, 200);
  for (const path of ['/.gitignore', '/.git/config', '/.github/workflows/ci.yml', '/developer/../.gitignore', '/%2egit/config']) {
    assert.equal((await get(path)).status, 404, path);
  }
});
