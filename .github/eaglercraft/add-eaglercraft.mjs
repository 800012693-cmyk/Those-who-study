// Adds a self-hosted copy of the official EaglercraftX 1.8.8 offline client
// (Minecraft 1.8 in the browser) to the arcade.
// Run from the repo root: node .github/eaglercraft/add-eaglercraft.mjs
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const ROOT = process.cwd();
const ZIP_URL = 'https://cdn.eaglercraft.net/objects/dl/1.8.8/eaglercraft1-8-62da5f39.zip';
const ZIP_SHA256 = 'c769f8331f83c89febdf3e3cc2eabbab6a4bbb00da4eefd0e3a59746a4882779';
const SLUG = 'eaglercraft';
const HREF = `games/${SLUG}/`;
const TITLE = 'Eaglercraft';
const EMOJI = '\u26CF\uFE0F';
const DESC = 'Minecraft 1.8 right in your browser. Mine, build and survive on your own or join a shared world.';
const CATEGORY = 'Sandbox';

function log(line) {
  fs.mkdirSync(path.join(ROOT, 'games'), { recursive: true });
  fs.appendFileSync(path.join(ROOT, 'games', '_vendor-log.txt'), line + '\n');
}

function updateGamesData() {
  const file = path.join(ROOT, 'assets', 'games-data.js');
  const code = fs.readFileSync(file, 'utf8');
  const win = {};
  new Function('window', code)(win);
  const rows = win.__GAMES__ || [];
  const cats = win.__CATS__ || {};

  if (rows.some((r) => r[0] === HREF)) {
    return { added: false, total: rows.length };
  }

  rows.push([HREF, EMOJI, TITLE, DESC, 's']);
  if (!cats[CATEGORY]) cats[CATEGORY] = [];
  if (!cats[CATEGORY].includes(TITLE)) cats[CATEGORY].push(TITLE);

  const header = code.split('\n')[0].startsWith('/*') ? code.split('\n')[0] + '\n' : '';
  const out = header
    + 'window.__GAMES__=[\n'
    + rows.map((r) => JSON.stringify(r)).join(',\n') + '\n];\n'
    + 'window.__CATS__={\n'
    + Object.keys(cats).map((k) => JSON.stringify(k) + ':' + JSON.stringify(cats[k])).join(',\n') + '\n};\n';
  fs.writeFileSync(file, out);
  return { added: true, total: rows.length, cats: Object.keys(cats).length };
}

async function main() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'eaglercraft-'));
  const zip = path.join(tmp, 'eaglercraft.zip');

  const res = await fetch(ZIP_URL);
  if (!res.ok) throw new Error(`download failed: HTTP ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  const sha = crypto.createHash('sha256').update(buf).digest('hex');
  if (sha !== ZIP_SHA256) throw new Error(`zip checksum mismatch: ${sha}`);
  fs.writeFileSync(zip, buf);

  const unpack = path.join(tmp, 'unpack');
  fs.mkdirSync(unpack, { recursive: true });
  execFileSync('unzip', ['-o', '-q', zip, '-d', unpack]);
  const html = fs.readdirSync(unpack).find((f) => f.toLowerCase().endsWith('.html'));
  if (!html) throw new Error('no html file in the Eaglercraft zip');
  const htmlPath = path.join(unpack, html);
  const htmlSize = fs.statSync(htmlPath).size;
  if (htmlSize < 5 * 1024 * 1024) throw new Error(`html looks too small: ${htmlSize} bytes`);

  const dest = path.join(ROOT, 'games', SLUG);
  fs.rmSync(dest, { recursive: true, force: true });
  fs.mkdirSync(dest, { recursive: true });
  fs.copyFileSync(htmlPath, path.join(dest, 'index.html'));

  fs.writeFileSync(path.join(dest, 'SOURCE.md'), [
    '# Eaglercraft (EaglercraftX 1.8.8)',
    '',
    'Official offline client of EaglercraftX 1.8 by lax1dude, unpacked unmodified',
    'from the official download page https://eaglercraft.com/downloads',
    `(${ZIP_URL}, SHA-256 ${ZIP_SHA256}).`,
    '',
    'Source code of the client: https://gitlab.com/lax1dude/eaglercraftx-1.8',
    '',
    'Changes for this arcade: none. The single HTML file from the zip is saved as index.html.',
    'Worlds are saved in your own browser. Shared worlds and online servers need internet access.',
    '',
  ].join('\n'));

  const result = updateGamesData();
  log(`ok    ${SLUG} eaglercraft 1.8.8 offline client (${htmlSize} bytes, added=${result.added})`);
  console.log(`eaglercraft: html=${htmlSize} bytes; added=${result.added}; total=${result.total}${result.cats ? `; categories=${result.cats}` : ''}`);
}

main().catch((err) => { console.error(err); process.exit(1); });
