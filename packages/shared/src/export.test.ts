import { describe, expect, it } from 'vitest';
import { exportCollectionToJson, parseImportedCollection } from './export.js';
import { createDefaultRequestConfig } from './utils.js';

describe('@reqo/shared collection export/import', () => {
  it('strips secrets by default when exporting and round-trips through validation', () => {
    const json = exportCollectionToJson(
      {
        id: 'c1',
        name: 'Users API',
        isExpanded: true,
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-01T00:00:00.000Z',
      },
      [],
      [
        {
          id: 'r1',
          name: 'Get Me',
          collectionId: 'c1',
          updatedAt: '2026-01-01T00:00:00.000Z',
          config: createDefaultRequestConfig({
            method: 'GET',
            url: 'https://api.example.com/me',
            headers: [
              { id: 'h1', key: 'Authorization', value: 'Bearer secret', description: '', enabled: true },
              { id: 'h2', key: 'Accept', value: 'application/json', description: '', enabled: true },
            ],
            auth: {
              type: 'bearer',
              bearer: { token: 'super-secret' },
              basic: { username: 'u', password: 'p' },
              apiKey: { key: 'X-API-Key', value: 'key-secret', addTo: 'header' },
            },
          }),
        },
      ],
    );

    const parsed = parseImportedCollection(json);
    expect(parsed.secretsStripped).toBe(true);
    expect(parsed.requests[0].config.auth.bearer.token).toBe('');
    expect(parsed.requests[0].config.auth.basic.password).toBe('');
    expect(parsed.requests[0].config.auth.apiKey.value).toBe('');
    expect(parsed.requests[0].config.headers[0].value).toBe('');
    expect(parsed.requests[0].config.headers[1].value).toBe('application/json');
  });

  it('rejects malformed or invalid collection exports', () => {
    expect(() => parseImportedCollection('{bad json')).toThrow('Invalid JSON file.');
    expect(() => parseImportedCollection('{"format":"unknown"}')).toThrow();
  });
});
