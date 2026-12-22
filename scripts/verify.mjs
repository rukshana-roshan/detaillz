import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const htmlFiles = [];

const walk = dir => {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (['.git', 'node_modules', 'scripts', 'docs', 'config', 'storage'].includes(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (entry.name.endsWith('.html')) htmlFiles.push(full);
  }
};
walk(ROOT);

const errors = [];
const titles = new Map();

for (const file of htmlFiles) {
  const rel = path.relative(ROOT, file).replace(/\\/g, '/');
  const html = fs.readFileSync(file, 'utf8');
  const dir = path.dirname(file);

  // Single H1 check
  const h1s = html.match(/<h1\b/gi) || [];
  if (h1s.length !== 1) errors.push(`[H1] ${rel}: found ${h1s.length} <h1> tags`);

  // Title uniqueness
  const tm = html.match(/<title>([^<]+)<\/title>/i);
  if (!tm) errors.push(`[TITLE] ${rel}: missing <title>`);
  else {
    if (titles.has(tm[1])) errors.push(`[TITLE] Duplicate "${tm[1]}" in ${rel} and ${titles.get(tm[1])}`);
    titles.set(tm[1], rel);
  }

  // Meta description
  if (!/<meta\s+name="description"\s+content="[^"]+"/i.test(html)) {
    errors.push(`[META] ${rel}: missing meta description`);
  }

  // Canonical (except 404)
  if (rel !== '404.html' && !/<link\s+rel="canonical"\s+href="https:\/\/www\.detaillz\.com\//i.test(html)) {
    errors.push(`[CANONICAL] ${rel}: missing or malformed canonical URL`);
  }

  // JSON-LD parse check
  const ldMatches = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/gi)];
  if (!ldMatches.length) errors.push(`[JSONLD] ${rel}: missing structured data`);
  for (const m of ldMatches) {
    try { JSON.parse(m[1]); } catch (e) { errors.push(`[JSONLD] ${rel}: invalid JSON — ${e.message}`); }
  }

  // Check local href / src assets
  const refs = [...html.matchAll(/\b(?:href|src)="([^"]+)"/gi)].map(m => m[1]);
  for (const ref of refs) {
    if (/^(https?:|mailto:|tel:|#|data:|javascript:)/i.test(ref)) continue;
    const clean = ref.split('#')[0].split('?')[0];
    if (!clean) continue;
    const target = path.resolve(dir, clean);
    if (!fs.existsSync(target)) {
      errors.push(`[BROKEN REF] ${rel} -> ${ref} (resolved: ${path.relative(ROOT, target)})`);
    }
  }

  // Placeholder / forbidden copy check
  if (/lorem ipsum|via\.placeholder|unsplash\.com\/random/i.test(html)) {
    errors.push(`[PLACEHOLDER] ${rel}: contains placeholder text or URL`);
  }

  // Check img alt attributes present
  const imgs = [...html.matchAll(/<img\b[^>]*>/gi)].map(m => m[0]);
  for (const img of imgs) {
    if (!/\balt="/i.test(img)) errors.push(`[ALT] ${rel}: missing alt attribute in ${img}`);
  }
}

console.log(`Checked ${htmlFiles.length} HTML files.`);
if (errors.length) {
  console.error('ERRORS FOUND:\n' + errors.join('\n'));
  process.exit(1);
} else {
  console.log('ALL CHECKS PASSED: 0 broken links, 0 missing assets, valid JSON-LD, single H1, unique titles, alt attributes present.');
}
