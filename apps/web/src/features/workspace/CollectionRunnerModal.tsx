import { useRef, useState } from 'react';
import { CheckCircle2, Play, Plus, Square, Trash2, X, XCircle } from 'lucide-react';
import {
  evaluateAssertions,
  formatDuration,
  resolveRequestConfig,
  type AssertionOperator,
  type AssertionOutcome,
  type AssertionRule,
  type SavedRequest,
} from '@reqo/shared';
import { useCollectionsStore } from '../../stores/useCollectionsStore';
import { useWorkspaceStore } from '../../stores/useWorkspaceStore';
import { executeRequest } from '../../services/api';
import { getMethodColor, getMethodShort } from '../../lib/utils';

interface CollectionRunnerModalProps {
  open: boolean;
  onClose: () => void;
}

interface RunItemResult {
  requestId: string;
  name: string;
  method: SavedRequest['config']['method'];
  url: string;
  status: number | null;
  durationMs: number | null;
  error: string | null;
  assertions: AssertionOutcome[];
}

export function CollectionRunnerModal({ open, onClose }: CollectionRunnerModalProps) {
  const { collections, requests, environments } = useCollectionsStore();
  const activeEnvironmentId = useWorkspaceStore((s) => s.activeEnvironmentId);
  const activeEnv = environments.find((e) => e.id === activeEnvironmentId) ?? null;

  const [collectionId, setCollectionId] = useState(collections[0]?.id ?? '');
  const [running, setRunning] = useState(false);
  const [results, setResults] = useState<RunItemResult[]>([]);
  const [rules, setRules] = useState<AssertionRule[]>([
    { id: 'r-status', operator: 'status-equals', target: '', expected: '200', enabled: true },
    { id: 'r-dur', operator: 'duration-lt', target: '', expected: '2000', enabled: true },
  ]);

  const abortRef = useRef<AbortController | null>(null);

  if (!open) return null;

  const selectedRequests = requests.filter((r) => r.collectionId === (collectionId || collections[0]?.id));

  const addRule = () => {
    setRules((prev) => [
      ...prev,
      {
        id: `rule-${crypto.randomUUID()}`,
        operator: 'body-contains',
        target: '',
        expected: '',
        enabled: true,
      },
    ]);
  };

  const handleRun = async () => {
    if (selectedRequests.length === 0) return;
    const controller = new AbortController();
    abortRef.current = controller;
    setRunning(true);
    setResults([]);

    for (const req of selectedRequests) {
      if (controller.signal.aborted) break;
      const { resolvedConfig } = resolveRequestConfig(req.config, activeEnv);
      const outcome = await executeRequest(resolvedConfig, controller.signal);

      if (controller.signal.aborted) break;

      if (outcome.ok) {
        const assertionOutcomes = evaluateAssertions(rules, outcome.data);
        setResults((prev) => [
          ...prev,
          {
            requestId: req.id,
            name: req.name,
            method: resolvedConfig.method,
            url: resolvedConfig.url,
            status: outcome.data.status,
            durationMs: outcome.data.durationMs,
            error: null,
            assertions: assertionOutcomes,
          },
        ]);
      } else {
        setResults((prev) => [
          ...prev,
          {
            requestId: req.id,
            name: req.name,
            method: resolvedConfig.method,
            url: resolvedConfig.url,
            status: null,
            durationMs: null,
            error: `${outcome.error.code}: ${outcome.error.message}`,
            assertions: [],
          },
        ]);
      }
    }

    abortRef.current = null;
    setRunning(false);
  };

  const handleCancel = () => {
    abortRef.current?.abort();
    setRunning(false);
  };

  const totalAssertions = results.reduce((sum, r) => sum + r.assertions.length, 0);
  const passedAssertions = results.reduce(
    (sum, r) => sum + r.assertions.filter((a) => a.passed).length,
    0,
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Collection runner"
      onClick={onClose}
    >
      <div
        className="flex max-h-[86vh] w-full max-w-2xl flex-col overflow-hidden rounded-md border"
        style={{
          backgroundColor: 'var(--surface)',
          borderColor: 'var(--border)',
          color: 'var(--text-primary)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="flex shrink-0 items-center justify-between border-b px-4 py-3"
          style={{ borderColor: 'var(--border)' }}
        >
          <div className="flex items-center gap-2 text-[14px] font-semibold">
            <Play className="h-4 w-4" style={{ color: 'var(--accent)' }} />
            <span>Collection Runner &amp; Assertions</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close runner"
            className="reqo-hover inline-flex h-7 w-7 items-center justify-center rounded"
            style={{ color: 'var(--text-secondary)' }}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto p-4 text-[13px]">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="flex-1">
              <label htmlFor="runner-collection" className="mb-1 block text-[12px]" style={{ color: 'var(--text-secondary)' }}>
                Collection ({selectedRequests.length} requests)
              </label>
              <select
                id="runner-collection"
                value={collectionId || collections[0]?.id || ''}
                onChange={(e) => {
                  setCollectionId(e.target.value);
                  setResults([]);
                }}
                className="h-9 w-full rounded-[5px] border px-3 text-[13px]"
                style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}
              >
                {collections.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            {running ? (
              <button
                type="button"
                onClick={handleCancel}
                className="inline-flex h-9 items-center gap-1.5 rounded-[5px] px-4 text-[13px] font-semibold text-white"
                style={{ backgroundColor: 'var(--error)' }}
              >
                <Square className="h-3 w-3 fill-current" /> Cancel
              </button>
            ) : (
              <button
                type="button"
                disabled={selectedRequests.length === 0}
                onClick={() => void handleRun()}
                className="inline-flex h-9 items-center gap-1.5 rounded-[5px] px-5 text-[13px] font-semibold disabled:opacity-40"
                style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-fg)' }}
              >
                <Play className="h-3 w-3 fill-current" /> Run
              </button>
            )}
          </div>

          {/* Declarative Assertions */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="text-[12px] font-medium" style={{ color: 'var(--text-secondary)' }}>
                Assertions (safe declarative checks)
              </span>
              <button
                type="button"
                onClick={addRule}
                className="inline-flex items-center gap-1 text-[12px]"
                style={{ color: 'var(--accent)' }}
              >
                <Plus className="h-3 w-3" /> Add check
              </button>
            </div>

            <div className="space-y-2">
              {rules.map((rule) => (
                <div
                  key={rule.id}
                  className="flex flex-wrap items-center gap-2 rounded-[5px] border p-2"
                  style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg)' }}
                >
                  <input
                    type="checkbox"
                    checked={rule.enabled}
                    onChange={(e) =>
                      setRules((prev) =>
                        prev.map((r) => (r.id === rule.id ? { ...r, enabled: e.target.checked } : r)),
                      )
                    }
                    className="h-3.5 w-3.5 accent-[#A78BFA]"
                  />
                  <select
                    value={rule.operator}
                    onChange={(e) =>
                      setRules((prev) =>
                        prev.map((r) =>
                          r.id === rule.id ? { ...r, operator: e.target.value as AssertionOperator } : r,
                        ),
                      )
                    }
                    className="h-7 rounded border px-2 text-[12px]"
                    style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
                  >
                    <option value="status-equals">Status equals</option>
                    <option value="duration-lt">Duration &lt; ms</option>
                    <option value="body-contains">Body contains</option>
                    <option value="json-path-equals">JSON path equals</option>
                    <option value="header-exists">Header exists</option>
                  </select>

                  {(rule.operator === 'json-path-equals' || rule.operator === 'header-exists') && (
                    <input
                      type="text"
                      value={rule.target}
                      onChange={(e) =>
                        setRules((prev) =>
                          prev.map((r) => (r.id === rule.id ? { ...r, target: e.target.value } : r)),
                        )
                      }
                      placeholder={rule.operator === 'header-exists' ? 'content-type' : 'data.id'}
                      className="font-mono h-7 w-28 rounded border px-2 text-[12px]"
                      style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
                    />
                  )}

                  {rule.operator !== 'header-exists' && (
                    <input
                      type="text"
                      value={rule.expected}
                      onChange={(e) =>
                        setRules((prev) =>
                          prev.map((r) => (r.id === rule.id ? { ...r, expected: e.target.value } : r)),
                        )
                      }
                      placeholder="Expected"
                      className="font-mono h-7 min-w-[90px] flex-1 rounded border px-2 text-[12px]"
                      style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
                    />
                  )}

                  <button
                    type="button"
                    onClick={() => setRules((prev) => prev.filter((r) => r.id !== rule.id))}
                    aria-label="Remove assertion"
                    className="inline-flex h-6 w-6 items-center justify-center rounded opacity-60 hover:opacity-100"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Results */}
          {results.length > 0 && (
            <div className="space-y-2 border-t pt-4" style={{ borderColor: 'var(--border)' }}>
              <div className="flex items-center justify-between text-[12px]">
                <span className="font-medium">Results ({results.length}/{selectedRequests.length})</span>
                {totalAssertions > 0 && (
                  <span className="font-mono" style={{ color: passedAssertions === totalAssertions ? 'var(--success)' : 'var(--warning)' }}>
                    {passedAssertions}/{totalAssertions} checks passed
                  </span>
                )}
              </div>

              {results.map((item) => (
                <div
                  key={item.requestId}
                  className="rounded-[5px] border p-3"
                  style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg)' }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2">
                      <span className="font-mono text-[11px] font-semibold" style={{ color: getMethodColor(item.method) }}>
                        {getMethodShort(item.method)}
                      </span>
                      <span className="truncate font-medium">{item.name}</span>
                    </div>
                    <div className="font-mono flex shrink-0 items-center gap-2.5 text-[11px]">
                      {item.status !== null && (
                        <span style={{ color: item.status >= 200 && item.status < 300 ? 'var(--success)' : 'var(--error)' }}>
                          {item.status}
                        </span>
                      )}
                      {item.durationMs !== null && (
                        <span style={{ color: 'var(--text-secondary)' }}>
                          {formatDuration(item.durationMs)}
                        </span>
                      )}
                    </div>
                  </div>
                  {item.error && (
                    <p className="font-mono mt-1.5 text-[11px]" style={{ color: 'var(--error)' }}>
                      {item.error}
                    </p>
                  )}
                  {item.assertions.length > 0 && (
                    <div className="mt-2 space-y-1 border-t pt-2" style={{ borderColor: 'var(--border)' }}>
                      {item.assertions.map((a) => (
                        <div key={a.ruleId} className="flex items-center gap-2 text-[11px]">
                          {a.passed ? (
                            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--success)' }} />
                          ) : (
                            <XCircle className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--error)' }} />
                          )}
                          <span style={{ color: 'var(--text-primary)' }}>{a.label}</span>
                          {!a.passed && (
                            <span className="font-mono ml-auto" style={{ color: 'var(--text-muted)' }}>
                              got {a.actual}
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
