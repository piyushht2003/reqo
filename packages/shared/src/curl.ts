import { HTTP_METHODS, type HttpMethod, type RequestConfig } from './types.js';
import { createDefaultRequestConfig, createEmptyKeyValueRow, parseQueryParamsFromUrl } from './utils.js';

function shellEscape(value: string): string {
  return `'${value.replace(/'/g, `'\\''`)}'`;
}

/**
 * Generates a POSIX-compatible cURL command from a RequestConfig.
 * Intended strictly for display/copying; never execute untrusted strings.
 */
export function generateCurlCommand(config: RequestConfig): string {
  const parts: string[] = ['curl'];

  if (config.method !== 'GET') {
    parts.push(`-X ${config.method}`);
  }

  parts.push(shellEscape(config.url.trim() || 'https://example.com'));

  for (const header of config.headers) {
    if (!header.enabled || !header.key.trim()) continue;
    parts.push(`-H ${shellEscape(`${header.key.trim()}: ${header.value}`)}`);
  }

  if (config.auth.type === 'bearer' && config.auth.bearer.token.trim()) {
    parts.push(`-H ${shellEscape(`Authorization: Bearer ${config.auth.bearer.token.trim()}`)}`);
  } else if (config.auth.type === 'basic') {
    parts.push(`-u ${shellEscape(`${config.auth.basic.username}:${config.auth.basic.password}`)}`);
  } else if (
    config.auth.type === 'api-key' &&
    config.auth.apiKey.addTo === 'header' &&
    config.auth.apiKey.key.trim()
  ) {
    parts.push(
      `-H ${shellEscape(`${config.auth.apiKey.key.trim()}: ${config.auth.apiKey.value}`)}`,
    );
  }

  if (config.method !== 'GET' && config.method !== 'HEAD') {
    if (config.body.mode === 'form-urlencoded') {
      for (const row of config.body.formRows) {
        if (row.enabled && row.key.trim()) {
          parts.push(`--data-urlencode ${shellEscape(`${row.key}=${row.value}`)}`);
        }
      }
    } else if (config.body.mode !== 'none' && config.body.raw.length > 0) {
      parts.push(`-d ${shellEscape(config.body.raw)}`);
    }
  }

  return parts.join(' \\\n  ');
}

/**
 * Tokenizes a cURL command string without invoking any shell.
 * Supports single quotes, double quotes, and backslash line continuations.
 */
function tokenizeCurl(input: string): string[] {
  const normalized = input.replace(/\\\r?\n/g, ' ').trim();
  const tokens: string[] = [];
  let current = '';
  let quote: "'" | '"' | null = null;
  let escaping = false;

  for (let i = 0; i < normalized.length; i++) {
    const ch = normalized[i];

    if (escaping) {
      current += ch;
      escaping = false;
      continue;
    }

    if (ch === '\\' && quote !== "'") {
      escaping = true;
      continue;
    }

    if (quote) {
      if (ch === quote) {
        quote = null;
      } else {
        current += ch;
      }
      continue;
    }

    if (ch === "'" || ch === '"') {
      quote = ch;
      continue;
    }

    if (/\s/.test(ch)) {
      if (current.length > 0) {
        tokens.push(current);
        current = '';
      }
      continue;
    }

    current += ch;
  }

  if (current.length > 0) tokens.push(current);
  return tokens;
}

/**
 * Safely parses a cURL command string into a RequestConfig.
 * Never executes any shell command.
 */
export function parseCurlCommand(input: string): RequestConfig {
  const tokens = tokenizeCurl(input);
  if (tokens.length === 0) {
    throw new Error('cURL command is empty.');
  }

  let idx = tokens[0].toLowerCase() === 'curl' ? 1 : 0;
  let method: HttpMethod | null = null;
  let url = '';
  const headers = [];
  let auth = createDefaultRequestConfig().auth;
  let bodyRaw = '';
  const formRows = [];

  while (idx < tokens.length) {
    const token = tokens[idx];

    if ((token === '-X' || token === '--request') && tokens[idx + 1]) {
      const candidate = tokens[idx + 1].toUpperCase() as HttpMethod;
      if ((HTTP_METHODS as readonly string[]).includes(candidate)) {
        method = candidate;
      }
      idx += 2;
      continue;
    }

    if ((token === '-H' || token === '--header') && tokens[idx + 1]) {
      const raw = tokens[idx + 1];
      const colon = raw.indexOf(':');
      if (colon > 0) {
        const key = raw.slice(0, colon).trim();
        const value = raw.slice(colon + 1).trim();
        if (key.toLowerCase() === 'authorization' && value.toLowerCase().startsWith('bearer ')) {
          auth = {
            ...auth,
            type: 'bearer',
            bearer: { token: value.slice(7).trim() },
          };
        } else {
          headers.push(createEmptyKeyValueRow({ key, value, enabled: true }));
        }
      }
      idx += 2;
      continue;
    }

    if ((token === '-u' || token === '--user') && tokens[idx + 1]) {
      const raw = tokens[idx + 1];
      const colon = raw.indexOf(':');
      auth = {
        ...auth,
        type: 'basic',
        basic: {
          username: colon === -1 ? raw : raw.slice(0, colon),
          password: colon === -1 ? '' : raw.slice(colon + 1),
        },
      };
      idx += 2;
      continue;
    }

    if (
      (token === '-d' ||
        token === '--data' ||
        token === '--data-raw' ||
        token === '--data-binary') &&
      tokens[idx + 1] !== undefined
    ) {
      bodyRaw = tokens[idx + 1];
      idx += 2;
      continue;
    }

    if (token === '--data-urlencode' && tokens[idx + 1] !== undefined) {
      const raw = tokens[idx + 1];
      const eq = raw.indexOf('=');
      formRows.push(
        createEmptyKeyValueRow({
          key: eq === -1 ? raw : raw.slice(0, eq),
          value: eq === -1 ? '' : raw.slice(eq + 1),
          enabled: true,
        }),
      );
      idx += 2;
      continue;
    }

    if (!token.startsWith('-') && !url) {
      url = token;
    }
    idx += 1;
  }

  if (!url) {
    throw new Error('Could not find a URL in the cURL command.');
  }

  const inferredMethod: HttpMethod =
    method ?? (bodyRaw || formRows.length > 0 ? 'POST' : 'GET');

  const isJsonBody =
    bodyRaw.trim().startsWith('{') || bodyRaw.trim().startsWith('[');

  const parsedParams = parseQueryParamsFromUrl(url);

  return createDefaultRequestConfig({
    method: inferredMethod,
    url,
    params: parsedParams.length > 0 ? parsedParams : [createEmptyKeyValueRow()],
    headers: headers.length > 0 ? headers : [createEmptyKeyValueRow()],
    auth,
    body:
      formRows.length > 0
        ? { mode: 'form-urlencoded', raw: '', formRows }
        : bodyRaw
          ? { mode: isJsonBody ? 'json' : 'raw', raw: bodyRaw, formRows: [] }
          : { mode: 'none', raw: '', formRows: [] },
  });
}
