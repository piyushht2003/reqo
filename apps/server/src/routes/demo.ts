import { Router } from 'express';
import { z } from 'zod';
import { env } from '../config/env.js';
import { executeHttpRequest, ExecutionError } from '../services/executor.js';

export const demoRouter = Router();

/**
 * Strictly allowlisted public read-only endpoints for the landing page demo.
 * Prevents the demo route from ever acting as an unrestricted public proxy.
 */
const DEMO_ENDPOINTS = {
  'todo-item': {
    label: 'Get todo item',
    method: 'GET' as const,
    url: 'https://jsonplaceholder.typicode.com/todos/1',
  },
  'users-sample': {
    label: 'List sample users',
    method: 'GET' as const,
    url: 'https://jsonplaceholder.typicode.com/users?_limit=3',
  },
  'post-item': {
    label: 'Get blog post',
    method: 'GET' as const,
    url: 'https://jsonplaceholder.typicode.com/posts/1',
  },
};

const demoRequestSchema = z.object({
  endpointId: z.enum(['todo-item', 'users-sample', 'post-item']),
});

demoRouter.get('/', (_req, res) => {
  res.json({
    endpoints: Object.entries(DEMO_ENDPOINTS).map(([id, item]) => ({
      id,
      label: item.label,
      method: item.method,
      url: item.url,
    })),
  });
});

demoRouter.post('/', async (req, res, next) => {
  try {
    const { endpointId } = demoRequestSchema.parse(req.body);
    const target = DEMO_ENDPOINTS[endpointId];

    const result = await executeHttpRequest(
      {
        method: target.method,
        url: target.url,
        params: [],
        headers: [
          {
            id: 'demo-accept',
            key: 'Accept',
            value: 'application/json',
            description: '',
            enabled: true,
          },
        ],
      },
      {
        timeoutMs: Math.min(env.REQUEST_TIMEOUT_MS, 10000),
        maxResponseBytes: Math.min(env.MAX_RESPONSE_BYTES, 256 * 1024),
        allowLocalTargets: false,
      },
    );

    res.status(200).json(result);
  } catch (err) {
    if (err instanceof ExecutionError) {
      res.status(err.statusCode).json({
        error: {
          code: err.code,
          message: err.message,
          ...(err.details ? { details: err.details } : {}),
        },
      });
      return;
    }
    next(err);
  }
});
