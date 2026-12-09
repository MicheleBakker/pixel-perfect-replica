import { execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { resolve, join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';

const script = resolve('scripts/export-static.mjs');
const profilePhoto = readFileSync('public/michele-profiel.jpeg');
const directories: string[] = [];
function fixture() {
  const dir = mkdtempSync(join(tmpdir(), 'salon-static-'));
  directories.push(dir);
  mkdirSync(join(dir, '.output/public/assets'), { recursive: true });
  writeFileSync(join(dir, '.output/public/michele-profiel.jpeg'), profilePhoto);
  mkdirSync(join(dir, 'dist/server'), { recursive: true });
  writeFileSync(join(dir, 'dist/server/server.js'), 'private server build');
  return dir;
}
function run(cwd: string, extra: Record<string, string> = {}) {
  execFileSync(process.execPath, [script], { cwd, env: { ...extra }, stdio: 'pipe' });
}
afterEach(() => directories.splice(0).forEach(dir => rmSync(dir, { recursive: true, force: true })));

describe('Cloudflare Pages static export', () => {
  it('exports only public files into dist and removes the runtime server', () => {
    const dir = fixture();
    const homepage = 'https://perfectskinbymichele.nl/';
    const html = '<!doctype html><title>Perfect Skin by Michele</title>' +
      '<link rel="canonical" href="' + homepage + '">';
    writeFileSync(join(dir, '.output/public/index.html'), html);
    writeFileSync(join(dir, '.output/public/assets/app.js'), 'public asset');
    writeFileSync(join(dir, '.output/public/robots.txt'), 'User-agent: *\nAllow: /\n');
    mkdirSync(join(dir, '.output/public/.lovable'));
    run(dir);
    expect(readFileSync(join(dir, 'dist/index.html'), 'utf8')).toBe(html);
    expect(readFileSync(join(dir, 'dist/assets/app.js'), 'utf8')).toBe('public asset');
    expect(readFileSync(join(dir, 'dist/michele-profiel.jpeg'))).toEqual(profilePhoto);
    expect(readFileSync(join(dir, 'dist/sitemap.xml'), 'utf8')).toContain('<loc>' + homepage + '</loc>');
    expect(readFileSync(join(dir, 'dist/robots.txt'), 'utf8')).toContain('Sitemap: ' + homepage + 'sitemap.xml');
    expect(readFileSync(join(dir, 'dist/404.html'), 'utf8')).toContain('<meta name="robots" content="noindex">');
    expect(existsSync(join(dir, 'dist/server'))).toBe(false);
    expect(existsSync(join(dir, 'dist/.lovable'))).toBe(false);
  });
  it('fails instead of shipping an unrendered homepage', () => {
    const dir = fixture();
    writeFileSync(join(dir, '.output/public/index.html'), '');
    expect(() => run(dir)).toThrow();
    expect(existsSync(join(dir, 'dist/index.html'))).toBe(false);
  });
  it('rejects a runtime worker in public output', () => {
    const dir = fixture();
    writeFileSync(join(dir, '.output/public/index.html'), 'Perfect Skin');
    writeFileSync(join(dir, '.output/public/_worker.js'), 'server');
    expect(() => run(dir)).toThrow();
  });
  it('rejects a missing profile photo instead of exporting a broken image', () => {
    const dir = fixture();
    writeFileSync(join(dir, '.output/public/index.html'), 'Perfect Skin');
    rmSync(join(dir, '.output/public/michele-profiel.jpeg'));
    expect(() => run(dir)).toThrow();
    expect(existsSync(join(dir, 'dist/index.html'))).toBe(false);
  });
  it('rejects HTML masquerading as the profile JPEG', () => {
    const dir = fixture();
    writeFileSync(join(dir, '.output/public/index.html'), 'Perfect Skin');
    writeFileSync(join(dir, '.output/public/michele-profiel.jpeg'), '<html>Not an image</html>');
    expect(() => run(dir)).toThrow();
    expect(existsSync(join(dir, 'dist/index.html'))).toBe(false);
  });
  it.each([{ LOVABLE_SANDBOX: '1' }, { DEV_SERVER__PROJECT_PATH: '/dev-server' }])(
    'preserves managed preview output with %j', env => {
      const dir = fixture();
      run(dir, env);
      expect(readFileSync(join(dir, 'dist/server/server.js'), 'utf8')).toBe('private server build');
    },
  );
});