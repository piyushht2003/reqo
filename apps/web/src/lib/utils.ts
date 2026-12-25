import type { HttpMethod } from '@reqo/shared';

export function getMethodColor(method: HttpMethod): string {
  switch (method) {
    case 'GET':
      return 'var(--success)';
    case 'POST':
      return 'var(--warning)';
    case 'PUT':
      return 'var(--info)';
    case 'PATCH':
      return 'var(--accent)';
    case 'DELETE':
      return 'var(--error)';
    case 'HEAD':
    case 'OPTIONS':
      return 'var(--text-secondary)';
  }
}

export function getMethodShort(method: HttpMethod): string {
  if (method === 'DELETE') return 'DEL';
  if (method === 'OPTIONS') return 'OPT';
  return method;
}

export function getMethodMutedBg(method: HttpMethod): string {
  switch (method) {
    case 'GET':
      return 'var(--success-muted)';
    case 'POST':
      return 'var(--warning-muted)';
    case 'PUT':
      return 'var(--info-muted)';
    case 'PATCH':
      return 'var(--accent-muted)';
    case 'DELETE':
      return 'var(--error-muted)';
    case 'HEAD':
    case 'OPTIONS':
      return 'var(--surface-elevated)';
  }
}

export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ');
}
