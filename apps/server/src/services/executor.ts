import http from 'node:http';
import https from 'node:https';
import type { LookupFunction } from 'node:net';
import { performance } from 'node:perf_hooks';
import type { ApiExecutionResult, ExecuteRequestPayload } from '@reqo/shared';
import {
  isBlockedHeader,
  resolveAndValidateHost,
  SecurityError,
  validateUrlProtocol,
  type ResolvedAddress,
} from './security.js';

export class ExecutionError extends Error {
  constructor(
    public readonly statusCode: number,
    public readonly code: string,
    message: string,
    public readonly details?: string,
  ) {
    super(message);
    this.name = 'ExecutionError';
  }
}

export interface ExecutionOptions {
  timeoutMs: number;
  maxResponseBytes: number;
  allowLocalTargets: boolean;
  maxRedirects?: number;
  signal?: AbortSignal;
}

const DEFAULT_MAX_REDIRECTS = 5;
const REDIRECT_STATUSES = new Set([301, 302, 303, 307, 308]);
const METHODS_WITHOUT_BODY = new Set(['GET', 'HEAD', 'OPTIONS']);

function createPinnedLookup(resolved: ResolvedAddress): LookupFunction {
  return (_hostname, options, callback) => {
    if (options && typeof options === 'object' && options.all) {
      callback(null, [{ address: resolved.address, family: resolved.family }]);
      return;
    }
    callback(null, resolved.address, resolved.family);
  };
}

function isBinaryContentType(contentType: string): boolean {
  const lower = contentType.toLowerCase();
  if (!lower) return false;
  if (
    lower.startsWith('text/') ||
    lower.includes('json') ||
    lower.includes('xml') ||
    lower.includes('javascript') ||
    lower.includes('x-www-form-urlencoded') ||
    lower.includes('svg')
  ) {
    return false;
  }
  return (
    lower.startsWith('image/') ||
    lower.startsWith('audio/') ||
    lower.startsWith('video/') ||
    lower.startsWith('font/') ||
    lower.includes('octet-stream') ||
    lower.includes('pdf') ||
    lower.includes('zip') ||
    lower.includes('gzip')
  );
}

function buildTargetUrl(payload: ExecuteRequestPayload): URL {
  const url = validateUrlProtocol(payload.url.trim());

  // Apply enabled API key query param if configured
  if (
    payload.auth?.type === 'api-key' &&
    payload.auth.apiKey.addTo === 'query' &&
    payload.auth.apiKey.key.trim()
  ) {
    url.searchParams.set(payload.auth.apiKey.key.trim(), payload.auth.apiKey.value);
  }

  return url;
}

function buildHeaders(payload: ExecuteRequestPayload): Record<string, string> {
  const headers: Record<string, string> = {};

  for (const row of payload.headers) {
    if (!row.enabled) continue;
    const key = row.key.trim();
    if (!key) continue;
    if (isBlockedHeader(key)) continue;
    headers[key] = row.value;
  }

  const hasHeader = (name: string) =>
    Object.keys(headers).some((k) => k.toLowerCase() === name.toLowerCase());

  if (payload.auth) {
    if (payload.auth.type === 'bearer' && payload.auth.bearer.token.trim()) {
      headers['Authorization'] = `Bearer ${payload.auth.bearer.token.trim()}`;
    } else if (payload.auth.type === 'basic') {
      const encoded = Buffer.from(
        `${payload.auth.basic.username}:${payload.auth.basic.password}`,
        'utf8',
      ).toString('base64');
      headers['Authorization'] = `Basic ${encoded}`;
    } else if (
      payload.auth.type === 'api-key' &&
      payload.auth.apiKey.addTo === 'header' &&
      payload.auth.apiKey.key.trim()
    ) {
      headers[payload.auth.apiKey.key.trim()] = payload.auth.apiKey.value;
    }
  }

  if (!hasHeader('user-agent')) {
    headers['User-Agent'] = 'reqo/0.1.0';
  }

  return headers;
}

function buildRequestBody(
  payload: ExecuteRequestPayload,
  headers: Record<string, string>,
): Buffer | null {
  if (METHODS_WITHOUT_BODY.has(payload.method)) return null;
  const body = payload.body;
  if (!body || body.mode === 'none') return null;

  const hasContentType = Object.keys(headers).some(
    (k) => k.toLowerCase() === 'content-type',
  );

  if (body.mode === 'json') {
    if (body.raw.trim().length > 0) {
      try {
        JSON.parse(body.raw);
      } catch (err) {
        throw new ExecutionError(
          400,
          'INVALID_REQUEST_BODY',
          'Request body contains invalid JSON.',
          err instanceof Error ? err.message : undefined,
        );
      }
    }
    if (!hasContentType) headers['Content-Type'] = 'application/json';
    return Buffer.from(body.raw, 'utf8');
  }

  if (body.mode === 'xml') {
    if (!hasContentType) headers['Content-Type'] = 'application/xml';
    return Buffer.from(body.raw, 'utf8');
  }

  if (body.mode === 'form-urlencoded') {
    const params = new URLSearchParams();
    for (const row of body.formRows) {
      if (row.enabled && row.key.trim()) {
        params.append(row.key, row.value);
      }
    }
    if (!hasContentType) {
      headers['Content-Type'] = 'application/x-www-form-urlencoded';
    }
    return Buffer.from(params.toString(), 'utf8');
  }

  if (!hasContentType) headers['Content-Type'] = 'text/plain';
  return Buffer.from(body.raw, 'utf8');
}

