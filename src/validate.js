// Checks a doorplate.json file and fills in defaults.
// Every problem comes back as a plain sentence that names the field, so a
// non-technical person can find and fix it.

import { THEMES, DEFAULT_THEME } from './themes.js';

export const BLOCK_TYPES = ['featured', 'links', 'products', 'signup', 'text'];

const HEX = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;
const DATA_IMAGE = /^data:image\/(png|jpe?g|gif|webp);base64,[a-z0-9+/=\s]+$/i;

/**
 * Returns a cleaned link, or null if it isn't safe to put on a page.
 * Allowed: https, http, mailto and tel links. Relative paths ("photo.jpg",
 * "files/guide.pdf") only when allowRelative is set. Small embedded pictures
 * (data:image/png and friends) only when allowDataImage is set.
 */
export function safeUrl(value, { allowRelative = false, allowDataImage = false } = {}) {
  if (typeof value !== 'string') return null;
  const v = value.trim();
  if (!v) return null;
  if (allowDataImage && DATA_IMAGE.test(v)) return v;
  // Strip characters browsers ignore, so "java\nscript:" can't sneak through.
  const probe = v.replace(/[\u0000-\u0020\u007f-\u009f]/g, '').toLowerCase();
  const scheme = probe.match(/^([a-z][a-z0-9+.-]*):/);
  if (scheme) {
    if (['http', 'https'].includes(scheme[1])) {
      try {
        new URL(v);
        return v;
      } catch {
        return null;
      }
    }
    if (scheme[1] === 'mailto' || scheme[1] === 'tel') return v;
    return null;
  }
  if (probe.startsWith('//')) return null;
  if (allowRelative && !probe.startsWith('\\')) return v;
  return null;
}

/** Turns "hello@juno.com" into "mailto:hello@juno.com" and "juno.com" into "https://juno.com". */
export function tidyUrl(value) {
  if (typeof value !== 'string') return value;
  const v = value.trim();
  if (/^[^\s@/:]+@[^\s@/:]+\.[^\s@/:]+$/.test(v)) return 'mailto:' + v;
  if (/^(www\.)?[a-z0-9-]+(\.[a-z0-9-]+)+(\/\S*)?$/i.test(v) && !/\.(jpe?g|png|gif|webp|pdf)$/i.test(v)) {
    return 'https://' + v;
  }
  return v;
}

function str(v) {
  return typeof v === 'string' ? v.trim() : '';
}

export function validateConfig(raw) {
  const errors = [];
  const err = (path, msg) => errors.push(`${path}: ${msg}`);

  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ok: false, errors: ['The file should hold one set of settings in { curly brackets }.'], config: null };
  }

  const config = {
    name: str(raw.name),
    tagline: str(raw.tagline),
    avatar: null,
    theme: DEFAULT_THEME,
    accent: null,
    site: {
      title: '',
      description: '',
      url: '',
      language: 'en',
    },
    socials: [],
    blocks: [],
    credit: raw.credit !== false,
    editor: raw.editor !== false,
  };

  if (!config.name) err('name', 'add your name or your brand name. It shows at the top of the page.');
  if (config.name.length > 80) err('name', 'keep it under 80 characters.');
  if (config.tagline.length > 160) err('tagline', 'keep it under 160 characters.');

  if (raw.avatar !== undefined && raw.avatar !== null && raw.avatar !== '') {
    const a = safeUrl(str(raw.avatar), { allowRelative: true, allowDataImage: true });
    if (!a) err('avatar', 'use a picture file in this folder (like "avatar.jpg") or a full https:// link.');
    else config.avatar = a;
  }

  if (raw.theme !== undefined) {
    if (THEMES[raw.theme]) config.theme = raw.theme;
    else err('theme', `pick one of: ${Object.keys(THEMES).join(', ')}.`);
  }

  if (raw.accent !== undefined && raw.accent !== null && raw.accent !== '') {
    if (HEX.test(str(raw.accent))) config.accent = str(raw.accent);
    else err('accent', 'use a colour code like "#FF9B71".');
  }

  const site = raw.site && typeof raw.site === 'object' ? raw.site : {};
  config.site.title = str(site.title) || config.name;
  config.site.description = str(site.description) || config.tagline;
  config.site.language = /^[a-z]{2,3}(-[a-z0-9]{2,8})*$/i.test(str(site.language)) ? str(site.language) : 'en';
  if (site.url) {
    const u = safeUrl(str(site.url));
    if (!u || !/^https?:/i.test(u)) err('site.url', 'use the full web address of your page, starting with https://.');
    else config.site.url = u;
  }

  if (raw.socials !== undefined) {
    if (!Array.isArray(raw.socials)) err('socials', 'should be a list in [square brackets].');
    else
      raw.socials.forEach((s, i) => {
        const item = typeof s === 'string' ? { url: s } : s || {};
        const url = safeUrl(tidyUrl(str(item.url)));
        if (!url) err(`socials[${i}]`, `"${str(item.url)}" isn't a link I can use. Start it with https://, or use an email address.`);
        else config.socials.push({ url, icon: str(item.icon) || null, label: str(item.label) || null });
      });
  }

  if (raw.blocks !== undefined && !Array.isArray(raw.blocks)) {
    err('blocks', 'should be a list in [square brackets].');
  } else {
    (raw.blocks || []).forEach((b, i) => {
      const path = `blocks[${i}]`;
      if (!b || typeof b !== 'object') return err(path, 'each block needs a "type".');
      if (!BLOCK_TYPES.includes(b.type)) return err(`${path}.type`, `pick one of: ${BLOCK_TYPES.join(', ')}.`);
      const block = validateBlock(b, path, err);
      if (block) config.blocks.push(block);
    });
  }

  if (config.blocks.length === 0 && config.socials.length === 0 && !errors.length) {
    err('blocks', 'add at least one block (links are a good start) or one social link, so the page has something on it.');
  }

  return { ok: errors.length === 0, errors, config: errors.length ? null : config };
}

