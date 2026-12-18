import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { validateConfig } from '../src/validate.js';
import { renderPage, escapeHtml, initials } from '../src/render.js';
import { THEMES, contrast } from '../src/themes.js';
import { iconFor } from '../src/icons.js';

const full = () => validateConfig(JSON.parse(readFileSync(new URL('../examples/full.json', import.meta.url), 'utf8'))).config;

test('page has the essentials', () => {
  const html = renderPage(full(), { fontBase: 'assets/fonts/' });
  assert.match(html, /^<!doctype html>/);
  assert.match(html, /<html lang="en">/);
  assert.match(html, /<title>Juno Park · Ceramics<\/title>/);
  assert.match(html, /<meta name="description" content="Small-batch ceramics, classes and glaze guides.">/);
  assert.match(html, /<h1>Juno Park<\/h1>/);
  assert.match(html, /href="https:\/\/example.com\/mug-set" rel="noopener"/);
  assert.match(html, /url\(assets\/fonts\/fraunces.woff2\)/);
  assert.match(html, /aria-label="Instagram"/);
  assert.match(html, /aria-label="TikTok"/);
  assert.match(html, /<form action="https:\/\/buttondown.com\/api\/emails\/embed-subscribe\/example" method="post"/);
  assert.match(html, /Made with Doorplate/);
});

test('text is escaped, so settings cannot inject code', () => {
  const { config } = validateConfig({
    name: '<script>alert(1)</script>',
    tagline: '"quoted" & <b>bold</b>',
    blocks: [{ type: 'links', items: [{ title: '<img src=x onerror=alert(1)>', url: 'https://example.com/?a="x"' }] }],
  });
  const html = renderPage(config);
  assert.ok(!html.includes('<script>alert(1)'));
  assert.ok(!html.includes('<img src=x'));
  assert.ok(html.includes('&lt;script&gt;alert(1)&lt;/script&gt;'));
  assert.ok(html.includes('href="https://example.com/?a=&quot;x&quot;"'));
});

test('embedded settings cannot close the script tag', () => {
  const { config } = validateConfig({ name: 'A', socials: ['https://x.com/a'] });
  const html = renderPage(config, { configJson: JSON.stringify({ name: '</script><script>alert(1)</script>' }) });
  assert.equal(html.match(/<\/script>/g).length, 1);
});

test('credit can be switched off', () => {
  const { config } = validateConfig({ name: 'A', socials: ['https://x.com/a'], credit: false });
  assert.ok(!renderPage(config).includes('Made with Doorplate'));
});

test('fonts can be packed inside the page', () => {
  const { config } = validateConfig({ name: 'A', socials: ['https://x.com/a'] });
  const html = renderPage(config, { fontData: { fraunces: 'AAAA' } });
  assert.match(html, /url\(data:font\/woff2;base64,AAAA\)/);
});

test('every theme has readable text', () => {
  for (const [name, t] of Object.entries(THEMES)) {
    assert.ok(contrast(t.ink, t.bg) >= 7, `${name}: ink on page`);
    assert.ok(contrast(t.ink, t.surface) >= 7, `${name}: ink on cards`);
    assert.ok(contrast(t.body, t.surface) >= 4.5, `${name}: secondary text on cards`);
    assert.ok(contrast(t.onAccent, t.accent) >= 4.5, `${name}: text on the plate`);
    assert.ok(contrast(t.onButton, t.button) >= 4.5, `${name}: button text`);
  }
});

test('a custom accent picks readable plate text', () => {
  const { config } = validateConfig({ name: 'A', socials: ['https://x.com/a'], accent: '#1A237E' });
  assert.match(renderPage(config), /--on-accent:#FFFFFF/);
});

test('helpers', () => {
  assert.equal(escapeHtml(`<a href="x">'&'</a>`), '&lt;a href=&quot;x&quot;&gt;&#39;&amp;&#39;&lt;/a&gt;');
  assert.equal(initials('Juno Park'), 'JP');
  assert.equal(initials('madonna'), 'MA');
  assert.equal(initials('Ana María de la Cruz'), 'AC');
  assert.equal(iconFor('https://www.instagram.com/x'), 'instagram');
  assert.equal(iconFor('https://m.youtube.com/@x'), 'youtube');
  assert.equal(iconFor('https://notinstagram.com'), 'website');
  assert.equal(iconFor('mailto:a@b.co'), 'email');
  assert.equal(iconFor('https://example.com', 'github'), 'github');
});
