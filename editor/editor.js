// Doorplate editor. Everything runs in this browser tab; nothing is uploaded.
import { validateConfig } from './lib/validate.js';
import { renderPage } from './lib/render.js';
import { THEMES } from './lib/themes.js';

const DRAFT_KEY = 'doorplate-draft-v1';
const STARTER = {
  name: 'Your name',
  tagline: 'One line about what you do',
  avatar: '',
  theme: 'coral',
  socials: ['https://instagram.com/yourname'],
  blocks: [{ type: 'links', items: [{ title: 'My website', url: 'https://example.com' }] }],
  site: { title: '', description: '', url: '' },
  credit: true,
  editor: true,
};

const BLOCK_INFO = {
  featured: { name: 'Featured item', help: 'One thing you most want people to see, with a picture, price and button.' },
  links: { name: 'Links', help: 'A list of buttons that open other pages.' },
  products: { name: 'Products', help: 'Things you sell, shown as picture cards. Point each one at your checkout link.' },
  signup: { name: 'Email signup', help: 'A box where visitors leave their email. Paste the form address from your email service.' },
  text: { name: 'Text', help: 'A short paragraph, like a bio.' },
};

const NEW_BLOCK = {
  featured: () => ({ type: 'featured', label: 'New', title: 'Something worth a look', price: '', image: '', button: 'Open', url: 'https://' }),
  links: () => ({ type: 'links', title: '', items: [{ title: 'New link', url: 'https://' }] }),
  products: () => ({ type: 'products', title: 'Shop', items: [{ title: 'Product', price: '', image: '', url: 'https://' }] }),
  signup: () => ({ type: 'signup', title: 'Get updates by email', note: '', action: '', field: 'email', button: 'Subscribe' }),
  text: () => ({ type: 'text', title: 'About', text: '' }),
};

let state = structuredClone(STARTER);
const form = document.getElementById('form');
const frame = document.getElementById('frame');
const statusEl = document.getElementById('status');

// ---------- tiny DOM helper ----------
function h(tag, props = {}, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v === undefined || v === null || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'class') el.className = v;
    else if (k === 'value') el.value = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const c of children.flat()) if (c !== null && c !== undefined && c !== false) el.append(c.nodeType ? c : document.createTextNode(c));
  return el;
}

/** A text field bound to obj[key]. */
function field(label, obj, key, { help, type = 'text', placeholder, multiline } = {}) {
  const input = multiline
    ? h('textarea', { placeholder, oninput: (e) => change(obj, key, e.target.value) })
    : h('input', { type, placeholder, oninput: (e) => change(obj, key, e.target.value) });
  input.value = obj[key] ?? '';
  return h('label', {}, h('span', {}, label, help ? h('small', {}, ' ' + help) : null), input);
}

/** A picture field: paste a link or pick a photo from the device. */
function picture(label, obj, key, maxSide) {
  const thumb = h('img', { alt: '' });
  const input = h('input', { type: 'text', placeholder: 'images/photo.jpg or https://…' });
  const sync = () => {
    const v = obj[key] || '';
    thumb.hidden = !v;
    if (v) thumb.src = /^(https?:|data:)/i.test(v) ? v : new URL(v, new URL('../', location.href)).href;
    input.value = v.startsWith('data:') ? '(picture from your device)' : v;
  };
  input.addEventListener('input', (e) => {
    change(obj, key, e.target.value);
    thumb.hidden = !e.target.value;
    if (e.target.value) thumb.src = /^(https?:|data:)/i.test(e.target.value) ? e.target.value : new URL(e.target.value, new URL('../', location.href)).href;
  });
  const pick = h('input', {
    type: 'file',
    accept: 'image/*',
    onchange: async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      obj[key] = await shrink(file, maxSide);
      sync();
      update();
    },
  });
  sync();
  return h('div', { class: 'pic' }, thumb, h('label', {}, label, input), h('span', { class: 'filebtn' }, 'Choose photo', pick));
}

function change(obj, key, value) {
  obj[key] = value;
  update();
}