function normalizeResponseHeaders(
  raw: http.IncomingHttpHeaders,
): Record<string, string | string[]> {
  const out: Record<string, string | string[]> = {};
  for (const [key, value] of Object.entries(raw)) {
    if (value === undefined) continue;
    out[key] = value;
  }
  return out;
}

function mapNetworkError(err: unknown): ExecutionError {
  if (err instanceof SecurityError) {
    const status = err.code === 'SSRF_BLOCKED' ? 403 : 400;
    return new ExecutionError(status, err.code, err.message, err.details);
  }
  if (err instanceof ExecutionError) {
    return err;
  }

  const nodeErr = err as NodeJS.ErrnoException & { code?: string; name?: string };
  const code = nodeErr?.code ?? '';

  if (nodeErr?.name === 'AbortError' || code === 'ABORT_ERR') {
    return new ExecutionError(499, 'REQUEST_CANCELLED', 'Request was cancelled.');
  }
  if (code === 'ETIMEDOUT' || code === 'ESOCKETTIMEDOUT') {
    return new ExecutionError(504, 'REQUEST_TIMEOUT', 'Upstream request timed out.');
  }
  if (code === 'ENOTFOUND' || code === 'EAI_AGAIN') {
    return new ExecutionError(502, 'DNS_RESOLUTION_FAILED', 'Could not resolve the target host.');
  }
  if (code === 'ECONNREFUSED') {
    return new ExecutionError(502, 'CONNECTION_REFUSED', 'Connection was refused by the upstream server.');
  }
  if (code === 'ECONNRESET') {
    return new ExecutionError(502, 'CONNECTION_RESET', 'Connection was reset by the upstream server.');
  }
  if (code.startsWith('ERR_TLS_') || code.startsWith('CERT_') || code === 'DEPTH_ZERO_SELF_SIGNED_CERT' || code === 'UNABLE_TO_VERIFY_LEAF_SIGNATURE') {
    return new ExecutionError(
      502,
      'TLS_ERROR',
      'TLS certificate verification failed. Certificate checks are never disabled in reqo.',
      nodeErr.message,
    );
  }

  return new ExecutionError(
    502,
    'UPSTREAM_ERROR',
    'Failed to complete the upstream HTTP request.',
    nodeErr instanceof Error ? nodeErr.message : undefined,
  );
}

interface RawHopResponse {
  status: number;
  statusText: string;
  headers: Record<string, string | string[]>;
  buffer: Buffer;
  sizeBytes: number;
}

function sendSingleHop(
  url: URL,
  method: string,
  headers: Record<string, string>,
  body: Buffer | null,
  resolved: ResolvedAddress,
  remainingTimeoutMs: number,
  maxResponseBytes: number,
  signal?: AbortSignal,
): Promise<RawHopResponse> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new ExecutionError(499, 'REQUEST_CANCELLED', 'Request was cancelled.'));
      return;
    }

    const isHttps = url.protocol === 'https:';
    const transport = isHttps ? https : http;
    const pinnedLookup = createPinnedLookup(resolved);

    const requestHeaders: Record<string, string> = { ...headers };
    if (body && body.byteLength > 0) {
      requestHeaders['Content-Length'] = String(body.byteLength);
    }

    let settled = false;
    const finishError = (err: unknown) => {
      if (settled) return;
      settled = true;
      cleanup();
      reject(err);
    };
    const finishOk = (resp: RawHopResponse) => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve(resp);
    };

    const req = transport.request(
      {
        protocol: url.protocol,
        hostname: url.hostname,
        port: url.port || (isHttps ? 443 : 80),
        path: `${url.pathname}${url.search}`,
        method,
        headers: requestHeaders,
        lookup: pinnedLookup,
        timeout: Math.max(100, remainingTimeoutMs),
        ...(isHttps ? { rejectUnauthorized: true, servername: url.hostname } : {}),
      },
      (res) => {
        const chunks: Buffer[] = [];
        let totalBytes = 0;

        res.on('data', (chunk: Buffer) => {
          totalBytes += chunk.byteLength;
          if (totalBytes > maxResponseBytes) {
            req.destroy();
            res.destroy();
            finishError(
              new ExecutionError(
                413,
                'RESPONSE_TOO_LARGE',
                `Response exceeded the maximum allowed size of ${maxResponseBytes} bytes.`,
              ),
            );
            return;
          }
          chunks.push(chunk);
        });

        res.on('end', () => {
          finishOk({
            status: res.statusCode ?? 0,
            statusText: res.statusMessage ?? '',
            headers: normalizeResponseHeaders(res.headers),
            buffer: Buffer.concat(chunks),
            sizeBytes: totalBytes,
          });
        });

        res.on('error', (err) => finishError(err));
      },
    );

    const onAbort = () => {
      req.destroy();
      finishError(new ExecutionError(499, 'REQUEST_CANCELLED', 'Request was cancelled.'));
    };

    const cleanup = () => {
      signal?.removeEventListener('abort', onAbort);
    };

    signal?.addEventListener('abort', onAbort, { once: true });

    req.on('timeout', () => {
      req.destroy();
      finishError(new ExecutionError(504, 'REQUEST_TIMEOUT', 'Upstream request timed out.'));
    });

    req.on('error', (err) => finishError(err));

    if (body && body.byteLength > 0) {
      req.write(body);
    }
    req.end();
  });
}

