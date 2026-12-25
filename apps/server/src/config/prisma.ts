import { PrismaClient } from '@prisma/client';
import { env } from './env.js';

let prismaInstance: PrismaClient | null = null;

export function isDatabaseConfigured(): boolean {
  return Boolean(env.DATABASE_URL && env.SESSION_SECRET);
}

/**
 * Returns a shared PrismaClient instance when DATABASE_URL is configured.
 * Returns null in guest-only mode so the server runs cleanly without PostgreSQL.
 */
export function getPrisma(): PrismaClient | null {
  if (!env.DATABASE_URL) return null;
  if (!prismaInstance) {
    prismaInstance = new PrismaClient();
  }
  return prismaInstance;
}
