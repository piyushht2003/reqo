import type { ApiExecutionError, ApiExecutionResult, RequestConfig } from '@reqo/shared';

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? '';

export type ExecuteApiOutcome =
  | { ok: true; data: ApiExecutionResult }
  | { ok: false; error: ApiExecutionError };

export async function executeRequest(
  config: RequestConfig,
  signal: AbortSignal,
): Promise<ExecuteApiOutcome> {
  try {
    const res = await fetch(`${API_BASE}/api/execute`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(config),
      signal,
    });

    const payload = await res.json().catch(() => null);

    if (!res.ok) {
      return {
        ok: false,
        error: {
          code: payload?.error?.code ?? `HTTP_${res.status}`,
          message:
            payload?.error?.message ??
            `Server returned ${res.status} ${res.statusText || 'Error'}.`,
          details: payload?.error?.details,
        },
      };
    }

    return { ok: true, data: payload as ApiExecutionResult };
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      return {
        ok: false,
        error: {
          code: 'REQUEST_CANCELLED',
          message: 'Request was cancelled.',
        },
      };
    }
    return {
      ok: false,
      error: {
        code: 'NETWORK_ERROR',
        message: 'Could not reach the reqo. backend server.',
        details: err instanceof Error ? err.message : undefined,
      },
    };
  }
}
