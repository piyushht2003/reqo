import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import {
  createDefaultRequestConfig,
  formatDuration,
  HTTP_METHODS,
  type HttpMethod,
} from '@reqo/shared';
import { useCollectionsStore } from '../../stores/useCollectionsStore';
import { useTabsStore } from '../../stores/useTabsStore';
import { getMethodColor, getMethodShort } from '../../lib/utils';
import { ConfirmDialog } from '../../components/ConfirmDialog';

export function HistoryPanel() {
  const { history, deleteHistoryEntry, clearHistory } = useCollectionsStore();
  const { openFromConfig } = useTabsStore();

  const [query, setQuery] = useState('');
  const [methodFilter, setMethodFilter] = useState<HttpMethod | 'ALL'>('ALL');
  const [confirmClear, setConfirmClear] = useState(false);

  const filtered = history.filter((entry) => {
    if (methodFilter !== 'ALL' && entry.method !== methodFilter) return false;
    if (query.trim() && !entry.url.toLowerCase().includes(query.trim().toLowerCase())) {
      return false;
    }
    return true;
  });

  return (
    <>
      <div className="flex items-center justify-between px-4 pt-5 pb-3">
        <span className="text-[14px] font-semibold" style={{ color: 'var(--text-primary)' }}>
          History
        </span>
        {history.length > 0 && (
          <button
            type="button"
            onClick={() => setConfirmClear(true)}
            className="text-[12px] hover:underline"
            style={{ color: 'var(--text-secondary)' }}
          >
            Clear
          </button>
        )}
      </div>

      <div className="space-y-2 px-4 pb-3">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Filter by URL..."
          aria-label="Search history"
          className="h-9 w-full rounded-[5px] border px-3 text-[13px] focus:outline-none"
          style={{
            backgroundColor: 'var(--surface-elevated)',
            borderColor: 'var(--border)',
            color: 'var(--text-primary)',
          }}
        />
        <select
          value={methodFilter}
          onChange={(e) => setMethodFilter(e.target.value as HttpMethod | 'ALL')}
          aria-label="Filter history by method"
          className="h-8 w-full rounded-[5px] border px-2.5 text-[12px] focus:outline-none"
          style={{
            backgroundColor: 'var(--bg)',
            borderColor: 'var(--border)',
            color: 'var(--text-secondary)',
          }}
        >
          <option value="ALL">All methods</option>
          {HTTP_METHODS.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>
      </div>

      <div className="flex-1 overflow-y-auto px-3 pb-4">
        {filtered.length === 0 ? (
          <div className="px-2 py-8 text-center text-[13px]" style={{ color: 'var(--text-muted)' }}>
            {history.length === 0 ? 'No executed requests yet.' : 'No matching history entries.'}
          </div>
        ) : (
          filtered.map((entry) => (
            <div
              key={entry.id}
              className="reqo-transition reqo-hover group mb-1 flex items-center justify-between gap-2 rounded-[5px] px-2.5 py-2"
            >
              <button
                type="button"
                onClick={() =>
                  openFromConfig(
                    entry.url.replace(/^https?:\/\//, '').slice(0, 28) || 'History request',
                    createDefaultRequestConfig({ method: entry.method, url: entry.url }),
                  )
                }
                className="min-w-0 flex-1 text-left"
              >
                <div className="flex items-center gap-2">
                  <span
                    className="font-mono w-10 shrink-0 text-[11px] font-semibold"
                    style={{ color: getMethodColor(entry.method) }}
                  >
                    {getMethodShort(entry.method)}
                  </span>
                  <span className="font-mono truncate text-[12px]" style={{ color: 'var(--text-primary)' }}>
                    {entry.url}
                  </span>
                </div>
                <div
                  className="font-mono mt-0.5 flex items-center gap-2.5 pl-12 text-[11px]"
                  style={{ color: 'var(--text-muted)' }}
                >
                  {entry.status !== null ? (
                    <span
                      style={{
                        color:
                          entry.status >= 200 && entry.status < 300
                            ? 'var(--success)'
                            : entry.status >= 400
                              ? 'var(--error)'
                              : 'var(--warning)',
                      }}
                    >
                      {entry.status}
                    </span>
                  ) : (
                    <span style={{ color: 'var(--error)' }}>Error</span>
                  )}
                  {entry.durationMs !== null && <span>{formatDuration(entry.durationMs)}</span>}
                </div>
              </button>

              <button
                type="button"
                onClick={() => deleteHistoryEntry(entry.id)}
                aria-label="Delete history entry"
                className="hidden h-6 w-6 items-center justify-center rounded group-hover:inline-flex"
                style={{ color: 'var(--text-muted)' }}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))
        )}
      </div>

      <ConfirmDialog
        open={confirmClear}
        title="Clear request history?"
        description="All recorded history entries will be removed from this browser."
        confirmLabel="Clear"
        destructive
        onConfirm={() => {
          clearHistory();
          setConfirmClear(false);
        }}
        onCancel={() => setConfirmClear(false)}
      />
    </>
  );
}
