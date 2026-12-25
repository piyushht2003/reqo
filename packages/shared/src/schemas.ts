import { z } from 'zod';
import { HTTP_METHODS } from './types.js';

export const httpMethodSchema = z.enum(HTTP_METHODS);

export const keyValueRowSchema = z.object({
  id: z.string().min(1),
  key: z.string(),
  value: z.string(),
  description: z.string().default(''),
  enabled: z.boolean().default(true),
});

export const authConfigSchema = z.object({
  type: z.enum(['none', 'bearer', 'basic', 'api-key']),
  bearer: z.object({
    token: z.string(),
  }),
  basic: z.object({
    username: z.string(),
    password: z.string(),
  }),
  apiKey: z.object({
    key: z.string(),
    value: z.string(),
    addTo: z.enum(['header', 'query']),
  }),
});

export const bodyConfigSchema = z.object({
  mode: z.enum(['none', 'json', 'raw', 'xml', 'form-urlencoded']),
  raw: z.string(),
  formRows: z.array(keyValueRowSchema),
});

export const executeRequestSchema = z.object({
  method: httpMethodSchema,
  url: z.string().min(1, 'URL is required').max(4096, 'URL is too long'),
  params: z.array(keyValueRowSchema).default([]),
  headers: z.array(keyValueRowSchema).default([]),
  auth: authConfigSchema.optional(),
  body: bodyConfigSchema.optional(),
  timeoutMs: z.number().int().min(100).max(30000).optional(),
});

export type ExecuteRequestPayload = z.infer<typeof executeRequestSchema>;
