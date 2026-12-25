import { Router } from 'express';
import { z } from 'zod';
import { env } from '../config/env.js';
import {
  requireAuth,
  SESSION_COOKIE_NAME,
  type AuthenticatedRequest,
} from '../middleware/requireAuth.js';

export const authRouter = Router();

const registerSchema = z.object({
  email: z.string().email().max(254),
  name: z.string().trim().min(1).max(80),
  password: z.string().min(8).max(128),
});

const loginSchema = z.object({
  email: z.string().email().max(254),
  password: z.string().min(1).max(128),
});

function ensureAuthConfigured() {
  return Boolean(env.DATABASE_URL && env.SESSION_SECRET);
}

authRouter.get('/status', (_req, res) => {
  res.json({
    configured: ensureAuthConfigured(),
    mode: ensureAuthConfigured() ? 'authenticated' : 'guest-only',
  });
});

authRouter.post('/register', (req, res, next) => {
  try {
    registerSchema.parse(req.body);
    if (!ensureAuthConfigured()) {
      res.status(503).json({
        error: {
          code: 'AUTH_NOT_CONFIGURED',
          message:
            'Database persistence is not configured on this server. Continue in guest mode or set DATABASE_URL and SESSION_SECRET.',
        },
      });
      return;
    }
    res.status(501).json({
      error: {
        code: 'PRISMA_CLIENT_NOT_GENERATED',
        message: 'Run Prisma generate and migrations after connecting PostgreSQL.',
      },
    });
  } catch (err) {
    next(err);
  }
});

authRouter.post('/login', (req, res, next) => {
  try {
    loginSchema.parse(req.body);
    if (!ensureAuthConfigured()) {
      res.status(503).json({
        error: {
          code: 'AUTH_NOT_CONFIGURED',
          message:
            'Database persistence is not configured on this server. Continue in guest mode or set DATABASE_URL and SESSION_SECRET.',
        },
      });
      return;
    }
    res.status(501).json({
      error: {
        code: 'PRISMA_CLIENT_NOT_GENERATED',
        message: 'Run Prisma generate and migrations after connecting PostgreSQL.',
      },
    });
  } catch (err) {
    next(err);
  }
});

authRouter.post('/logout', (_req, res) => {
  res.clearCookie(SESSION_COOKIE_NAME, {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.NODE_ENV === 'production',
  });
  res.json({ ok: true });
});

authRouter.get('/me', requireAuth, (req: AuthenticatedRequest, res) => {
  res.json({
    user: {
      id: req.user?.sub,
      email: req.user?.email,
    },
  });
});
