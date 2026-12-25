import { describe, expect, it } from 'vitest';
import {
  buildUrlWithQueryParams,
  createEmptyKeyValueRow,
  formatBytes,
  formatDuration,
  parseQueryParamsFromUrl,
  validateJson,
} from './utils.js';

describe('@reqo/shared utils', () => {
  it('parses repeated query params and empty values', () => {
    const rows = parseQueryParamsFromUrl('https://api.example.com/items?tag=a&tag=b&empty=');
    expect(rows.map((r) => [r.key, r.value])).toEqual([
      ['tag', 'a'],
      ['tag', 'b'],
      ['empty', ''],
    ]);
  });

  it('rebuilds URL with only enabled query params and preserves hash', () => {
    const rows = [
      createEmptyKeyValueRow({ key: 'q', value: 'hello world', enabled: true }),
      createEmptyKeyValueRow({ key: 'skip', value: '1', enabled: false }),
      createEmptyKeyValueRow({ key: 'tag', value: 'ts', enabled: true }),
    ];
    expect(buildUrlWithQueryParams('https://api.example.com/search#top', rows)).toBe(
      'https://api.example.com/search?q=hello%20world&tag=ts#top',
    );
  });

  it('formats bytes and duration cleanly', () => {
    expect(formatBytes(512)).toBe('512 B');
    expect(formatBytes(2048)).toBe('2.00 KB');
    expect(formatDuration(142.4)).toBe('142 ms');
    expect(formatDuration(1500)).toBe('1.50 s');
  });

  it('validates JSON strings', () => {
    expect(validateJson('{"ok": true}')).toEqual({ valid: true, error: null });
    expect(validateJson('')).toEqual({ valid: true, error: null });
    expect(validateJson('{bad}')).toMatchObject({ valid: false });
  });
});