/**
 * Executes a validated HTTP request from the backend with SSRF protection,
 * DNS pinning, manual redirect validation, timeout enforcement, and size caps.
 *
 * Duration measurement (`durationMs`) captures backend execution from initial
 * DNS validation/request dispatch through reading the complete response body
 * (including any followed redirects).
 */
export async function executeHttpRequest(
  payload: ExecuteRequestPayload,
  options: ExecutionOptions,
): Promise<ApiExecutionResult> {
  const effectiveTimeout = Math.min(
    payload.timeoutMs ?? options.timeoutMs,
    options.timeoutMs,
  );
  const maxRedirects = options.maxRedirects ?? DEFAULT_MAX_REDIRECTS;
  const startedAt = performance.now();
  const deadline = startedAt + effectiveTimeout;

  try {
    let currentUrl = buildTargetUrl(payload);
    let currentMethod: string = payload.method;
    let currentHeaders = buildHeaders(payload);
    let currentBody = buildRequestBody(payload, currentHeaders);

    for (let redirectCount = 0; redirectCount <= maxRedirects; redirectCount++) {
      const remaining = deadline - performance.now();
      if (remaining <= 0) {
        throw new ExecutionError(504, 'REQUEST_TIMEOUT', 'Upstream request timed out.');
      }

      const resolved = await resolveAndValidateHost(
        currentUrl.hostname,
        options.allowLocalTargets,
      );

      const hop = await sendSingleHop(
        currentUrl,
        currentMethod,
        currentHeaders,
        currentBody,
        resolved,
        remaining,
        options.maxResponseBytes,
        options.signal,
      );

      const location = hop.headers['location'];
      const locationStr = Array.isArray(location) ? location[0] : location;

      if (REDIRECT_STATUSES.has(hop.status) && locationStr) {
        if (redirectCount >= maxRedirects) {
          throw new ExecutionError(
            502,
            'TOO_MANY_REDIRECTS',
            `Exceeded maximum redirect limit of ${maxRedirects}.`,
          );
        }

        const nextUrl = validateUrlProtocol(new URL(locationStr, currentUrl).toString());

        // Strip Authorization header when redirecting across origins
        if (nextUrl.origin !== currentUrl.origin) {
          const stripped: Record<string, string> = {};
          for (const [k, v] of Object.entries(currentHeaders)) {
            if (k.toLowerCase() !== 'authorization') {
              stripped[k] = v;
            }
          }
          currentHeaders = stripped;
        }

        if (hop.status === 303 || ((hop.status === 301 || hop.status === 302) && currentMethod === 'POST')) {
          currentMethod = 'GET';
          currentBody = null;
        }

        currentUrl = nextUrl;
        continue;
      }

      const durationMs = Math.max(0, performance.now() - startedAt);
      const contentTypeHeader = hop.headers['content-type'];
      const contentType = Array.isArray(contentTypeHeader)
        ? contentTypeHeader[0] ?? ''
        : contentTypeHeader ?? '';

      const binary = isBinaryContentType(contentType);
      if (binary) {
        return {
          status: hop.status,
          statusText: hop.statusText,
          headers: hop.headers,
          body: hop.buffer.toString('base64'),
          rawBody: `[Binary response — ${hop.sizeBytes} bytes, content-type: ${contentType}]`,
          contentType,
          durationMs,
          sizeBytes: hop.sizeBytes,
          isBinary: true,
        };
      }

      const rawBody = hop.buffer.toString('utf8');
      let parsedBody: unknown = rawBody;
      if (contentType.toLowerCase().includes('json') && rawBody.trim().length > 0) {
        try {
          parsedBody = JSON.parse(rawBody);
        } catch {
          parsedBody = rawBody;
        }
      }

      return {
        status: hop.status,
        statusText: hop.statusText,
        headers: hop.headers,
        body: parsedBody,
        rawBody,
        contentType,
        durationMs,
        sizeBytes: hop.sizeBytes,
      };
    }

    throw new ExecutionError(
      502,
      'TOO_MANY_REDIRECTS',
      `Exceeded maximum redirect limit of ${maxRedirects}.`,
    );
  } catch (err) {
    throw mapNetworkError(err);
  }
}
