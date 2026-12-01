import { createHash } from 'node:crypto';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { join, relative, sep } from 'node:path';

const output = fileURLToPath(new URL('../dist/', import.meta.url));
const template = await readFile(new URL('../src/sw.js', import.meta.url), 'utf8');
const entries = await readdir(output, { withFileTypes: true, recursive: true });
const files = entries
  .filter((entry) => entry.isFile())
  .map((entry) => relative(output, join(entry.parentPath, entry.name)).split(sep).join('/'))
  .filter((path) => path !== 'sw.js')
  .sort();

const requiredFiles = [
  'index.html',
  'manifest.webmanifest',
  'icons/icon-180.png',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon-maskable-512.png',
];
for (const required of requiredFiles) {
  if (!files.includes(required)) throw new Error(`Missing PWA build file: ${required}`);
}

const hash = createHash('sha256').update(template);
let totalBytes = 0;
for (const path of files) {
  const content = await readFile(join(output, path));
  hash.update(path).update('\0').update(String(content.length)).update('\0').update(content);
  totalBytes += content.length;
}

const version = hash.digest('hex').slice(0, 16);
const precache = { version, files };
await writeFile(
  join(output, 'sw.js'),
  template.replace('__BUILD_PRECACHE__', JSON.stringify(precache)),
);
console.log(`PWA ${version}: ${files.length} files, ${(totalBytes / 1024 ** 2).toFixed(2)} MiB`);
