#!/usr/bin/env node
// Builds your Doorplate page.
//   node build.mjs            reads doorplate.json, writes the finished site to dist/
//   node build.mjs --serve    builds, then shows it at http://localhost:4321 and rebuilds when you save
//   node build.mjs --config other.json --out public

import { readFile, writeFile, mkdir, copyFile, rm, stat, readdir } from 'node:fs/promises';
import { watch } from 'node:fs';
import { createServer } from 'node:http';
import { dirname, join, resolve, relative, extname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateConfig } from './src/validate.js';
import { renderPage } from './src/render.js';

const ROOT = dirname(fileURLToPath(import.meta.url));

function parseArgs(argv) {
  const args = { config: 'doorplate.json', out: 'dist', serve: false, port: 4321 };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--serve') args.serve = true;
    else if (a === '--config') args.config = argv[++i];
    else if (a === '--out') args.out = argv[++i];
    else if (a === '--port') args.port = Number(argv[++i]);
    else if (a === '--help' || a === '-h') args.help = true;
  }
  return args;
}

/** Local files the page points to (pictures, downloads) that need copying into the site. */
export function localFiles(config) {
  const refs = new Set();
  const add = (u) => {
    if (u && !/^(https?:|mailto:|tel:|data:|#)/i.test(u)) refs.add(u.split(/[?#]/)[0]);
  };
  add(config.avatar);
  for (const b of config.blocks) {
    add(b.image);
    add(b.url);
    for (const it of b.items || []) {
      add(it.url);
      add(it.image);
    }
  }
  return [...refs].filter(Boolean);
}

export async function build({ config: configPath = 'doorplate.json', out = 'dist', cwd = process.cwd(), quiet = false } = {}) {
  const log = quiet ? () => {} : (...m) => console.log(...m);
  const file = resolve(cwd, configPath);
  const baseDir = resolve(cwd);
  const outDir = resolve(cwd, out);

  let text;
  try {
    text = await readFile(file, 'utf8');
  } catch {
    throw new BuildError([`I couldn't find ${configPath}. Make sure it sits next to build.mjs.`]);
  }
  let raw;
  try {
    raw = JSON.parse(text);
  } catch (e) {
    throw new BuildError([`${configPath} isn't valid JSON. ${hintForJsonError(text, e)}`]);
  }

  const { ok, errors, config } = validateConfig(raw);
  if (!ok) throw new BuildError(errors);

  // Copy local pictures and files, refusing anything outside the project folder.
  const copies = [];
  for (const ref of localFiles(config)) {
    const src = resolve(baseDir, decodeURI(ref));
    if (relative(baseDir, src).startsWith('..') || relative(baseDir, src).split(sep).includes('..')) {
      throw new BuildError([`"${ref}" points outside this folder. Put the file next to doorplate.json.`]);
    }
    try {
      const s = await stat(src);
      if (!s.isFile()) throw new Error();
    } catch {
      throw new BuildError([`I couldn't find the file "${ref}". Check the name and that it's in this folder.`]);
    }
    copies.push([src, join(outDir, relative(baseDir, src))]);
  }

  await rm(outDir, { recursive: true, force: true });
  await mkdir(join(outDir, 'assets', 'fonts'), { recursive: true });

  for (const f of ['fraunces.woff2', 'plus-jakarta-sans.woff2', 'geist-mono.woff2']) {
    await copyFile(join(ROOT, 'assets', 'fonts', f), join(outDir, 'assets', 'fonts', f));
  }
  for (const [src, dest] of copies) {
    await mkdir(dirname(dest), { recursive: true });
    await copyFile(src, dest);
  }

  const html = renderPage(config, { fontBase: 'assets/fonts/' });
  await writeFile(join(outDir, 'index.html'), html);

  if (config.editor) {
    const ed = join(outDir, 'editor');
    await mkdir(join(ed, 'lib'), { recursive: true });
    for (const f of await readdir(join(ROOT, 'src'))) {
      if (extname(f) === '.js') await copyFile(join(ROOT, 'src', f), join(ed, 'lib', f));
    }
    for (const f of await readdir(join(ROOT, 'editor'))) {
      await copyFile(join(ROOT, 'editor', f), join(ed, f));
    }
    await writeFile(join(outDir, 'doorplate.json'), text);
  }

  log(`Built ${relative(cwd, join(outDir, 'index.html')) || 'index.html'} (${config.blocks.length} blocks, theme "${config.theme}")${config.editor ? ' with the editor at /editor/' : ''}.`);
  return { config, outDir, html };
}

export class BuildError extends Error {
  constructor(problems) {
    super(problems.join('\n'));
    this.problems = problems;
  }
}

function hintForJsonError(text, e) {
  const m = String(e.message).match(/position (\d+)/);
  if (!m) return 'Look for a missing comma or quote mark.';
  const pos = Number(m[1]);
  const line = text.slice(0, pos).split('\n').length;
  return `The problem is near line ${line}. Look for a missing comma, an extra comma before } or ], or a missing quote mark.`;
}

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif', '.woff2': 'font/woff2', '.pdf': 'application/pdf' };

function serve(outDir, port) {
  const server = createServer(async (req, res) => {
    try {
      let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
      if (p.endsWith('/')) p += 'index.html';
      const file = resolve(outDir, '.' + p);
      if (!file.startsWith(outDir)) throw new Error('outside');
      const body = await readFile(file);
      res.writeHead(200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream', 'cache-control': 'no-store' });
      res.end(body);
    } catch {
      res.writeHead(404, { 'content-type': 'text/plain' });
      res.end('Not found');
    }
  });
  server.listen(port, () => console.log(`Your page: http://localhost:${port}   Editor: http://localhost:${port}/editor/   (Ctrl+C to stop)`));
  return server;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    console.log('Usage: node build.mjs [--serve] [--config doorplate.json] [--out dist] [--port 4321]');
    return;
  }
  const run = async () => {
    try {
      await build(args);
      return true;
    } catch (e) {
      if (e instanceof BuildError) {
        console.error('\nYour page needs a fix before it can be built:\n');
        for (const p of e.problems) console.error('  - ' + p);
        console.error('');
      } else console.error(e);
      return false;
    }
  };
  const ok = await run();
  if (!args.serve) {
    process.exitCode = ok ? 0 : 1;
    return;
  }
  serve(resolve(args.out), args.port);
  let timer;
  watch(process.cwd(), { recursive: true }, (_e, name) => {
    if (!name || name.startsWith(args.out) || name.startsWith('.git') || name.startsWith('node_modules')) return;
    clearTimeout(timer);
    timer = setTimeout(run, 150);
  });
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
