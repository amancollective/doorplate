// Turns a checked Doorplate config into one finished HTML page.
// Runs the same way in Node (build.mjs) and in the browser (the editor).

import { resolveTheme } from './themes.js';
import { ICONS, ICON_LABELS, iconFor } from './icons.js';

export const VERSION = '1.0.0';
export const PROJECT_URL = 'https://github.com/amancollective/doorplate';

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (c) => ESC[c]);
}

export function initials(name) {
  const words = String(name || '').trim().split(/\s+/).filter(Boolean);
  if (!words.length) return '?';
  const letters = words.length === 1 ? [...words[0]].slice(0, 2) : [[...words[0]][0], [...words[words.length - 1]][0]];
  return letters.join('').toUpperCase();
}

function isExternal(url) {
  return /^https?:/i.test(url);
}

function linkAttrs(url) {
  const ext = isExternal(url) ? ' rel="noopener"' : '';
  return `href="${escapeHtml(url)}"${ext}`;
}

function faviconDataUrl(theme, name) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="${theme.accent}"/><text x="32" y="41" text-anchor="middle" font-family="Georgia,serif" font-size="26" fill="${theme.onAccent}">${escapeHtml(initials(name))}</text></svg>`;
  return 'data:image/svg+xml,' + encodeURIComponent(svg);
}

/**
 * Fonts can be linked as files (fontBase: "assets/fonts/") or embedded
 * (fontData: { fraunces, jakarta, mono } as base64 strings) so a downloaded
 * page works on its own. With neither, the page uses the device's own fonts.
 */
function fontFaces({ fontBase, fontData }) {
  const files = { fraunces: ['Fraunces', 'fraunces.woff2'], jakarta: ['Plus Jakarta Sans', 'plus-jakarta-sans.woff2'], mono: ['Geist Mono', 'geist-mono.woff2'] };
  return Object.entries(files)
    .map(([key, [family, file]]) => {
      let src = null;
      if (fontData && fontData[key]) src = `url(data:font/woff2;base64,${fontData[key]}) format("woff2")`;
      else if (fontBase) src = `url(${fontBase}${file}) format("woff2")`;
      return src ? `@font-face{font-family:"${family}";src:${src};font-weight:100 900;font-display:swap}` : '';
    })
    .join('');
}

function css(t) {
  return `
