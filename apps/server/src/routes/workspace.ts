import { Router } from 'express';
import { z } from 'zod';
import {
  authConfigSchema,
  bodyConfigSchema,
  httpMethodSchema,
  keyValueRowSchema,
} from '@reqo/shared';
import { getPrisma } from '../config/prisma.js';
import { requireAuth, type AuthenticatedRequest } from '../middleware/requireAuth.js';

export const workspaceRouter = Router();

workspaceRouter.use(requireAuth);

const guestImportSchema = z.object({
  collections: z.array(
    z.object({
      id: z.string(),
      name: z.string().min(1).max(120),
      description: z.string().max(500).optional(),
    }),
  ),
  folders: z.array(
    z.object({
      id: z.string(),
      name: z.string().min(1).max(120),
      collectionId: z.string(),
      parentId: z.string().optional(),
    }),
  ),
  requests: z.array(
    z.object({
      name: z.string().min(1).max(160),
      collectionId: z.string(),
      folderId: z.string().optional(),
      config: z.object({
        method: httpMethodSchema,
        url: z.string().max(4096),
        params: z.array(keyValueRowSchema),
        headers: z.array(keyValueRowSchema),
        auth: authConfigSchema,
        body: bodyConfigSchema,
      }),
    }),
  ),
  environments: z.array(
    z.object({
      name: z.string().min(1).max(80),
      variables: z.array(
        z.object({
          key: z.string().max(120),
          value: z.string().max(4096),
          isSecret: z.boolean(),
          enabled: z.boolean(),
        }),
      ),
    }),
  ),
});

async function getOrCreatePrimaryWorkspace(userId: string) {
  const prisma = getPrisma();
  if (!prisma) return null;
  const existing = await prisma.workspace.findFirst({
    where: { ownerId: userId },
    orderBy: { createdAt: 'asc' },
  });
  if (existing) return existing;
  return prisma.workspace.create({
    data: { name: 'Personal workspace', ownerId: userId },
  });
}

workspaceRouter.get('/', async (req: AuthenticatedRequest, res, next) => {
  try {
    const prisma = getPrisma();
    if (!prisma || !req.user) {
      res.status(503).json({
        error: { code: 'DB_NOT_CONFIGURED', message: 'Database is not configured.' },
      });
      return;
    }

    const workspace = await getOrCreatePrimaryWorkspace(req.user.sub);
    if (!workspace) {
      res.status(503).json({
        error: { code: 'DB_NOT_CONFIGURED', message: 'Database is not configured.' },
      });
      return;
    }

    const [collections, environments, history] = await Promise.all([
      prisma.collection.findMany({
        where: { workspaceId: workspace.id },
        include: { folders: true, requests: true },
        orderBy: { createdAt: 'asc' },
      }),
      prisma.environment.findMany({
        where: { workspaceId: workspace.id },
        include: { variables: true },
        orderBy: { createdAt: 'asc' },
      }),
      prisma.requestHistory.findMany({
        where: { workspaceId: workspace.id },
        orderBy: { executedAt: 'desc' },
        take: 100,
      }),
    ]);

    res.json({ workspace, collections, environments, history });
  } catch (err) {
    next(err);
  }
});

/**
 * Explicit, additive import of a guest localStorage workspace into the signed-in user's account.
 * Never overwrites or deletes existing account data.
 */
workspaceRouter.post('/import', async (req: AuthenticatedRequest, res, next) => {
  try {
    const prisma = getPrisma();
    if (!prisma || !req.user) {
      res.status(503).json({
        error: { code: 'DB_NOT_CONFIGURED', message: 'Database is not configured.' },
      });
      return;
    }

    const payload = guestImportSchema.parse(req.body);
    const workspace = await getOrCreatePrimaryWorkspace(req.user.sub);
    if (!workspace) {
      res.status(503).json({
        error: { code: 'DB_NOT_CONFIGURED', message: 'Database is not configured.' },
      });
      return;
    }

    const result = await prisma.$transaction(async (tx) => {
      const colMap = new Map<string, string>();
      const fldMap = new Map<string, string>();

      for (const col of payload.collections) {
        const created = await tx.collection.create({
          data: {
            workspaceId: workspace.id,
            name: col.name,
            description: col.description,
          },
        });
        colMap.set(col.id, created.id);
      }

      for (const fld of payload.folders) {
        const mappedCol = colMap.get(fld.collectionId);
        if (!mappedCol) continue;
        const created = await tx.folder.create({
          data: {
            collectionId: mappedCol,
            name: fld.name,
          },
        });
        fldMap.set(fld.id, created.id);
      }

      let importedRequests = 0;
      for (const r of payload.requests) {
        const mappedCol = colMap.get(r.collectionId);
        if (!mappedCol) continue;
        await tx.savedRequest.create({
          data: {
            collectionId: mappedCol,
            folderId: r.folderId ? fldMap.get(r.folderId) ?? null : null,
            name: r.name,
            method: r.config.method,
            url: r.config.url,
            paramsJson: r.config.params,
            headersJson: r.config.headers,
            authJson: r.config.auth,
            bodyJson: r.config.body,
          },
        });
        importedRequests += 1;
      }

      let importedEnvs = 0;
      for (const envItem of payload.environments) {
        const validVars = envItem.variables.filter((v) => v.key.trim().length > 0);
        await tx.environment.create({
          data: {
            workspaceId: workspace.id,
            name: `${envItem.name} (Imported)`,
            variables: {
              create: validVars.map((v) => ({
                key: v.key.trim(),
                value: v.value,
                isSecret: v.isSecret,
                enabled: v.enabled,
              })),
            },
          },
        });
        importedEnvs += 1;
      }

      return {
        collections: colMap.size,
        requests: importedRequests,
        environments: importedEnvs,
      };
    });

    res.status(201).json({ imported: result });
  } catch (err) {
    next(err);
  }
});

