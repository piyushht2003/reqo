import dns from 'node:dns/promises';
import net from 'node:net';

export class SecurityError extends Error {
  constructor(
    public readonly code: string,
    message: string,
    public readonly details?: string,
  ) {
    super(message);
    this.name = 'SecurityError';
  }
}

/**
 * Headers that must never be overridden by user-supplied request configs
 * because they control transport framing, host routing, or proxy behavior.
 */
const BLOCKED_REQUEST_HEADERS = new Set([
  'host',
  'content-length',
  'transfer-encoding',
  'connection',
  'keep-alive',
  'upgrade',
  'te',
  'trailer',
  'proxy-authorization',
  'proxy-connection',
  'expect',
]);

export function isBlockedHeader(name: string): boolean {
  const lower = name.trim().toLowerCase();
  return BLOCKED_REQUEST_HEADERS.has(lower) || lower.startsWith('proxy-');
}

export function validateUrlProtocol(rawUrl: string): URL {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw new SecurityError('INVALID_URL', 'The request URL is not a valid URL.');
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new SecurityError(
      'UNSUPPORTED_PROTOCOL',
      `Protocol "${parsed.protocol}" is not supported. Only http: and https: are allowed.`,
    );
  }

  if (parsed.username || parsed.password) {
    throw new SecurityError(
      'INVALID_URL',
      'Inline URL credentials are not allowed. Use the Authorization tab instead.',
    );
  }

  return parsed;
}

function ipv4ToInt(ip: string): number | null {
  const parts = ip.split('.');
  if (parts.length !== 4) return null;
  let result = 0;
  for (const part of parts) {
    if (!/^\d{1,3}$/.test(part)) return null;
    const num = Number(part);
    if (num < 0 || num > 255) return null;
    result = (result << 8) + num;
  }
  return result >>> 0;
}

function isBlockedIpv4(ip: string): boolean {
  const int = ipv4ToInt(ip);
  if (int === null) return true;

  const ranges: Array<[number, number]> = [
    [0x00000000, 0x00ffffff], // 0.0.0.0/8 (unspecified / "this" network)
    [0x0a000000, 0x0affffff], // 10.0.0.0/8 (RFC 1918 private)
    [0x64400000, 0x647fffff], // 100.64.0.0/10 (carrier-grade NAT)
    [0x7f000000, 0x7fffffff], // 127.0.0.0/8 (loopback)
    [0xa9fe0000, 0xa9feffff], // 169.254.0.0/16 (link-local & cloud metadata)
    [0xac100000, 0xac1fffff], // 172.16.0.0/12 (RFC 1918 private)
    [0xc0000000, 0xc00000ff], // 192.0.0.0/24 (IETF protocol assignments)
    [0xc0a80000, 0xc0a8ffff], // 192.168.0.0/16 (RFC 1918 private)
    [0xc6120000, 0xc613ffff], // 198.18.0.0/15 (benchmarking)
    [0xe0000000, 0xffffffff], // 224.0.0.0/4+ (multicast & reserved)
  ];

  return ranges.some(([start, end]) => int >= start && int <= end);
}

function isBlockedIpv6(ip: string): boolean {
  const lower = ip.toLowerCase();

  // Strip zone index if present (e.g. fe80::1%eth0)
  const clean = lower.split('%')[0];

  // Unspecified or loopback
  if (clean === '::' || clean === '::1') return true;

  // IPv4-mapped IPv6 (e.g. ::ffff:127.0.0.1 or ::ffff:7f00:1)
  if (clean.startsWith('::ffff:')) {
    const rest = clean.slice('::ffff:'.length);
    if (net.isIPv4(rest)) {
      return isBlockedIpv4(rest);
    }
    const hexParts = rest.split(':');
    if (hexParts.length === 2) {
      const hi = parseInt(hexParts[0], 16);
      const lo = parseInt(hexParts[1], 16);
      if (!Number.isNaN(hi) && !Number.isNaN(lo)) {
        const mapped = `${(hi >> 8) & 0xff}.${hi & 0xff}.${(lo >> 8) & 0xff}.${lo & 0xff}`;
        return isBlockedIpv4(mapped);
      }
    }
    return true;
  }

  // Unique local addresses fc00::/7 (fc.. or fd..)
  if (clean.startsWith('fc') || clean.startsWith('fd')) return true;

  // Link-local fe80::/10 (fe80..febf)
  if (/^fe[89ab]/.test(clean)) return true;

  // Multicast ff00::/8
  if (clean.startsWith('ff')) return true;

  return false;
}

export function isBlockedIp(address: string): boolean {
  const family = net.isIP(address);
  if (family === 4) return isBlockedIpv4(address);
  if (family === 6) return isBlockedIpv6(address);
  return true;
}

export interface ResolvedAddress {
  address: string;
  family: 4 | 6;
}

/**
 * Resolves a hostname and validates every returned address against SSRF rules.
 * Returns the validated first address so the HTTP agent can pin to it and prevent DNS rebinding.
 */
export async function resolveAndValidateHost(
  hostname: string,
  allowLocalTargets: boolean,
): Promise<ResolvedAddress> {
  // Handle literal IPv6 hostnames wrapped in brackets
  const cleanHost = hostname.startsWith('[') && hostname.endsWith(']')
    ? hostname.slice(1, -1)
    : hostname;

  const ipFamily = net.isIP(cleanHost);
  if (ipFamily === 4 || ipFamily === 6) {
    if (!allowLocalTargets && isBlockedIp(cleanHost)) {
      throw new SecurityError(
        'SSRF_BLOCKED',
        'Requests to private, loopback, link-local, or reserved IP addresses are blocked in hosted mode.',
      );
    }
    return { address: cleanHost, family: ipFamily };
  }

  const lowerHost = cleanHost.toLowerCase();
  if (!allowLocalTargets && (lowerHost === 'localhost' || lowerHost.endsWith('.localhost'))) {
    throw new SecurityError(
      'SSRF_BLOCKED',
      'Requests to localhost are blocked in hosted mode.',
    );
  }

  let results: Array<{ address: string; family: number }>;
  try {
    results = await dns.lookup(cleanHost, { all: true, verbatim: true });
  } catch (err) {
    throw new SecurityError(
      'DNS_RESOLUTION_FAILED',
      `Could not resolve host "${cleanHost}".`,
      err instanceof Error ? err.message : undefined,
    );
  }

  if (results.length === 0) {
    throw new SecurityError('DNS_RESOLUTION_FAILED', `No DNS records found for "${cleanHost}".`);
  }

  if (!allowLocalTargets) {
    for (const entry of results) {
      if (isBlockedIp(entry.address)) {
        throw new SecurityError(
          'SSRF_BLOCKED',
          'Resolved IP address belongs to a private, loopback, or reserved network and is blocked in hosted mode.',
        );
      }
    }
  }

  const first = results[0];
  return {
    address: first.address,
    family: first.family === 6 ? 6 : 4,
  };
}

/**
 * Redacts sensitive header values before logging or returning diagnostic details.
 */
export function redactSensitiveHeaders(
  headers: Record<string, string | string[]>,
): Record<string, string | string[]> {
  const sensitive = new Set(['authorization', 'cookie', 'set-cookie', 'x-api-key']);
  const out: Record<string, string | string[]> = {};
  for (const [k, v] of Object.entries(headers)) {
    out[k] = sensitive.has(k.toLowerCase()) ? '[REDACTED]' : v;
  }
  return out;
}
