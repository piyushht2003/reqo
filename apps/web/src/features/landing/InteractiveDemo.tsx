import { useState } from 'react';
import { AlertCircle, ChevronDown, Loader2, Play } from 'lucide-react';
import {
  formatBytes,
  formatDuration,
  type ApiExecutionError,
  type ApiExecutionResult,
} from '@reqo/shared';

type DemoEndpointId = 'post-item' | 'todo-item' | 'users-sample';

const DEMO_OPTIONS: Array<{ id: DemoEndpointId; label: string; url: string }> = [
  { id: 'post-item', label: 'Blog post', url: 'https://jsonplaceholder.typicode.com/posts/1' },
  { id: 'todo-item', label: 'Todo item', url: 'https://jsonplaceholder.typicode.com/todos/1' },
  {
    id: 'users-sample',
    label: 'Sample users (3)',
    url: 'https://jsonplaceholder.typicode.com/users?_limit=3',
  },
];

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? '';

export function InteractiveDemo() {
  const [endpointId, setEndpointId] = useState<DemoEndpointId>('post-item');
  const [displayMode, setDisplayMode] = useState<'pretty' | 'raw'>('pretty');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ApiExecutionResult | null>(null);
  const [error, setError] = useState<ApiExecutionError | null>(null);

  const selected = DEMO_OPTIONS.find((opt) => opt.id === endpointId) ?? DEMO_OPTIONS[0];

  const handleSendDemo = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_BASE}/api/demo`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ endpointId }),
      });
      const payload = await res.json().catch(() => null);
      if (!res.ok) {
        setResult(null);
        setError({
          code: payload?.error?.code ?? `HTTP_${res.status}`,
          message: payload?.error?.message ?? 'Could not execute demo request.',
        });
        return;
      }
      setResult(payload as ApiExecutionResult);
    } catch {
      setResult(null);
      setError({
        code: 'NETWORK_ERROR',
        message: 'Could not reach the reqo. backend server. Start it locally to execute live requests.',
      });
    } finally {
      setLoading(false);
    }
  };

  const output = result
    ? displayMode === 'raw'
      ? result.rawBody
      : typeof result.body === 'object' && result.body !== null
        ? JSON.stringify(result.body, null, 2)
        : result.rawBody
    : '';

  return (
    <div className="overflow-hidden rounded-[10px] border border-[#27272A] bg-[#0E0E11]">
      {/* URL Bar */}
      <div className="flex flex-col gap-2.5 border-b border-[#222226] p-4 sm:flex-row sm:items-center">
        <div className="flex h-10 min-w-0 flex-1 items-center rounded-[5px] border border-[#2E2E33] bg-[#141418]">
          <span className="landing-mono flex h-full shrink-0 items-center gap-1 border-r border-[#2E2E33] px-3 text-[12px] font-semibold text-[#4ADE80]">
            GET <ChevronDown className="h-3 w-3" />
          </span>
          <label htmlFor="demo-endpoint" className="sr-only">
            Demo endpoint
          </label>
          <select
            id="demo-endpoint"
            value={endpointId}
            onChange={(e) => {
              setEndpointId(e.target.value as DemoEndpointId);
              setResult(null);
              setError(null);
            }}
            className="landing-mono h-full min-w-0 flex-1 cursor-pointer bg-transparent px-3 text-[12px] text-[#E4E4E7] focus:outline-none"
          >
            {DEMO_OPTIONS.map((opt) => (
              <option
                key={opt.id}
                value={opt.id}
                style={{ backgroundColor: '#141418', color: '#F2F1ED' }}
              >
                {opt.url}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={() => void handleSendDemo()}
          disabled={loading}
          className="l-btn inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-[5px] bg-[#C4B5FD] px-5 text-[12px] font-semibold text-[#080808] hover:bg-[#D4C8FE] disabled:opacity-60"
        >
          {loading ? (
            <>
              <Loader2 className="h-3 w-3 animate-spin" /> Sending
            </>
          ) : (
            <>
              Send <Play className="h-3 w-3 fill-current" />
            </>
          )}
        </button>
      </div>

      {/* Response Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#222226] px-4 py-2.5">
        <span className="text-[12px] font-semibold text-[#F2F1ED]">Response</span>
        {result ? (
          <div className="landing-mono flex items-center gap-3 text-[11px]">
            <span className="rounded-[4px] bg-[#163024] px-2 py-0.5 font-medium text-[#4ADE80]">
              {result.status} {result.statusText}
            </span>
            <span className="text-[#A1A1AA]">{formatDuration(result.durationMs)}</span>
            <span className="text-[#A1A1AA]">{formatBytes(result.sizeBytes)}</span>
          </div>
        ) : (
          <span className="landing-mono text-[11px] text-[#666666]">Allowlisted public API</span>
        )}
      </div>

      {result && (
        <div className="flex items-center justify-between border-b border-[#1E1E22] px-4 py-2 text-[11px]">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setDisplayMode('pretty')}
              className="rounded-[4px] px-2.5 py-0.5 font-medium"
              style={{
                backgroundColor: displayMode === 'pretty' ? '#24212D' : 'transparent',
                color: displayMode === 'pretty' ? '#C4B5FD' : '#71717A',
              }}
            >
              Pretty
            </button>
            <button
              type="button"
              onClick={() => setDisplayMode('raw')}
              className="rounded-[4px] px-2.5 py-0.5 font-medium"
              style={{
                backgroundColor: displayMode === 'raw' ? '#24212D' : 'transparent',
                color: displayMode === 'raw' ? '#C4B5FD' : '#71717A',
              }}
            >
              Raw
            </button>
          </div>
          <span className="landing-mono text-[#71717A]">
            Headers ({Object.keys(result.headers).length})
          </span>
        </div>
      )}

      {/* Body */}
      <div className="min-h-[210px] bg-[#08080A] p-4">
        {!loading && !error && !result && (
          <div className="flex h-[178px] flex-col items-center justify-center text-center">
            <p className="landing-mono text-[12px] text-[#71717A]">
              Target: <span className="text-[#E4E4E7]">{selected.label}</span>
            </p>
            <p className="mt-1.5 text-[13px] text-[#71717A]">
              Click <strong className="text-[#F2F1ED]">Send</strong> to execute a live request.
            </p>
          </div>
        )}

        {loading && (
          <div className="flex h-[178px] items-center justify-center gap-2 text-[13px] text-[#A1A1AA]">
            <Loader2 className="h-4 w-4 animate-spin text-[#A78BFA]" />
            Waiting for upstream response…
          </div>
        )}

        {error && (
          <div className="flex items-start gap-2.5 rounded-[5px] border border-[#27272A] bg-[#111113] p-4 text-[13px]">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#F87171]" />
            <div>
              <div className="landing-mono text-[11px] font-semibold text-[#F87171]">
                {error.code}
              </div>
              <p className="mt-1 text-[#A1A1AA]">{error.message}</p>
            </div>
          </div>
        )}

        {result && (
          <pre className="landing-mono max-h-[260px] overflow-auto text-[12px] leading-[1.7] text-[#D4D4D8]">
            {output}
          </pre>
        )}
      </div>
    </div>
  );
}
