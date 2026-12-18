import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, writeFile, readFile, mkdir, access, cp } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { build, BuildError } from '../build.mjs';

const ROOT = new URL('..', import.meta.url).pathname;

async function project(config, files = {}) {
  const dir = await mkdtemp(join(tmpdir(), 'doorplate-'));
  await writeFile(join(dir, 'doorplate.json'), typeof config === 'string' ? config : JSON.stringify(config));
  for (const [name, body] of Object.entries(files)) {
    await mkdir(join(dir, name, '..'), { recursive: true });
    await writeFile(join(dir, name), body);
  }
  return dir;
}

test('builds the shipped example into dist/ with pictures, fonts and the editor', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'doorplate-'));
  await cp(join(ROOT, 'doorplate.json'), join(dir, 'doorplate.json'));
  await cp(join(ROOT, 'images'), join(dir, 'images'), { recursive: true });
  await build({ cwd: dir, quiet: true });
  const html = await readFile(join(dir, 'dist', 'index.html'), 'utf8');
  assert.match(html, /<h1>Juno Park<\/h1>/);
  for (const f of ['images/mug-set.svg', 'assets/fonts/fraunces.woff2', 'editor/index.html', 'editor/editor.js', 'editor/lib/render.js', 'doorplate.json']) {
    await access(join(dir, 'dist', f));
  }
});

test('no editor when switched off', async () => {
  const dir = await project({ name: 'A', socials: ['https://x.com/a'], editor: false });
  await build({ cwd: dir, quiet: true });
  await assert.rejects(access(join(dir, 'dist', 'editor')));
});

test('broken JSON points at the line', async () => {
  const dir = await project('{\n  "name": "A",\n  "socials": ["https://x.com/a"],\n}\n');
  await assert.rejects(build({ cwd: dir, quiet: true }), (e) => e instanceof BuildError && /near line 4/.test(e.message));
});

test('a missing picture file is named', async () => {
  const dir = await project({ name: 'A', avatar: 'me.jpg', socials: ['https://x.com/a'] });
  await assert.rejects(build({ cwd: dir, quiet: true }), /couldn't find the file "me.jpg"/);
});

test('files outside the folder are refused', async () => {
  const dir = await project({ name: 'A', avatar: '../secret.png', socials: ['https://x.com/a'] });
  await assert.rejects(build({ cwd: dir, quiet: true }), /points outside this folder/);
});

test('local downloads linked from the page are copied', async () => {
  const dir = await project(
    { name: 'A', blocks: [{ type: 'links', items: [{ title: 'Guide', url: 'files/guide.pdf' }] }] },
    { 'files/guide.pdf': '%PDF-1.4' },
  );
  await build({ cwd: dir, quiet: true });
  assert.equal(await readFile(join(dir, 'dist', 'files', 'guide.pdf'), 'utf8'), '%PDF-1.4');
});
