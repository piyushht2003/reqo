import { describe, expect, it } from 'vitest';
import {
  isBlockedHeader,
  isBlockedIp,
  redactSensitiveHeaders,
  SecurityError,
  validateUrlProtocol,
} from '../services/security.js';

describe('security helpers', () => {
  it('blocks private, loopback, link-local, metadata, and reserved IPv4 addresses', () => {
    expect(isBlockedIp('127.0.0.1')).toBe(true);
    expect(isBlockedIp('10.0.0.5')).toBe(true);
    expect(isBlockedIp('172.16.0.1')).toBe(true);
    expect(isBlockedIp('192.168.1.10')).toBe(true);
    expect(isBlockedIp('169.254.169.254')).toBe(true);
    expect(isBlockedIp('0.0.0.0')).toBe(true);
    expect(isBlockedIp('100.64.0.1')).toBe(true);
    expect(isBlockedIp('224.0.0.1')).toBe(true);
  });

  it('blocks loopback, private, link-local, and IPv4-mapped private IPv6 addresses', () => {
    expect(isBlockedIp('::1')).toBe(true);
    expect(isBlockedIp('::')).toBe(true);
    expect(isBlockedIp('fc00::1')).toBe(true);
    expect(isBlockedIp('fd12:3456::1')).toBe(true);
    expect(isBlockedIp('fe80::1')).toBe(true);
    expect(isBlockedIp('::ffff:127.0.0.1')).toBe(true);
    expect(isBlockedIp('::ffff:169.254.169.254')).toBe(true);
    expect(isBlockedIp('::ffff:7f00:1')).toBe(true);
  });

  it('allows public IPv4 and IPv6 addresses', () => {
    expect(isBlockedIp('93.184.216.34')).toBe(false);
    expect(isBlockedIp('1.1.1.1')).toBe(false);
    expect(isBlockedIp('8.8.8.8')).toBe(false);
    expect(isBlockedIp('2606:2800:220:1:248:1893:25c8:1946')).toBe(false);
  });

  it('validates HTTP/HTTPS protocols and rejects inline credentials', () => {
    expect(validateUrlProtocol('https://api.example.com/v1').hostname).toBe('api.example.com');
    expect(() => validateUrlProtocol('ftp://example.com')).toThrow(SecurityError);
    expect(() => validateUrlProtocol('https://user:pass@example.com')).toThrow(SecurityError);
    expect(() => validateUrlProtocol('not a url')).toThrow(SecurityError);
  });

  it('blocks unsafe transport-level headers', () => {
    expect(isBlockedHeader('Host')).toBe(true);
    expect(isBlockedHeader('content-length')).toBe(true);
    expect(isBlockedHeader('Transfer-Encoding')).toBe(true);
    expect(isBlockedHeader('Proxy-Authorization')).toBe(true);
    expect(isBlockedHeader('X-Custom-Header')).toBe(false);
    expect(isBlockedHeader('Authorization')).toBe(false);
  });

  it('redacts sensitive headers for diagnostics', () => {
    expect(
      redactSensitiveHeaders({
        Authorization: 'Bearer secret',
        'X-API-Key': 'abc',
        'Content-Type': 'application/json',
      }),
    ).toEqual({
      Authorization: '[REDACTED]',
      'X-API-Key': '[REDACTED]',
      'Content-Type': 'application/json',
    });
  });
});