:root{--bg:${t.bg};--surface:${t.surface};--ink:${t.ink};--body:${t.body};--line:${t.line};--accent:${t.accent};--on-accent:${t.onAccent};--button:${t.button};--on-button:${t.onButton};
--fh:"Fraunces",Georgia,"Times New Roman",serif;--fb:"Plus Jakarta Sans",ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;--fm:"Geist Mono",ui-monospace,SFMono-Regular,Menlo,monospace}
*{box-sizing:border-box;margin:0;padding:0}
html{background:var(--bg);-webkit-text-size-adjust:100%}
body{min-height:100vh;background:var(--bg);color:var(--body);font:400 16px/1.55 var(--fb);-webkit-font-smoothing:antialiased;display:flex;justify-content:center;padding:clamp(20px,6vw,56px) 16px 40px}
a{color:inherit;text-decoration:none}
img{display:block;max-width:100%}
.page{width:100%;max-width:460px;display:flex;flex-direction:column;gap:14px}
.plate{position:relative;display:flex;align-items:center;gap:16px;padding:20px 30px;border-radius:22px;background:linear-gradient(135deg,var(--accent),color-mix(in srgb,var(--accent) 72%,#fff));color:var(--on-accent);box-shadow:inset 0 1px 0 rgba(255,255,255,.45),0 18px 40px -22px color-mix(in srgb,var(--ink) 55%,transparent)}
.plate::before,.plate::after{content:"";position:absolute;top:50%;width:8px;height:8px;margin-top:-4px;border-radius:50%;background:var(--on-accent);opacity:.55}
.plate::before{left:12px}.plate::after{right:12px}
.avatar{flex:none;width:64px;height:64px;border-radius:50%;overflow:hidden;display:grid;place-items:center;background:var(--ink);color:var(--bg);font:500 22px/1 var(--fh);border:3px solid color-mix(in srgb,#fff 65%,transparent)}
.avatar img{width:100%;height:100%;object-fit:cover}
.who{display:flex;flex-direction:column;gap:2px;min-width:0}
h1{font:400 clamp(22px,6vw,28px)/1.15 var(--fh);letter-spacing:-.02em;overflow-wrap:anywhere}
.tagline{font-size:14px;opacity:.85}
.socials{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;padding:2px 0}
.socials a{display:grid;place-items:center;width:42px;height:42px;border-radius:50%;color:var(--ink);background:var(--surface);border:1px solid var(--line);transition:transform .15s,border-color .15s}
.socials a:hover{transform:translateY(-2px);border-color:var(--accent)}
section{display:flex;flex-direction:column;gap:8px}
h2{font:500 12.5px/1.3 var(--fb);letter-spacing:.06em;text-transform:uppercase;color:var(--body);opacity:.8;padding:10px 4px 0}
.card{background:var(--surface);border:1px solid var(--line);border-radius:18px}
.link{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:12px;padding:15px 18px;color:var(--ink);transition:transform .15s,border-color .15s}
.link:hover{transform:translateY(-1px);border-color:var(--accent)}
.link b{font-weight:600;font-size:15.5px;display:block}
.link small{display:block;font-size:13px;color:var(--body);margin-top:1px}
.link svg{opacity:.55}
.featured{display:grid;grid-template-columns:auto minmax(0,1fr);gap:14px;padding:12px;align-items:center}
.featured.noimg{grid-template-columns:minmax(0,1fr)}
.thumb{width:84px;height:84px;border-radius:12px;object-fit:cover;background:color-mix(in srgb,var(--accent) 30%,var(--surface))}
.featured .lbl{font-size:12px;font-weight:600;color:var(--body)}
.featured b{display:block;color:var(--ink);font:400 19px/1.25 var(--fh);letter-spacing:-.01em}
.featured p{font-size:13.5px}
.row{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:8px;flex-wrap:wrap}
.price{font:500 14px/1 var(--fm);color:var(--ink)}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;padding:10px 18px;border-radius:999px;background:var(--button);color:var(--on-button);font-weight:600;font-size:14px;border:0;cursor:pointer;transition:transform .15s,opacity .15s}
.btn:hover{transform:translateY(-1px);opacity:.92}
.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.product{display:flex;flex-direction:column;gap:6px;padding:10px;color:var(--ink);transition:transform .15s,border-color .15s}
.product:hover{transform:translateY(-1px);border-color:var(--accent)}
.product img,.product .ph{width:100%;aspect-ratio:4/3;border-radius:10px;object-fit:cover;background:color-mix(in srgb,var(--accent) 25%,var(--surface))}
.product b{font-weight:600;font-size:14.5px;line-height:1.3}
.product small{font-size:12.5px;color:var(--body)}
.product .price{font-size:13px}
.signup{padding:16px;display:flex;flex-direction:column;gap:10px}
.signup b{color:var(--ink);font:400 18px/1.3 var(--fh)}
.signup p{font-size:13.5px}
.signup form{display:flex;gap:8px;flex-wrap:wrap}
.signup input{flex:1 1 180px;min-width:0;padding:11px 14px;border-radius:999px;border:1px solid var(--line);background:var(--bg);color:var(--ink);font:inherit;font-size:15px}
.signup input::placeholder{color:var(--body);opacity:.75}
.text{padding:16px 18px;font-size:15px;white-space:pre-line}
.text b{display:block;color:var(--ink);font:400 18px/1.3 var(--fh);margin-bottom:4px}
footer{display:flex;justify-content:center;padding-top:18px}
.credit{display:inline-flex;align-items:center;gap:7px;font-size:12.5px;color:var(--body);opacity:.8;padding:6px 12px;border-radius:999px}
.credit:hover{opacity:1;background:var(--surface)}
.credit svg{width:22px;height:auto}
:focus-visible{outline:2px solid var(--ink);outline-offset:3px;border-radius:12px}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
@media (prefers-reduced-motion:no-preference){.page>*{animation:rise .5s cubic-bezier(.2,.8,.2,1) both}${[1, 2, 3, 4, 5, 6, 7, 8].map((n) => `.page>*:nth-child(${n}){animation-delay:${(n - 1) * 45}ms}`).join('')}@keyframes rise{from{opacity:0;transform:translateY(8px)}}}
@media (prefers-reduced-motion:reduce){*{transition:none!important}}
`.trim();
}

const MARK = `<svg viewBox="0 0 100 56" aria-hidden="true" focusable="false"><rect x="1" y="1" width="98" height="54" rx="13" fill="currentColor" opacity=".9"/><circle cx="11" cy="28" r="4" fill="var(--bg)"/><circle cx="89" cy="28" r="4" fill="var(--bg)"/><circle cx="35" cy="28" r="14" fill="var(--accent)"/><rect x="55" y="15" width="26" height="10" rx="5" fill="var(--bg)"/><rect x="55" y="31" width="18" height="10" rx="5" fill="var(--bg)"/></svg>`;

function renderAvatar(config) {
  if (config.avatar) {
    return `<span class="avatar"><img src="${escapeHtml(config.avatar)}" alt="" width="64" height="64"></span>`;
  }
  return `<span class="avatar" aria-hidden="true">${escapeHtml(initials(config.name))}</span>`;
}

function renderSocials(socials) {
  if (!socials.length) return '';
  const items = socials
    .map((s) => {
      const icon = iconFor(s.url, s.icon);
      const label = s.label || ICON_LABELS[icon] || 'Link';
      return `<a ${linkAttrs(s.url)} aria-label="${escapeHtml(label)}" title="${escapeHtml(label)}">${ICONS[icon]}</a>`;
    })
    .join('');
  return `<nav class="socials" aria-label="Social links">${items}</nav>`;
}

function heading(title) {
  return title ? `<h2>${escapeHtml(title)}</h2>` : '';
}

const renderers = {
  featured(b) {
    const img = b.image ? `<img class="thumb" src="${escapeHtml(b.image)}" alt="" width="84" height="84" loading="lazy">` : '';
    return `<section aria-label="${escapeHtml(b.label || 'Featured')}"><article class="card featured${b.image ? '' : ' noimg'}">${img}<div>${b.label ? `<span class="lbl">${escapeHtml(b.label)}</span>` : ''}<b>${escapeHtml(b.title)}</b>${b.note ? `<p>${escapeHtml(b.note)}</p>` : ''}<div class="row">${b.price ? `<span class="price">${escapeHtml(b.price)}</span>` : '<span></span>'}<a class="btn" ${linkAttrs(b.url)}>${escapeHtml(b.button)}</a></div></div></article></section>`;
  },
  links(b) {
    const items = b.items
      .map((it) => `<a class="card link" ${linkAttrs(it.url)}><span><b>${escapeHtml(it.title)}</b>${it.note ? `<small>${escapeHtml(it.note)}</small>` : ''}</span>${ICONS.arrow}</a>`)
      .join('');
    return `<section>${heading(b.title)}${items}</section>`;
  },
  products(b) {
    const items = b.items
      .map((it) => {
        const img = it.image ? `<img src="${escapeHtml(it.image)}" alt="" loading="lazy">` : '<span class="ph" aria-hidden="true"></span>';
        return `<a class="card product" ${linkAttrs(it.url)}>${img}<b>${escapeHtml(it.title)}</b>${it.note ? `<small>${escapeHtml(it.note)}</small>` : ''}${it.price ? `<span class="price">${escapeHtml(it.price)}</span>` : ''}${it.button ? `<span class="sr">${escapeHtml(it.button)}</span>` : ''}</a>`;
      })
      .join('');
    return `<section>${heading(b.title)}<div class="grid">${items}</div></section>`;
  },
  signup(b) {
    const hidden = Object.entries(b.hidden)
      .map(([k, v]) => `<input type="hidden" name="${escapeHtml(k)}" value="${escapeHtml(v)}">`)
      .join('');
    return `<section><div class="card signup"><b>${escapeHtml(b.title)}</b>${b.note ? `<p>${escapeHtml(b.note)}</p>` : ''}<form action="${escapeHtml(b.action)}" method="${b.method}" target="_blank">${hidden}<label class="sr" for="dp-email">Email address</label><input id="dp-email" type="email" name="${escapeHtml(b.field)}" placeholder="you@example.com" autocomplete="email" required><button class="btn" type="submit">${escapeHtml(b.button)}</button></form></div></section>`;
  },
  text(b) {
    return `<section><div class="card text">${b.title ? `<b>${escapeHtml(b.title)}</b>` : ''}${escapeHtml(b.text)}</div></section>`;
  },
};

/**
 * Renders the page. `config` must come from validateConfig().
 * options.fontBase / options.fontData: see fontFaces().
 * options.configJson: when set, a copy of the settings is embedded so the
 * built-in editor can open this page later.
 */
export function renderPage(config, options = {}) {
  const t = resolveTheme(config.theme, config.accent);
  const s = config.site;
  const metaUrl = s.url ? `<link rel="canonical" href="${escapeHtml(s.url)}"><meta property="og:url" content="${escapeHtml(s.url)}">` : '';
  const ogImage = config.avatar && /^https?:/i.test(config.avatar) ? `<meta property="og:image" content="${escapeHtml(config.avatar)}">` : '';
  const blocks = config.blocks.map((b) => renderers[b.type](b)).join('\n');
  const credit = config.credit
    ? `<footer><a class="credit" href="${PROJECT_URL}" rel="noopener">${MARK}<span>Made with Doorplate</span></a></footer>`
    : '';
  const embedded = options.configJson
    ? `<script type="application/json" id="doorplate-config">${String(options.configJson).replace(/</g, '\\u003c')}</script>`
    : '';

  return `<!doctype html>
<html lang="${escapeHtml(s.language)}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escapeHtml(s.title)}</title>
<meta name="description" content="${escapeHtml(s.description)}">
<meta name="generator" content="Doorplate ${VERSION}">
<meta name="theme-color" content="${t.bg}">
<meta property="og:type" content="website">
<meta property="og:title" content="${escapeHtml(s.title)}">
<meta property="og:description" content="${escapeHtml(s.description)}">
${ogImage}${metaUrl}
<meta name="twitter:card" content="summary">
<link rel="icon" href="${faviconDataUrl(t, config.name)}">
<style>${fontFaces(options)}${css(t)}</style>
</head>
<body>
<main class="page">
<header class="plate">${renderAvatar(config)}<div class="who"><h1>${escapeHtml(config.name)}</h1>${config.tagline ? `<p class="tagline">${escapeHtml(config.tagline)}</p>` : ''}</div></header>
${renderSocials(config.socials)}
${blocks}
${credit}
</main>
${embedded}
</body>
</html>
`;
}
