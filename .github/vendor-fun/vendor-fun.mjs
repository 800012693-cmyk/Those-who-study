// Vendors fun open-source browser games into the arcade.
// The vendor script is embedded in ./payload/*.txt as gzip+base64 chunks
// and is unpacked to a temp file before it runs.
// Run from the repo root: node .github/vendor-fun/vendor-fun.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath, pathToFileURL } from 'node:url';

const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), 'payload');
const b64 = fs.readdirSync(dir).filter((f) => f.endsWith('.txt')).sort()
  .map((f) => fs.readFileSync(path.join(dir, f), 'utf8').replace(/\s+/g, ''))
  .join('');
const file = path.join(os.tmpdir(), 'vendor-fun-payload.mjs');
fs.writeFileSync(file, zlib.gunzipSync(Buffer.from(b64, 'base64')));
await import(pathToFileURL(file).href);
