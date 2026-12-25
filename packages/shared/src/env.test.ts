import { describe, expect, it } from 'vitest';
import { createDefaultRequestConfig } from './utils.js';
import { extractVariables, resolveRequestConfig } from './env.js';
import type { Environment } from './types.js';

describe('@reqo/shared env interpolation', () => {
  const env: Environment = {
    id: 'env-1',
    name: 'Dev',
    variables: [
      { id: '1', key: 'BASE_URL', value: 'https://api.example.com', isSecret: false, enabled: true },
      { id: '2', key: 'TOKEN', value: 'tok_123', isSecret: true, enabled: true },
      { id: '3', key: 'DISABLED', value: 'nope', isSecret: false, enabled: false },
    ],
  };

  it('extracts unique variable names from templates', () => {
    expect(extractVariables('{{BASE_URL}}/users/{{ID}}/{{BASE_URL}}')).toEqual([
      'BASE_URL',
      'ID',
    ]);
  });

  it('resolves variables across url, headers, auth, and body without mutating input', () => {
    const config = createDefaultRequestConfig({
      method: 'POST',
      url: '{{BASE_URL}}/users',
      headers: [{ id: 'h1', key: 'X-Env', value: '{{MISSING}}', description: '', enabled: true }],
      auth: {
        type: 'bearer',
        bearer: { token: '{{TOKEN}}' },
        basic: { username: '', password: '' },
        apiKey: { key: '', value: '', addTo: 'header' },
      },
      body: { mode: 'json', raw: '{"base":"{{BASE_URL}}"}', formRows: [] },
    });

    const { resolvedConfig, missingVariables } = resolveRequestConfig(config, env);

    expect(resolvedConfig.url).toBe('https://api.example.com/users');
    expect(resolvedConfig.auth.bearer.token).toBe('tok_123');
    expect(resolvedConfig.body.raw).toBe('{"base":"https://api.example.com"}');
    expect(resolvedConfig.headers[0].value).toBe('{{MISSING}}');
    expect(missingVariables).toEqual(['MISSING']);

    // Original config remains unchanged
    expect(config.url).toBe('{{BASE_URL}}/users');
    expect(config.auth.bearer.token).toBe('{{TOKEN}}');
  });

  it('ignores disabled environment variables', () => {
    const config = createDefaultRequestConfig({ url: '{{DISABLED}}/test' });
    const { missingVariables, resolvedConfig } = resolveRequestConfig(config, env);
    expect(missingVariables).toEqual(['DISABLED']);
    expect(resolvedConfig.url).toBe('{{DISABLED}}/test');
  });
});