function smallBtn(text, onclick, { label, disabled, danger } = {}) {
  return h('button', { type: 'button', class: 'icon' + (danger ? ' danger' : ''), 'aria-label': label || text, title: label || text, disabled, onclick }, text);
}

function move(list, i, d) {
  const j = i + d;
  if (j < 0 || j >= list.length) return;
  [list[i], list[j]] = [list[j], list[i]];
  draw();
}

// ---------- form ----------
function draw() {
  const scroll = window.scrollY;
  form.replaceChildren(profile(), look(), socials(), blocks(), settings());
  window.scrollTo(0, scroll);
  update();
}

function profile() {
  return h('fieldset', {}, h('legend', {}, 'You'), field('Name', state, 'name'), field('One line about you', state, 'tagline'), picture('Profile photo', state, 'avatar', 400));
}

function look() {
  const wrap = h('div', { class: 'themes', role: 'group', 'aria-label': 'Theme' });
  for (const [key, t] of Object.entries(THEMES)) {
    wrap.append(
      h('button', { type: 'button', class: 'theme', 'aria-pressed': String(state.theme === key), onclick: () => { state.theme = key; draw(); } }, h('i', { style: `background:linear-gradient(135deg,${t.bg} 50%,${t.accent} 50%)` }), t.label),
    );
  }
  const accent = h('input', { type: 'color', value: state.accent || THEMES[state.theme]?.accent || '#FF9B71', oninput: (e) => change(state, 'accent', e.target.value) });
  const reset = smallBtn('Use theme colour', () => { delete state.accent; draw(); });
  return h('fieldset', {}, h('legend', {}, 'Look'), wrap, h('div', { class: 'row' }, h('label', { class: 'check' }, accent, 'Plate colour'), reset));
}

function socials() {
  const list = state.socials || (state.socials = []);
  const rows = list.map((s, i) =>
    h('div', { class: 'row' },
      h('label', {}, `Link ${i + 1}`, h('input', { type: 'text', value: typeof s === 'string' ? s : s.url || '', placeholder: 'https://instagram.com/you or you@email.com', oninput: (e) => { list[i] = e.target.value; update(); } })),
      smallBtn('↑', () => move(list, i, -1), { label: 'Move up', disabled: i === 0 }),
      smallBtn('↓', () => move(list, i, 1), { label: 'Move down', disabled: i === list.length - 1 }),
      smallBtn('✕', () => { list.splice(i, 1); draw(); }, { label: 'Remove', danger: true })));
  return h('fieldset', {}, h('legend', {}, 'Social icons'), h('p', { class: 'sub' }, 'Paste your profile links. The right icon appears on its own.'), rows, h('div', {}, h('button', { type: 'button', class: 'ghost small', onclick: () => { list.push('https://'); draw(); } }, '+ Add a social link')));
}

function blocks() {
  const list = state.blocks || (state.blocks = []);
  const cards = list.map((b, i) => {
    const info = BLOCK_INFO[b.type] || { name: b.type };
    return h('div', { class: 'block' },
      h('div', { class: 'block-head' }, h('b', {}, info.name),
        smallBtn('↑', () => move(list, i, -1), { label: 'Move block up', disabled: i === 0 }),
        smallBtn('↓', () => move(list, i, 1), { label: 'Move block down', disabled: i === list.length - 1 }),
        smallBtn('Remove', () => { list.splice(i, 1); draw(); }, { danger: true })),
      info.help ? h('p', { class: 'sub' }, info.help) : null,
      ...blockFields(b));
  });
  const adders = Object.entries(BLOCK_INFO).map(([type, info]) => h('button', { type: 'button', class: 'ghost small', onclick: () => { list.push(NEW_BLOCK[type]()); draw(); } }, '+ ' + info.name));
  return h('fieldset', {}, h('legend', {}, 'Blocks'), h('p', { class: 'sub' }, 'They show on your page in this order.'), cards, h('div', { class: 'adders' }, adders));
}

