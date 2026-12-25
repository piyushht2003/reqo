import { describe, expect, it } from 'vitest';
import request from 'supertest';
import { createApp } from '../app.js';

describe('server routes (Phase 2)', () => {
  const app = createApp();

  it('GET /api/health returns service status', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      status: 'ok',
      service: 'reqo-server',
    });
  });

  it('POST /api/execute validates payload and returns 400 on missing URL', async () => {
    const res = await request(app).post('/api/execute').send({
      method: 'GET',
      url: '',
    });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('POST /api/execute blocks loopback targets in hosted mode', async () => {
    const res = await request(app).post('/api/execute').send({
      method: 'GET',
      url: 'http://127.0.0.1:8080/secret',
    });
    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('SSRF_BLOCKED');
  });

  it('POST /api/execute blocks cloud metadata IP in hosted mode', async () => {
    const res = await request(app).post('/api/execute').send({
      method: 'GET',
      url: 'http://169.254.169.254/latest/meta-data/',
    });
    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('SSRF_BLOCKED');
  });

  it('POST /api/execute rejects non-HTTP protocols', async () => {
    const res = await request(app).post('/api/execute').send({
      method: 'GET',
      url: 'file:///etc/passwd',
    });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('UNSUPPORTED_PROTOCOL');
  });

  it('GET /api/demo lists allowlisted demo endpoints', async () => {
    const res = await request(app).get('/api/demo');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.endpoints)).toBe(true);
    expect(res.body.endpoints.length).toBe(3);
  });

  it('POST /api/demo rejects arbitrary non-allowlisted endpoints', async () => {
    const res = await request(app).post('/api/demo').send({
      endpointId: 'https://evil.example.com',
    });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });
});
