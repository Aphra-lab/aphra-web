import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

import { expect, it } from 'vitest';

import { WORDMARK } from '../../src/components/Logo/wordmark';

it('is the drawing of the logo file', () => {
  const root = join(import.meta.dirname, '../..');
  const file = readdirSync(root, { recursive: true, encoding: 'utf8' }).find(
    (path) =>
      path.endsWith('logo-wordmark.svg') && !path.includes('node_modules'),
  );
  expect(file).toBeDefined();
  const svg = readFileSync(join(root, String(file)), 'utf8');
  // The file holds one path per letter; the outline joins them.
  const letters = [...svg.matchAll(/\sd="([^"]+)"/g)].map(([, d]) => d);
  expect(letters.length).toBeGreaterThan(0);
  for (const d of letters) expect(WORDMARK.d).toContain(d.trim());
});