function blockFields(b) {
  switch (b.type) {
    case 'featured':
      return [
        h('div', { class: 'two' }, field('Small label', b, 'label', { placeholder: 'New drop' }), field('Price', b, 'price', { placeholder: '$48' })),
        field('Title', b, 'title'),
        field('Short note', b, 'note'),
        picture('Picture', b, 'image', 800),
        h('div', { class: 'two' }, field('Button text', b, 'button'), field('Button link', b, 'url', { placeholder: 'https://' })),
      ];
    case 'links':
    case 'products':
      return [field('Heading', b, 'title', { help: '(optional)' }), ...items(b), h('div', {}, h('button', { type: 'button', class: 'ghost small', onclick: () => { b.items.push(b.type === 'links' ? { title: 'New link', url: 'https://' } : { title: 'Product', price: '', image: '', url: 'https://' }); draw(); } }, b.type === 'links' ? '+ Add a link' : '+ Add a product'))];
    case 'signup':
      return [
        field('Heading', b, 'title'),
        field('Short note', b, 'note'),
        field('Form address', b, 'action', { help: 'from your email service, e.g. Buttondown, Kit or Mailchimp', placeholder: 'https://' }),
        h('div', { class: 'two' }, field('Email field name', b, 'field', { help: 'usually "email"' }), field('Button text', b, 'button')),
      ];
    case 'text':
      return [field('Heading', b, 'title', { help: '(optional)' }), field('Text', b, 'text', { multiline: true })];
    default:
      return [];
  }
}

function items(b) {
  b.items = b.items || [];
  return b.items.map((it, j) =>
    h('div', { class: 'item' },
      h('div', { class: 'item-head' }, h('span', {}, `${b.type === 'links' ? 'Link' : 'Product'} ${j + 1}`),
        smallBtn('↑', () => move(b.items, j, -1), { label: 'Move up', disabled: j === 0 }),
        smallBtn('↓', () => move(b.items, j, 1), { label: 'Move down', disabled: j === b.items.length - 1 }),
        smallBtn('✕', () => { b.items.splice(j, 1); draw(); }, { label: 'Remove', danger: true })),
      h('div', { class: 'two' }, field('Title', it, 'title'), b.type === 'products' ? field('Price', it, 'price', { placeholder: '$12' }) : field('Small note', it, 'note', { help: '(optional)' })),
      b.type === 'products' ? picture('Picture', it, 'image', 800) : null,
      field('Link', it, 'url', { placeholder: 'https://' })));
}

function settings() {
  const site = state.site || (state.site = {});
  const credit = h('input', { type: 'checkbox', onchange: (e) => change(state, 'credit', e.target.checked) });
  credit.checked = state.credit !== false;
  return h('fieldset', {}, h('legend', {}, 'Page details'),
    field('Browser tab title', site, 'title', { help: '(defaults to your name)' }),
    field('Description for search and sharing', site, 'description', { help: '(defaults to your one line)' }),
    field('Your page address', site, 'url', { help: '(once it is live)', placeholder: 'https://' }),
    h('label', { class: 'check' }, credit, 'Show a small "Made with Doorplate" link at the bottom'));
}

// ---------- preview ----------
let pending = 0;
function update() {
  cancelAnimationFrame(pending);
  pending = requestAnimationFrame(() => {
    const { ok, errors, config } = validateConfig(state);
    localStorage.setItem(DRAFT_KEY, JSON.stringify(state));
    if (!ok) {
      statusEl.className = 'status bad';
      statusEl.replaceChildren('A few things to fix:', h('ul', {}, errors.map((e) => h('li', {}, e))));
      return;
    }
    statusEl.className = 'status ok';
    statusEl.textContent = 'Looks good. Your draft is kept in this browser.';
    const html = renderPage(config, { fontBase: 'assets/fonts/' }).replace('<head>', '<head><base href="../" target="_blank">');
    frame.srcdoc = html;
  });
}

// ---------- files ----------
function download(name, text, type) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = h('a', { href: url, download: name });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function toBase64(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(url);
  const blob = await res.blob();
  return new Promise((ok) => {
    const r = new FileReader();
    r.onload = () => ok(r.result);
    r.readAsDataURL(blob);
  });
}

