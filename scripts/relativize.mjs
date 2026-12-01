/**
 * Macht alle absoluten Pfade im Build relativ, damit die Vorschau auch unter einem
 * Unterpfad läuft (z. B. https://<user>.github.io/<repo>/). Nur für Vorschau-Builds.
 */
import { readdirSync, readFileSync, writeFileSync, statSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(process.argv[2] || 'dist');
const walk = (dir) => readdirSync(dir).flatMap((f) => {
  const p = path.join(dir, f);
  return statSync(p).isDirectory() ? walk(p) : [p];
});

for (const file of walk(root).filter((f) => f.endsWith('.html'))) {
  const depth = path.relative(root, path.dirname(file)).split(path.sep).filter(Boolean).length;
  const prefix = depth ? '../'.repeat(depth) : './';
  let html = readFileSync(file, 'utf8');
  // href/src/action="/…"  (keine protokoll-relativen "//…")
  html = html.replace(/\b(href|src|action|content)="\/(?!\/)([^"]*)"/g, (m, attr, rest) => {
    if (attr === 'content' && !/^\d+;url=/.test(m) && !m.includes('content="/')) return m;
    return `${attr}="${prefix}${rest}"`;
  });
  // Meta-Refresh der Weiterleitungsseiten: content="0;url=/ziel/"
  html = html.replace(/content="0;url=\/(?!\/)([^"]*)"/g, `content="0;url=${prefix}$1"`);
  // srcset="/a.webp 640w, /b.webp 1024w"
  html = html.replace(/\bsrcset="([^"]*)"/g, (_, set) =>
    `srcset="${set.split(',').map((s) => s.trim().replace(/^\/(?!\/)/, prefix)).join(', ')}"`);
  writeFileSync(file, html);
}
// CSS: url(/_astro/…) → relativ zur CSS-Datei (liegt in /_astro/)
for (const file of walk(root).filter((f) => f.endsWith('.css'))) {
  const css = readFileSync(file, 'utf8').replace(/url\(\/_astro\//g, 'url(./');
  writeFileSync(file, css);
}
console.log('relativized', root);
