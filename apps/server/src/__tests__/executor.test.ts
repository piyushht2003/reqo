import http from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { executeHttpRequest, ExecutionError } from '../services/executor.js';

describe('executeHttpRequest', () => {
  let server: http.Server;
  let baseUrl: string;

  beforeAll(async () => {
    server = http.createServer((req, res) => {
      const url = new URL(req.url ?? '/', 'http://127.0.0.1');

      if (url.pathname === '/json') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(
          JSON.stringify({
            method: req.method,
            query: url.search,
            auth: req.headers['authorization'] ?? null,
            apiKey: req.headers['x-api-key'] ?? null,
            custom: req.headers['x-custom'] ?? null,
          }),
        );
        return;
      }

      if (url.pathname === '/echo' && req.method === 'POST') {
        const chunks: Buffer[] = [];
        req.on('data', (c: Buffer) => chunks.push(c));
        req.on('end', () => {
          res.writeHead(201, { 'Content-Type': 'application/json' });
          res.end(Buffer.concat(chunks));
        });
        return;
      }

      if (url.pathname === '/not-found') {
        res.writeHead(404, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'missing' }));
        return;
      }

      if (url.pathname === '/redirect') {
        res.writeHead(302, { Location: '/json' });
        res.end();
        return;
      }

      if (url.pathname === '/large') {
        res.writeHead(200, { 'Content-Type': 'text/plain' });
        res.end('x'.repeat(2048));
        return;
      }

      if (url.pathname === '/slow') {
        setTimeout(() => {
          res.writeHead(200, { 'Content-Type': 'text/plain' });
          res.end('done');
        }, 500);
        return;
      }

      res.writeHead(200, { 'Content-Type': 'text/plain' });
      res.end('ok');
    });

    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
    const addr = server.address() as AddressInfo;
    baseUrl = `http://127.0.0.1:${addr.port}`;
  });

  afterAll(async () => {
    await new Promise<void>((resolve, reject) =>
      server.close((err) => (err ? reject(err) : resolve())),
    );
  });

  it('executes GET JSON request with Bearer auth and custom header', async () => {
    const result = await executeHttpRequest(
      {
        method: 'GET',
        url: `${baseUrl}/json?tag=a`,
        params: [],
        headers: [{ id: '1', key: 'X-Custom', value: 'reqo-test', description: '', enabled: true }],
        auth: {
          type: 'bearer',
          bearer: { token: 'test-token' },
          basic: { username: '', password: '' },
          apiKey: { key: '', value: '', addTo: 'header' },
        },
      },
      { timeoutMs: 5000, maxResponseBytes: 1024 * 1024, allowLocalTargets: true },
    );

    expect(result.status).toBe(200);
    expect(result.durationMs).toBeGreaterThanOrEqual(0);
    expect(result.sizeBytes).toBeGreaterThan(0);
    expect(result.body).toEqual({
      method: 'GET',
      query: '?tag=a',
      auth: 'Bearer test-token',
      apiKey: null,
      custom: 'reqo-test',
    });
  });

  it('preserves upstream 404 status instead of throwing', async () => {
    const result = await executeHttpRequest(
      { method: 'GET', url: `${baseUrl}/not-found`, params: [], headers: [] },
      { timeoutMs: 5000, maxResponseBytes: 1024 * 1024, allowLocalTargets: true },
    );

    expect(result.status).toBe(404);
    expect(result.body).toEqual({ error: 'missing' });
  });

  it('sends POST JSON body and returns 201', async () => {
    const result = await executeHttpRequest(
      {
        method: 'POST',
        url: `${baseUrl}/echo`,
        params: [],
        headers: [],
        body: { mode: 'json', raw: '{"hello":"reqo"}', formRows: [] },
      },
      { timeoutMs: 5000, maxResponseBytes: 1024 * 1024, allowLocalTargets: true },
    );

    expect(result.status).toBe(201);
    expect(result.body).toEqual({ hello: 'reqo' });
  });

  it('rejects malformed JSON request body with 400', async () => {
    await expect(
      executeHttpRequest(
        {
          method: 'POST',
          url: `${baseUrl}/echo`,
          params: [],
          headers: [],
          body: { mode: 'json', raw: '{bad json}', formRows: [] },
        },
        { timeoutMs: 5000, maxResponseBytes: 1024 * 1024, allowLocalTargets: true },
      ),
    ).rejects.toMatchObject<Partial<ExecutionError>>({
      statusCode: 400,
      code: 'INVALID_REQUEST_BODY',
    });
  });

  it('follows redirects cleanly', async () => {
    const result = await executeHttpRequest(
      { method: 'GET', url: `${baseUrl}/redirect`, params: [], headers: [] },
      { timeoutMs: 5000, maxResponseBytes: 1024 * 1024, allowLocalTargets: true },
    );

    expect(result.status).toBe(200);
    expect(result.body).toMatchObject({ method: 'GET' });
  });

  it('enforces maxResponseBytes limit', async () => {
    await expect(
      executeHttpRequest(
        { method: 'GET', url: `${baseUrl}/large`, params: [], headers: [] },
        { timeoutMs: 5000, maxResponseBytes: 512, allowLocalTargets: true },
      ),
    ).rejects.toMatchObject<Partial<ExecutionError>>({
      statusCode: 413,
      code: 'RESPONSE_TOO_LARGE',
    });
  });

  it('enforces timeout limit', async () => {
    await expect(
      executeHttpRequest(
        { method: 'GET', url: `${baseUrl}/slow`, params: [], headers: [], timeoutMs: 120 },
        { timeoutMs: 5000, maxResponseBytes: 1024 * 1024, allowLocalTargets: true },
      ),
    ).rejects.toMatchObject<Partial<ExecutionError>>({
      statusCode: 504,
      code: 'REQUEST_TIMEOUT',
    });
  });
});
