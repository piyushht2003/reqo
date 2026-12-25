import { Router } from 'express';
import { z } from 'zod';
import { env } from '../config/env.js';
import { getPrisma, isDatabaseConfigured } from '../config/prisma.js';
import {
  requireAuth,
  SESSION_COOKIE_NAME,
  type AuthenticatedRequest,
} from '../middleware/requireAuth.js';
import { createSessionToken, hashPassword, verifyPassword } from '../utils/auth.js';

export const authRouter = Router();

const registerSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(254),
  name: z.string().trim().min(1).max(80),
  password: z.string().min(8).max(128),
});

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(254),
  password: z.string().min(1).max(128),
});

const COOKIE_MAX_AGE_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

function setSessionCookie(res: import('express').Response, token: string): void {
  res.cookie(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.NODE_ENV === 'production',
    maxAge: COOKIE_MAX_AGE_MS,
  });
}

authRouter.get('/status', (_req, res) => {
  const configured = isDatabaseConfigured();
  res.json({
    configured,
    mode: configured ? 'authenticated' : 'guest-only',
  });
});

authRouter.post('/register', async (req, res, next) => {
  try {
    const input = registerSchema.parse(req.body);
    const prisma = getPrisma();
    if (!prisma || !env.SESSION_SECRET) {
      res.status(503).json({
        error: {
          code: 'AUTH_NOT_CONFIGURED',
          message:
            'Accounts are not configured on this server yet. Keep using guest mode, or set DATABASE_URL and SESSION_SECRET.',
        },
      });
      return;
    }

    const existing = await prisma.user.findUnique({ where: { email: input.email } });
    if (existing) {
      res.status(409).json({
        error: {
          code: 'EMAIL_IN_USE',
          message: 'An account with this email already exists.',
        },
      });
      return;
    }

    const passwordHash = await hashPassword(input.password);
    const user = await prisma.user.create({
      data: {
        email: input.email,
        name: input.name,
        passwordHash,
        workspaces: {
          create: { name: 'Personal workspace' },
        },
        preferences: {
          create: {},
        },
      },
      include: { workspaces: true },
    });

    const token = createSessionToken({ id: user.id, email: user.email }, env.SESSION_SECRET);
    setSessionCookie(res, token);

    res.status(201).json({
      user: { id: user.id, email: user.email, name: user.name },
      workspace: user.workspaces[0] ?? null,
    });
  } catch (err) {
    next(err);
  }
});

authRouter.post('/login', async (req, res, next) => {
  try {
    const input = loginSchema.parse(req.body);
    const prisma = getPrisma();
    if (!prisma || !env.SESSION_SECRET) {
      res.status(503).json({
        error: {
          code: 'AUTH_NOT_CONFIGURED',
          message:
            'Accounts are not configured on this server yet. Keep using guest mode, or set DATABASE_URL and SESSION_SECRET.',
        },
      });
      return;
    }

    const user = await prisma.user.findUnique({
      where: { email: input.email },
      include: { workspaces: true },
    });

    if (!user || !(await verifyPassword(input.password, user.passwordHash))) {
      res.status(401).json({
        error: {
          code: 'INVALID_CREDENTIALS',
          message: 'Email or password is incorrect.',
        },
      });
      return;
    }

    const token = createSessionToken({ id: user.id, email: user.email }, env.SESSION_SECRET);
    setSessionCookie(res, token);

    res.json({
      user: { id: user.id, email: user.email, name: user.name },
      workspace: user.workspaces[0] ?? null,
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

authRouter.get('/me', requireAuth, async (req: AuthenticatedRequest, res, next) => {
  try {
    const prisma = getPrisma();
    if (!prisma || !req.user) {
      res.status(503).json({
        error: {
          code: 'AUTH_NOT_CONFIGURED',
          message: 'Database is not configured on this server.',
        },
      });
      return;
    }

    const user = await prisma.user.findUnique({
      where: { id: req.user.sub },
      select: {
        id: true,
        email: true,
        name: true,
        workspaces: { select: { id: true, name: true, updatedAt: true } },
        preferences: true,
      },
    });

    if (!user) {
      res.status(404).json({
        error: { code: 'USER_NOT_FOUND', message: 'Account not found.' },
      });
      return;
    }

    res.json({ user });
  } catch (err) {
    next(err);
  }
});
