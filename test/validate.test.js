import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { validateConfig, safeUrl, tidyUrl } from '../src/validate.js';

const sample = () => JSON.parse(readFileSync(new URL('../doorplate.json', import.meta.url), 'utf8'));

test('the shipped example settings are valid', () => {
  const r = validateConfig(sample());
  assert.equal(r.ok, true, r.errors.join('\n'));
  assert.equal(r.config.theme, 'coral');
  assert.equal(r.config.socials[2].url, 'mailto:hello@example.com');
});

test('the full example is valid', () => {
  const raw = JSON.parse(readFileSync(new URL('../examples/full.json', import.meta.url), 'utf8'));
  const r = validateConfig(raw);
  assert.equal(r.ok, true, r.errors.join('\n'));
  assert.deepEqual(r.config.blocks.map((b) => b.type), ['featured', 'products', 'links', 'signup', 'text']);
});

test('a missing name gives a plain message naming the field', () => {
  const raw = sample();
  delete raw.name;
  const r = validateConfig(raw);
  assert.equal(r.ok, false);
  assert.match(r.errors[0], /^name: add your name/);
});

test('unknown theme and block type are named', () => {
  const r = validateConfig({ name: 'A', theme: 'neon', blocks: [{ type: 'carousel' }] });
  assert.ok(r.errors.some((e) => e.startsWith('theme: pick one of: coral, plum, sage, iris')));
  assert.ok(r.errors.some((e) => e.startsWith('blocks[0].type:')));
});

test('an empty page is refused', () => {
  const r = validateConfig({ name: 'A' });
  assert.equal(r.ok, false);
  assert.match(r.errors[0], /add at least one block/);
});

test('unsafe links are refused', () => {
  for (const bad of ['javascript:alert(1)', ' JavaScript:alert(1)', 'java\nscript:alert(1)', 'data:text/html,<b>x', 'vbscript:x', '//evil.example', 'ftp://x.example']) {
    assert.equal(safeUrl(bad, { allowRelative: true }), null, bad);
  }
  const r = validateConfig({ name: 'A', blocks: [{ type: 'links', items: [{ title: 'x', url: 'javascript:alert(1)' }] }] });
  assert.match(r.errors[0], /^blocks\[0\]\.items\[0\]\.url: .*isn't a link I can use/);
});

test('safe links pass', () => {
  assert.equal(safeUrl('https://example.com/a?b=1'), 'https://example.com/a?b=1');
  assert.equal(safeUrl('mailto:a@b.co'), 'mailto:a@b.co');
  assert.equal(safeUrl('tel:+15551234'), 'tel:+15551234');
  assert.equal(safeUrl('files/guide.pdf', { allowRelative: true }), 'files/guide.pdf');
  assert.equal(safeUrl('files/guide.pdf'), null);
});

test('embedded pictures: raster yes, svg and html no', () => {
  assert.ok(safeUrl('data:image/png;base64,iVBORw0KGgo=', { allowDataImage: true }));
  assert.equal(safeUrl('data:image/svg+xml;base64,PHN2Zz4=', { allowDataImage: true }), null);
  assert.equal(safeUrl('data:image/png;base64,iVBORw0KGgo=', {}), null);
});

test('friendly shorthand is tidied', () => {
  assert.equal(tidyUrl('hello@juno.com'), 'mailto:hello@juno.com');
  assert.equal(tidyUrl('juno.com'), 'https://juno.com');
  assert.equal(tidyUrl('www.juno.com/shop'), 'https://www.juno.com/shop');
  assert.equal(tidyUrl('images/mug.jpg'), 'images/mug.jpg');
});

test('accent must be a colour code; credit and editor default on', () => {
  const base = { name: 'A', socials: ['https://x.com/a'] };
  assert.match(validateConfig({ ...base, accent: 'orange' }).errors[0], /^accent:/);
  const ok = validateConfig({ ...base, accent: '#abc' });
  assert.equal(ok.config.accent, '#abc');
  assert.equal(ok.config.credit, true);
  assert.equal(ok.config.editor, true);
  assert.equal(validateConfig({ ...base, credit: false }).config.credit, false);
});

test('signup needs an https form address', () => {
  const r = validateConfig({ name: 'A', blocks: [{ type: 'signup', action: 'not a url' }] });
  assert.match(r.errors[0], /^blocks\[0\]\.action:/);
});
