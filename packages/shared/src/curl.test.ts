import { describe, expect, it } from 'vitest';
import { generateCurlCommand, parseCurlCommand } from './curl.js';
import { createDefaultRequestConfig } from './utils.js';

describe('@reqo/shared cURL utilities', () => {
  it('generates a cURL command with method, headers, bearer auth, and JSON body', () => {
    const config = createDefaultRequestConfig({
      method: 'POST',
      url: 'https://api.example.com/users',
      headers: [{ id: 'h1', key: 'Content-Type', value: 'application/json', description: '', enabled: true }],
      auth: {
        type: 'bearer',
        bearer: { token: 'my-token' },
        basic: { username: '', password: '' },
        apiKey: { key: '', value: '', addTo: 'header' },
      },
      body: { mode: 'json', raw: '{"name":"Alex"}', formRows: [] },
    });

    const cmd = generateCurlCommand(config);
    expect(cmd).toContain('-X POST');
    expect(cmd).toContain("'https://api.example.com/users'");
    expect(cmd).toContain("'Authorization: Bearer my-token'");
    expect(cmd).toContain(`-d '{"name":"Alex"}'`);
  });

  it('safely parses a cURL command with multiline continuations and bearer auth', () => {
    const parsed = parseCurlCommand(`
      curl -X POST https://api.example.com/items?limit=5 \\
        -H "Authorization: Bearer tok_abc" \\
        -H "X-Trace: 123" \\
        -d '{"title":"hello"}'
    `);

    expect(parsed.method).toBe('POST');
    expect(parsed.url).toBe('https://api.example.com/items?limit=5');
    expect(parsed.auth.type).toBe('bearer');
    expect(parsed.auth.bearer.token).toBe('tok_abc');
    expect(parsed.body.mode).toBe('json');
    expect(parsed.body.raw).toBe('{"title":"hello"}');
    expect(parsed.params[0]).toMatchObject({ key: 'limit', value: '5' });
  });

  it('throws on empty or URL-less cURL input', () => {
    expect(() => parseCurlCommand('')).toThrow();
    expect(() => parseCurlCommand('curl -X GET')).toThrow();
  });
});