function link(value, path, err, { required = true } = {}) {
  const raw = str(value);
  if (!raw) {
    if (required) err(path, 'add a link (https://...).');
    return null;
  }
  const url = safeUrl(tidyUrl(raw), { allowRelative: true });
  if (!url) err(path, `"${raw}" isn't a link I can use. Start it with https://.`);
  return url;
}

function image(value, path, err) {
  const raw = str(value);
  if (!raw) return null;
  const url = safeUrl(raw, { allowRelative: true, allowDataImage: true });
  if (!url) err(path, 'use a picture file in this folder (like "mug.jpg") or a full https:// link.');
  return url;
}

function validateBlock(b, path, err) {
  switch (b.type) {
    case 'featured': {
      const title = str(b.title);
      if (!title) err(`${path}.title`, 'add a title for the featured item.');
      return {
        type: 'featured',
        label: str(b.label),
        title,
        note: str(b.note),
        price: str(b.price),
        image: image(b.image, `${path}.image`, err),
        button: str(b.button) || 'Open',
        url: link(b.url, `${path}.url`, err),
      };
    }
    case 'links':
    case 'products': {
      if (!Array.isArray(b.items) || b.items.length === 0) {
        err(`${path}.items`, 'add at least one item in [square brackets].');
        return null;
      }
      const items = b.items.map((it, j) => {
        const ip = `${path}.items[${j}]`;
        const title = str(it && it.title);
        if (!title) err(`${ip}.title`, 'add a title.');
        const item = { title, url: link(it && it.url, `${ip}.url`, err), note: str(it && it.note) };
        if (b.type === 'products') {
          item.price = str(it.price);
          item.image = image(it.image, `${ip}.image`, err);
          item.button = str(it.button);
        }
        return item;
      });
      return { type: b.type, title: str(b.title), items };
    }
    case 'signup': {
      const action = safeUrl(str(b.action));
      if (!action || !/^https?:/i.test(action)) {
        err(`${path}.action`, 'add the form address your email service gave you (it starts with https://).');
      }
      const method = str(b.method).toLowerCase() === 'get' ? 'get' : 'post';
      const hidden = {};
      if (b.hidden && typeof b.hidden === 'object') {
        for (const [k, v] of Object.entries(b.hidden)) hidden[String(k)] = String(v);
      }
      return {
        type: 'signup',
        title: str(b.title) || 'Get updates by email',
        note: str(b.note),
        action,
        method,
        field: str(b.field) || 'email',
        button: str(b.button) || 'Subscribe',
        hidden,
      };
    }
    case 'text': {
      const text = str(b.text);
      if (!text) err(`${path}.text`, 'add some text.');
      return { type: 'text', title: str(b.title), text };
    }
    default:
      return null;
  }
}
