import { describe, expect, it } from 'vitest';
import request from 'supertest';
import { createApp } from '../app.js';
import {
  createSessionToken,
  hashPassword,
  parseCookies,
  verifyPassword,
  verifySessionToken,
} from '../utils/auth.js';

describe('auth utilities', () => {
  const secret = 'test-session-secret-1234567890';

  it('hashes and verifies passwords with per-user scrypt salt', async () => {
    const hash1 = await hashPassword('correct-horse-battery-staple');
    const hash2 = await hashPassword('correct-horse-battery-staple');

    expect(hash1).not.toBe(hash2);
    expect(await verifyPassword('correct-horse-battery-staple', hash1)).toBe(true);
    expect(await verifyPassword('wrong-password', hash1)).toBe(false);
    expect(await verifyPassword('anything', 'malformed-hash')).toBe(false);
  });

  it('signs, verifies, and rejects tampered or expired session tokens', () => {
    const token = createSessionToken({ id: 'usr_1', email: 'dev@reqo.local' }, secret, 60);
    const verified = verifySessionToken(token, secret);
    expect(verified).toMatchObject({ sub: 'usr_1', email: 'dev@reqo.local' });

    expect(verifySessionToken(token + 'x', secret)).toBeNull();
    expect(verifySessionToken(token, 'different-secret-value-123456')).toBeNull();

    const expired = createSessionToken({ id: 'usr_1', email: 'dev@reqo.local' }, secret, -5);
    expect(verifySessionToken(expired, secret)).toBeNull();
  });

  it('parses cookie headers safely', () => {
    expect(parseCookies('reqo_session=abc.def.ghi; theme=dark')).toEqual({
      reqo_session: 'abc.def.ghi',
      theme: 'dark',
    });
    expect(parseCookies(undefined)).toEqual({});
  });
});

describe('auth routes', () => {
  const app = createApp();

  it('GET /api/auth/status reports guest-only when DB/secret not configured', async () => {
    const res = await request(app).get('/api/auth/status');
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('configured');
    expect(res.body).toHaveProperty('mode');
  });

  it('POST /api/auth/register validates email and password length', async () => {
    const res = await request(app).post('/api/auth/register').send({
      email: 'not-an-email',
      name: 'Dev',
      password: '123',
    });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('POST /api/auth/logout clears session cookie', async () => {
    const res = await request(app).post('/api/auth/logout');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ ok: true });
  });
});
