import { z } from 'zod';
import type { Collection, Folder, SavedRequest } from './types.js';
import { authConfigSchema, bodyConfigSchema, httpMethodSchema, keyValueRowSchema } from './schemas.js';

export const REQO_EXPORT_VERSION = 1 as const;

export const reqoCollectionExportSchema = z.object({
  format: z.literal('reqo-collection'),
  version: z.literal(REQO_EXPORT_VERSION),
  exportedAt: z.string(),
  secretsStripped: z.boolean(),
  collection: z.object({
    name: z.string().min(1),
    description: z.string().optional(),
  }),
  folders: z.array(
    z.object({
      id: z.string(),
      name: z.string().min(1),
      parentId: z.string().optional(),
    }),
  ),
  requests: z.array(
    z.object({
      name: z.string().min(1),
      folderId: z.string().optional(),
      config: z.object({
        method: httpMethodSchema,
        url: z.string(),
        params: z.array(keyValueRowSchema),
        headers: z.array(keyValueRowSchema),
        auth: authConfigSchema,
        body: bodyConfigSchema,
      }),
    }),
  ),
});

export type ReqoCollectionExport = z.infer<typeof reqoCollectionExportSchema>;

/**
 * Serializes a Reqo collection to JSON, stripping secret auth credentials by default.
 */
export function exportCollectionToJson(
  collection: Collection,
  folders: Folder[],
  requests: SavedRequest[],
  options: { stripSecrets?: boolean } = {},
): string {
  const stripSecrets = options.stripSecrets ?? true;

  const payload: ReqoCollectionExport = {
    format: 'reqo-collection',
    version: REQO_EXPORT_VERSION,
    exportedAt: new Date().toISOString(),
    secretsStripped: stripSecrets,
    collection: {
      name: collection.name,
      ...(collection.description ? { description: collection.description } : {}),
    },
    folders: folders.map((f) => ({
      id: f.id,
      name: f.name,
      ...(f.parentId ? { parentId: f.parentId } : {}),
    })),
    requests: requests.map((r) => ({
      name: r.name,
      ...(r.folderId ? { folderId: r.folderId } : {}),
      config: {
        method: r.config.method,
        url: r.config.url,
        params: r.config.params,
        headers: stripSecrets
          ? r.config.headers.map((h) =>
              h.key.toLowerCase() === 'authorization' || h.key.toLowerCase() === 'x-api-key'
                ? { ...h, value: '' }
                : h,
            )
          : r.config.headers,
        auth: stripSecrets
          ? {
              type: r.config.auth.type,
              bearer: { token: '' },
              basic: { username: r.config.auth.basic.username, password: '' },
              apiKey: {
                key: r.config.auth.apiKey.key,
                value: '',
                addTo: r.config.auth.apiKey.addTo,
              },
            }
          : r.config.auth,
        body: r.config.body,
      },
    })),
  };

  return JSON.stringify(payload, null, 2);
}

/**
 * Parses and validates an imported Reqo collection JSON string.
 */
export function parseImportedCollection(rawJson: string): ReqoCollectionExport {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    throw new Error('Invalid JSON file.');
  }
  return reqoCollectionExportSchema.parse(parsed);
}
