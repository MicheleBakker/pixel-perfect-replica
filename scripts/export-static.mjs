import { cp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

// Lovable needs its own client/server output for previews. External npm builds
// ship only static files, without any Worker or runtime server.
if (process.env.LOVABLE_SANDBOX === '1' || process.env.DEV_SERVER__PROJECT_PATH) {
  console.log('Lovable preview output preserved. External builds export static files to dist.');
} else {
  const source = resolve('.output/public');
  const html = await readFile(resolve(source, 'index.html'), 'utf8');
  if (!html.includes('Perfect Skin')) throw new Error('The salon homepage was not prerendered.');
  const photo = await readFile(resolve(source, 'michele-profiel.jpeg'));
  if (photo[0] !== 0xff || photo[1] !== 0xd8 || photo[2] !== 0xff) {
    throw new Error('The profile photo must be a real JPEG in the static output.');
  }
  const entries = await readdir(source);
  if (entries.some(name => /worker|wrangler/i.test(name))) throw new Error('Unexpected runtime files in static output.');
  const canonicalTag = html.match(/<link\b[^>]*\brel="canonical"[^>]*>/i)?.[0];
  const homepage = canonicalTag?.match(/\bhref="([^"]+)"/i)?.[1];
  if (!homepage) {
    throw new Error('The prerendered homepage has no canonical link.');
  }
  await rm(resolve('dist'), { recursive: true, force: true });
  await mkdir(resolve('dist'), { recursive: true });
  await cp(source, resolve('dist'), { recursive: true });
  await rm(resolve('dist/.lovable'), { recursive: true, force: true });
  const robotsPath = resolve('dist/robots.txt');
  const robots = await readFile(robotsPath, 'utf8');
  await writeFile(robotsPath, robots.trimEnd() + '\n\nSitemap: ' + new URL('sitemap.xml', homepage).href + '\n');
  await writeFile(resolve('dist/sitemap.xml'), [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    '  <url><loc>' + homepage + '</loc></url>',
    '</urlset>',
    '',
  ].join('\n'));
  // Cloudflare Pages answers unknown addresses with this file and a real 404 status;
  // without it every mistyped address would show a copy of the homepage.
  await writeFile(resolve('dist/404.html'), [
    '<!doctype html>',
    '<html lang="nl"><head><meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1">',
    '<meta name="robots" content="noindex">',
    '<title>Pagina niet gevonden | Perfect Skin by Michele</title>',
    '<link rel="icon" href="/favicon.png" type="image/png">',
    '<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#FAF7F2;color:#4A3028;font-family:Georgia,serif;text-align:center;padding:24px}a{color:#4A3028}</style>',
    '</head><body><main><h1>Pagina niet gevonden</h1>',
    '<p>Deze pagina bestaat niet of is verplaatst.</p>',
    '<p><a href="/">Naar de homepage van Perfect Skin by Michele</a></p></main></body></html>',
    '',
  ].join('\n'));
  console.log('Static website exported to dist. No database or runtime server required.');
}