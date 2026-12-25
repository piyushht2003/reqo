import { Router } from 'express';
import { executeRequestSchema } from '@reqo/shared';
import { env } from '../config/env.js';
import { executeHttpRequest, ExecutionError } from '../services/executor.js';

export const executeRouter = Router();

executeRouter.post('/', async (req, res, next) => {
  const controller = new AbortController();

  // Propagate client disconnect so upstream request is cancelled promptly.
  const onClose = () => {
    if (!res.writableEnded) {
      controller.abort();
    }
  };
  res.on('close', onClose);

  try {
    const payload = executeRequestSchema.parse(req.body);
    const result = await executeHttpRequest(payload, {
      timeoutMs: env.REQUEST_TIMEOUT_MS,
      maxResponseBytes: env.MAX_RESPONSE_BYTES,
      allowLocalTargets: env.ALLOW_LOCAL_TARGETS,
      signal: controller.signal,
    });

    if (!res.writableEnded) {
      res.status(200).json(result);
    }
  } catch (err) {
    if (res.writableEnded) return;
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
  } finally {
    res.off('close', onClose);
  }
});
