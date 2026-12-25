import type { NextFunction, Request, Response } from 'express';
import { env } from '../config/env.js';
import { parseCookies, verifySessionToken, type SessionTokenPayload } from '../utils/auth.js';

export const SESSION_COOKIE_NAME = 'reqo_session';

export interface AuthenticatedRequest extends Request {
  user?: SessionTokenPayload;
}

export function extractTokenFromRequest(req: Request): string | null {
  const authHeader = req.headers.authorization;
  if (authHeader?.startsWith('Bearer ')) {
    return authHeader.slice('Bearer '.length).trim();
  }
  const cookies = parseCookies(req.headers.cookie);
  return cookies[SESSION_COOKIE_NAME] ?? null;
}

export function requireAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): void {
  if (!env.SESSION_SECRET) {
    res.status(503).json({
      error: {
        code: 'AUTH_NOT_CONFIGURED',
        message: 'Authentication requires SESSION_SECRET and DATABASE_URL to be configured.',
      },
    });
    return;
  }

  const token = extractTokenFromRequest(req);
  if (!token) {
    res.status(401).json({
      error: {
        code: 'UNAUTHORIZED',
        message: 'Authentication required.',
      },
    });
    return;
  }

  const payload = verifySessionToken(token, env.SESSION_SECRET);
  if (!payload) {
    res.status(401).json({
      error: {
        code: 'INVALID_SESSION',
        message: 'Session token is invalid or expired.',
      },
    });
    return;
  }

  req.user = payload;
  next();
}