// ---- Authenticated CRUD sync endpoints (all scoped to owner's primary workspace) ----

const collectionBodySchema = z.object({
  name: z.string().trim().min(1).max(120),
  description: z.string().max(500).optional(),
});

workspaceRouter.post('/collections', async (req: AuthenticatedRequest, res, next) => {
  try {
    const prisma = getPrisma();
    if (!prisma || !req.user) {
      res.status(503).json({ error: { code: 'DB_NOT_CONFIGURED', message: 'Database is not configured.' } });
      return;
    }
    const body = collectionBodySchema.parse(req.body);
    const workspace = await getOrCreatePrimaryWorkspace(req.user.sub);
    if (!workspace) {
      res.status(503).json({ error: { code: 'DB_NOT_CONFIGURED', message: 'Database is not configured.' } });
      return;
    }
    const created = await prisma.collection.create({
      data: { workspaceId: workspace.id, name: body.name, description: body.description },
    });
    res.status(201).json({ collection: created });
  } catch (err) {
    next(err);
  }
});

workspaceRouter.delete('/collections/:id', async (req: AuthenticatedRequest, res, next) => {
  try {
    const prisma = getPrisma();
    if (!prisma || !req.user) {
      res.status(503).json({ error: { code: 'DB_NOT_CONFIGURED', message: 'Database is not configured.' } });
      return;
    }
    const id = String(req.params.id);
    const deleted = await prisma.collection.deleteMany({
      where: { id, workspace: { ownerId: req.user.sub } },
    });
    if (deleted.count === 0) {
      res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Collection not found.' } });
      return;
    }
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

const savedRequestBodySchema = z.object({
  collectionId: z.string().min(1),
  folderId: z.string().optional(),
  name: z.string().trim().min(1).max(160),
  config: z.object({
    method: httpMethodSchema,
    url: z.string().max(4096),
    params: z.array(keyValueRowSchema),
    headers: z.array(keyValueRowSchema),
    auth: authConfigSchema,
    body: bodyConfigSchema,
  }),
});

workspaceRouter.post('/requests', async (req: AuthenticatedRequest, res, next) => {
  try {
    const prisma = getPrisma();
    if (!prisma || !req.user) {
      res.status(503).json({ error: { code: 'DB_NOT_CONFIGURED', message: 'Database is not configured.' } });
      return;
    }
    const body = savedRequestBodySchema.parse(req.body);
    const ownedCol = await prisma.collection.findFirst({
      where: { id: body.collectionId, workspace: { ownerId: req.user.sub } },
    });
    if (!ownedCol) {
      res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Collection not found.' } });
      return;
    }
    const created = await prisma.savedRequest.create({
      data: {
        collectionId: ownedCol.id,
        folderId: body.folderId ?? null,
        name: body.name,
        method: body.config.method,
        url: body.config.url,
        paramsJson: body.config.params,
        headersJson: body.config.headers,
        authJson: body.config.auth,
        bodyJson: body.config.body,
      },
    });
    res.status(201).json({ request: created });
  } catch (err) {
    next(err);
  }
});

workspaceRouter.delete('/requests/:id', async (req: AuthenticatedRequest, res, next) => {
  try {
    const prisma = getPrisma();
    if (!prisma || !req.user) {
      res.status(503).json({ error: { code: 'DB_NOT_CONFIGURED', message: 'Database is not configured.' } });
      return;
    }
    const id = String(req.params.id);
    const deleted = await prisma.savedRequest.deleteMany({
      where: { id, collection: { workspace: { ownerId: req.user.sub } } },
    });
    if (deleted.count === 0) {
      res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Request not found.' } });
      return;
    }
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

const historyBodySchema = z.object({
  method: httpMethodSchema,
  url: z.string().max(4096),
  status: z.number().int().nullable(),
  durationMs: z.number().nullable(),
});

workspaceRouter.post('/history', async (req: AuthenticatedRequest, res, next) => {
  try {
    const prisma = getPrisma();
    if (!prisma || !req.user) {
      res.status(503).json({ error: { code: 'DB_NOT_CONFIGURED', message: 'Database is not configured.' } });
      return;
    }
    const body = historyBodySchema.parse(req.body);
    const workspace = await getOrCreatePrimaryWorkspace(req.user.sub);
    if (!workspace) {
      res.status(503).json({ error: { code: 'DB_NOT_CONFIGURED', message: 'Database is not configured.' } });
      return;
    }
    const created = await prisma.requestHistory.create({
      data: {
        workspaceId: workspace.id,
        method: body.method,
        url: body.url,
        status: body.status,
        durationMs: body.durationMs,
      },
    });
    res.status(201).json({ entry: created });
  } catch (err) {
    next(err);
  }
});
