import { readFileSync, existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const rootRoute = readFileSync('src/routes/__root.tsx', 'utf8');
const icon = readFileSync('public/favicon.png');

describe('browser tab icon', () => {
  it('declares the salon logo as the site icon', () => {
    expect(rootRoute).toContain('{ rel: "icon", href: "/favicon.png", type: "image/png" }');
  });
  it('no longer points at the default Lovable icon', () => {
    expect(rootRoute).not.toContain('/favicon.ico');
    expect(existsSync('public/favicon.ico')).toBe(false);
  });
  it('ships a square icon with an opaque cream background', () => {
    expect(icon.subarray(0, 8).toString('hex')).toBe('89504e470d0a1a0a'); // PNG signature
    const width = icon.readUInt32BE(16);
    const height = icon.readUInt32BE(20);
    expect(width).toBe(height);
    expect(width).toBeGreaterThanOrEqual(64);
    const chunks: string[] = [];
    for (let i = 8; i < icon.length; ) {
      chunks.push(icon.subarray(i + 4, i + 8).toString('latin1'));
      i += 12 + icon.readUInt32BE(i);
    }
    expect(chunks).not.toContain('tRNS'); // no transparency: the cream fill is solid
  });
});
