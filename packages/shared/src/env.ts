import type { Environment, RequestConfig } from './types.js';

const VAR_PATTERN = /\{\{\s*([a-zA-Z0-9_.-]+)\s*\}\}/g;

/**
 * Extracts unique variable names referenced via {{VAR_NAME}} in a string.
 */
export function extractVariables(input: string): string[] {
  const found = new Set<string>();
  let match: RegExpExecArray | null;
  VAR_PATTERN.lastIndex = 0;
  while ((match = VAR_PATTERN.exec(input)) !== null) {
    found.add(match[1]);
  }
  return Array.from(found);
}

export function buildVariableMap(env: Environment | null | undefined): Map<string, string> {
  const map = new Map<string, string>();
  if (!env) return map;
  for (const v of env.variables) {
    if (!v.enabled) continue;
    const key = v.key.trim();
    if (!key) continue;
    map.set(key, v.value);
  }
  return map;
}

/**
 * Replaces {{VAR_NAME}} placeholders using the provided variable map.
 * Unresolved placeholders are left intact and recorded in `missing`.
 */
export function interpolateString(
  input: string,
  variables: Map<string, string>,
  missing: Set<string>,
): string {
  return input.replace(VAR_PATTERN, (full, name: string) => {
    if (variables.has(name)) {
      return variables.get(name) ?? '';
    }
    missing.add(name);
    return full;
  });
}

export interface ResolveRequestResult {
  resolvedConfig: RequestConfig;
  missingVariables: string[];
}

/**
 * Resolves {{VAR_NAME}} placeholders across URL, params, headers, auth, and body
 * without mutating the original RequestConfig.
 */
export function resolveRequestConfig(
  config: RequestConfig,
  env: Environment | null | undefined,
): ResolveRequestResult {
  const variables = buildVariableMap(env);
  const missing = new Set<string>();
  const resolve = (value: string) => interpolateString(value, variables, missing);

  const resolvedConfig: RequestConfig = {
    ...config,
    url: resolve(config.url),
    params: config.params.map((row) => ({
      ...row,
      key: row.enabled ? resolve(row.key) : row.key,
      value: row.enabled ? resolve(row.value) : row.value,
    })),
    headers: config.headers.map((row) => ({
      ...row,
      key: row.enabled ? resolve(row.key) : row.key,
      value: row.enabled ? resolve(row.value) : row.value,
    })),
    auth: {
      type: config.auth.type,
      bearer: { token: resolve(config.auth.bearer.token) },
      basic: {
        username: resolve(config.auth.basic.username),
        password: resolve(config.auth.basic.password),
      },
      apiKey: {
        key: resolve(config.auth.apiKey.key),
        value: resolve(config.auth.apiKey.value),
        addTo: config.auth.apiKey.addTo,
      },
    },
    body: {
      mode: config.body.mode,
      raw: resolve(config.body.raw),
      formRows: config.body.formRows.map((row) => ({
        ...row,
        key: row.enabled ? resolve(row.key) : row.key,
        value: row.enabled ? resolve(row.value) : row.value,
      })),
    },
  };

  return {
    resolvedConfig,
    missingVariables: Array.from(missing),
  };
}
