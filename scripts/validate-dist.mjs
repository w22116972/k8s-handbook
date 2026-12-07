// Post-build check for links that starlight-links-validator cannot see: the site-relative links
// inside lab data (src/data/labs/*.ts) are rendered client-side, so they never appear in Markdown.
// Verifies each target page exists in dist/ and, when a #fragment is given, that the id exists.
// Usage: npm run build && node scripts/validate-dist.mjs
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const dist = join(root, 'dist');
const dataDir = join(root, 'src/data/labs');

if (!existsSync(dist)) {
  console.error('dist/ not found — run `npm run build` first.');
  process.exit(1);
}

const linkRe = /href:\s*'(\/[^']*)'|\]\((\/[^)\s]+)\)/g;
const links = new Map(); // href -> [files]
for (const f of readdirSync(dataDir).filter((n) => n.endsWith('.ts'))) {
  const src = readFileSync(join(dataDir, f), 'utf8');
  for (const m of src.matchAll(linkRe)) {
    const href = m[1] ?? m[2];
    links.set(href, [...(links.get(href) ?? []), f]);
  }
}

const idCache = new Map();
const ids = (file) => {
  if (!idCache.has(file)) {
    const html = readFileSync(file, 'utf8');
    idCache.set(file, new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])));
  }
  return idCache.get(file);
};

const problems = [];
for (const [href, files] of links) {
  const [path, frag] = href.split('#');
  if (!path.endsWith('/')) {
    problems.push(`${href}: missing trailing slash (trailingSlash: 'always')`);
    continue;
  }
  const file = join(dist, path, 'index.html');
  if (!existsSync(file)) {
    problems.push(`${href}: page not found (${files.join(', ')})`);
  } else if (frag && !ids(file).has(frag)) {
    problems.push(`${href}: anchor #${frag} not found (${files.join(', ')})`);
  }
}

if (problems.length) {
  console.error(`✗ ${problems.length} broken lab link(s):\n  ${problems.join('\n  ')}`);
  process.exit(1);
}
console.log(`✓ ${links.size} lab data links resolve in dist/.`);
