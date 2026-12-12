import {readFileSync, writeFileSync} from 'node:fs';

const root = new URL('../', import.meta.url);
const assets = {};
for (const [route, file, mime] of [
  ['/', 'index.html', 'text/html; charset=utf-8'],
  ['/client.js', 'client.js', 'text/javascript; charset=utf-8'],
  ['/style.css', 'style.css', 'text/css; charset=utf-8'],
]) assets[route] = [mime, readFileSync(new URL('web/' + file, root), 'utf8')];

const target = new URL('worker/index.mjs', root);
const current = readFileSync(target, 'utf8');
const marker = /^export const assets = .*;$/m;
if (!marker.test(current)) throw new Error('Embedded asset marker not found.');
const compiled = current.replace(marker, () => 'export const assets = ' + JSON.stringify(assets) + ';');
writeFileSync(target, compiled);
console.log('Embedded three frontend assets into the existing Worker.');