/** Makes a page that works on its own: fonts and pictures are packed inside it. */
async function standalonePage() {
  const copy = structuredClone(state);
  const missing = [];
  const pack = async (obj, key) => {
    const v = obj[key];
    if (!v || /^(https?:|data:)/i.test(v)) return;
    try {
      const data = await toBase64(new URL(v, new URL('../', location.href)).href);
      if (/^data:image\/(png|jpe?g|gif|webp);base64,/i.test(data)) obj[key] = data;
      else if (/^data:image\/svg/i.test(data)) obj[key] = await svgToPng(data);
      else missing.push(v);
    } catch {
      missing.push(v);
    }
  };
  await pack(copy, 'avatar');
  for (const b of copy.blocks || []) {
    await pack(b, 'image');
    for (const it of b.items || []) await pack(it, 'image');
  }
  const { ok, errors, config } = validateConfig(copy);
  if (!ok) throw new Error(errors.join('\n'));
  const fontData = {};
  for (const [key, file] of [['fraunces', 'fraunces.woff2'], ['jakarta', 'plus-jakarta-sans.woff2'], ['mono', 'geist-mono.woff2']]) {
    try {
      fontData[key] = (await toBase64(`../assets/fonts/${file}`)).split(',')[1];
    } catch {
      /* the page falls back to the device's fonts */
    }
  }
  return { html: renderPage(config, { fontData }), missing };
}

function svgToPng(dataUrl) {
  return new Promise((ok, fail) => {
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas');
      c.width = img.naturalWidth || 800;
      c.height = img.naturalHeight || 600;
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      ok(c.toDataURL('image/png'));
    };
    img.onerror = fail;
    img.src = dataUrl;
  });
}

/** Shrinks a photo so the page stays fast, and returns it as text the page can hold. */
function shrink(file, maxSide) {
  return new Promise((ok, fail) => {
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
      const c = document.createElement('canvas');
      c.width = Math.round(img.naturalWidth * scale);
      c.height = Math.round(img.naturalHeight * scale);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      const webp = c.toDataURL('image/webp', 0.86);
      ok(webp.startsWith('data:image/webp') ? webp : c.toDataURL('image/jpeg', 0.86));
      URL.revokeObjectURL(img.src);
    };
    img.onerror = fail;
    img.src = URL.createObjectURL(file);
  });
}

document.getElementById('dl-json').addEventListener('click', () => {
  download('doorplate.json', JSON.stringify(state, null, 2) + '\n', 'application/json');
});

document.getElementById('dl-html').addEventListener('click', async (e) => {
  const btn = e.currentTarget;
  btn.disabled = true;
  btn.textContent = 'Packing…';
  try {
    const { html, missing } = await standalonePage();
    download('index.html', html, 'text/html');
    statusEl.className = 'status ok';
    statusEl.textContent = missing.length
      ? `Downloaded. These files couldn't be packed in, so upload them next to index.html: ${missing.join(', ')}`
      : 'Downloaded index.html. It holds everything it needs, so you can upload just this one file.';
  } catch (err) {
    statusEl.className = 'status bad';
    statusEl.textContent = 'Fix the items listed above first. ' + err.message;
  } finally {
    btn.disabled = false;
    btn.textContent = 'Download my page';
  }
});

document.getElementById('reset').addEventListener('click', () => {
  if (!confirm('Throw away your draft and load the live page again?')) return;
  localStorage.removeItem(DRAFT_KEY);
  location.reload();
});

const fileInput = document.getElementById('open-file');
document.getElementById('open').addEventListener('click', () => fileInput.click());
fileInput.addEventListener('change', async () => {
  const f = fileInput.files[0];
  if (!f) return;
  try {
    state = JSON.parse(await f.text());
    draw();
  } catch {
    statusEl.className = 'status bad';
    statusEl.textContent = `${f.name} isn't a settings file I can read.`;
  }
  fileInput.value = '';
});

// ---------- start ----------
async function start() {
  const draft = localStorage.getItem(DRAFT_KEY);
  if (draft) {
    try {
      state = JSON.parse(draft);
      draw();
      return;
    } catch {
      /* fall through */
    }
  }
  try {
    const res = await fetch('../doorplate.json', { cache: 'no-store' });
    if (res.ok) state = await res.json();
  } catch {
    /* keep the starter */
  }
  draw();
}
start();
