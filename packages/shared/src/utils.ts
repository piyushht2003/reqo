import type { AuthConfig, BodyConfig, KeyValueRow, RequestConfig } from './types.js';

export function createEmptyKeyValueRow(
  overrides: Partial<Omit<KeyValueRow, 'id'>> & { id?: string } = {},
): KeyValueRow {
  return {
    id: overrides.id ?? crypto.randomUUID(),
    key: overrides.key ?? '',
    value: overrides.value ?? '',
    description: overrides.description ?? '',
    enabled: overrides.enabled ?? true,
  };
}

export function createDefaultAuthConfig(): AuthConfig {
  return {
    type: 'none',
    bearer: { token: '' },
    basic: { username: '', password: '' },
    apiKey: { key: '', value: '', addTo: 'header' },
  };
}

export function createDefaultBodyConfig(): BodyConfig {
  return {
    mode: 'none',
    raw: '',
    formRows: [],
  };
}

export function createDefaultRequestConfig(
  overrides: Partial<RequestConfig> = {},
): RequestConfig {
  return {
    method: overrides.method ?? 'GET',
    url: overrides.url ?? '',
    params: overrides.params ?? [createEmptyKeyValueRow()],
    headers: overrides.headers ?? [
      createEmptyKeyValueRow({ key: 'Accept', value: 'application/json', enabled: true }),
    ],
    auth: overrides.auth ?? createDefaultAuthConfig(),
    body: overrides.body ?? createDefaultBodyConfig(),
    timeoutMs: overrides.timeoutMs,
  };
}

/**
 * Extracts query parameters from a URL string while preserving order,
 * repeated parameter names, and empty values.
 */
export function parseQueryParamsFromUrl(url: string): KeyValueRow[] {
  const queryIndex = url.indexOf('?');
  if (queryIndex === -1) return [];

  const hashIndex = url.indexOf('#', queryIndex);
  const queryString =
    hashIndex === -1
      ? url.slice(queryIndex + 1)
      : url.slice(queryIndex + 1, hashIndex);

  if (!queryString) return [];

  const pairs = queryString.split('&');
  const rows: KeyValueRow[] = [];

  for (const pair of pairs) {
    if (!pair) continue;
    const eqIndex = pair.indexOf('=');
    const rawKey = eqIndex === -1 ? pair : pair.slice(0, eqIndex);
    const rawValue = eqIndex === -1 ? '' : pair.slice(eqIndex + 1);
    const key = safeDecodeURIComponent(rawKey.replace(/\+/g, ' '));
    const value = safeDecodeURIComponent(rawValue.replace(/\+/g, ' '));
    rows.push(createEmptyKeyValueRow({ key, value, enabled: true }));
  }

  return rows;
}

/**
 * Rebuilds a URL string with the enabled query parameter rows.
 * Preserves any URL fragment (#...) and handles repeated keys and empty values.
 */
export function buildUrlWithQueryParams(baseUrl: string, params: KeyValueRow[]): string {
  const hashIndex = baseUrl.indexOf('#');
  const hash = hashIndex === -1 ? '' : baseUrl.slice(hashIndex);
  const withoutHash = hashIndex === -1 ? baseUrl : baseUrl.slice(0, hashIndex);

  const queryIndex = withoutHash.indexOf('?');
  const originAndPath = queryIndex === -1 ? withoutHash : withoutHash.slice(0, queryIndex);

  const activeParams = params.filter((row) => row.enabled && row.key.trim().length > 0);
  if (activeParams.length === 0) {
    return `${originAndPath}${hash}`;
  }

  const encoded = activeParams
    .map((row) => `${encodeURIComponent(row.key)}=${encodeURIComponent(row.value)}`)
    .join('&');

  return `${originAndPath}?${encoded}${hash}`;
}

function safeDecodeURIComponent(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(2)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function formatDuration(ms: number): string {
  if (!Number.isFinite(ms) || ms < 0) return '0 ms';
  if (ms < 1000) return `${Math.round(ms)} ms`;
  return `${(ms / 1000).toFixed(2)} s`;
}

export function validateJson(raw: string): { valid: boolean; error: string | null } {
  if (!raw.trim()) return { valid: true, error: null };
  try {
    JSON.parse(raw);
    return { valid: true, error: null };
  } catch (err) {
    return {
      valid: false,
      error: err instanceof Error ? err.message : 'Invalid JSON',
    };
  }
}

export function formatJson(raw: string): string {
  const parsed = JSON.parse(raw);
  return JSON.stringify(parsed, null, 2);
}

export function getStatusCategory(
  status: number,
): 'info' | 'success' | 'redirect' | 'client-error' | 'server-error' | 'unknown' {
  if (status >= 100 && status < 200) return 'info';
  if (status >= 200 && status < 300) return 'success';
  if (status >= 300 && status < 400) return 'redirect';
  if (status >= 400 && status < 500) return 'client-error';
  if (status >= 500 && status < 600) return 'server-error';
  return 'unknown';
}
