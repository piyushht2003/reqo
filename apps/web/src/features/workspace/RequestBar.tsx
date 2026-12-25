import { AlertTriangle, ArrowUpRight, ChevronDown, Save, Square } from 'lucide-react';
import { HTTP_METHODS, type HttpMethod, type RequestTab } from '@reqo/shared';
import { getMethodColor } from '../../lib/utils';

interface RequestBarProps {
  tab: RequestTab;
  resolvedUrl?: string;
  missingVariables?: string[];
  onMethodChange: (method: HttpMethod) => void;
  onUrlChange: (url: string) => void;
  onSend: () => void;
  onCancel: () => void;
  onSave: () => void;
}

export function RequestBar({
  tab,
  resolvedUrl,
  missingVariables = [],
  onMethodChange,
  onUrlChange,
  onSend,
  onCancel,
  onSave,
}: RequestBarProps) {
  const hasTemplate = tab.config.url.includes('{{');
  const showPreview = hasTemplate && resolvedUrl && resolvedUrl !== tab.config.url;

  return (
    <div className="flex shrink-0 flex-col px-6 pt-5 pb-4" style={{ backgroundColor: 'var(--bg)' }}>
      <div className="flex items-center gap-3">
      <div
        className="reqo-transition flex h-11 min-w-0 flex-1 items-center rounded-[5px] border focus-within:border-[var(--accent)]"
        style={{
          backgroundColor: 'var(--surface)',
          borderColor: 'var(--border-strong)',
        }}
      >
        <div
          className="relative flex h-full items-center border-r"
          style={{ borderColor: 'var(--border-strong)' }}
        >
          <label htmlFor="http-method" className="sr-only">
            HTTP method
          </label>
          <select
            id="http-method"
            value={tab.config.method}
            onChange={(e) => onMethodChange(e.target.value as HttpMethod)}
            className="font-mono h-full cursor-pointer appearance-none bg-transparent pr-7 pl-3 text-[13px] font-semibold focus:outline-none"
            style={{ color: getMethodColor(tab.config.method) }}
          >
            {HTTP_METHODS.map((method) => (
              <option
                key={method}
                value={method}
                style={{
                  backgroundColor: 'var(--surface)',
                  color: 'var(--text-primary)',
                }}
              >
                {method}
              </option>
            ))}
          </select>
          <ChevronDown
            className="pointer-events-none absolute right-2 h-3 w-3"
            style={{ color: getMethodColor(tab.config.method) }}
          />
        </div>

        <label htmlFor="request-url" className="sr-only">
          Request URL
        </label>
        <input
          id="request-url"
          type="text"
          value={tab.config.url}
          onChange={(e) => onUrlChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
              e.preventDefault();
              onSend();
            }
          }}
          placeholder="https://api.example.com/v1/resource"
          className="font-mono h-full min-w-0 flex-1 bg-transparent px-3.5 text-[14px] focus:outline-none"
          style={{ color: 'var(--text-primary)' }}
          spellCheck={false}
        />
      </div>

      {tab.isExecuting ? (
        <button
          type="button"
          onClick={onCancel}
          className="reqo-transition inline-flex h-9 shrink-0 items-center gap-1.5 rounded-[4px] px-4 text-[12px] font-semibold text-white hover:opacity-90"
          style={{ backgroundColor: 'var(--error)' }}
        >
          <Square className="h-3 w-3 fill-current" />
          Cancel
        </button>
      ) : (
        <button
          type="button"
          onClick={onSend}
          title="Send request (Ctrl/Cmd + Enter)"
          className="reqo-transition inline-flex h-11 min-w-[104px] shrink-0 items-center justify-center gap-1.5 rounded-[5px] px-5 text-[14px] font-bold hover:opacity-90"
          style={{
            backgroundColor: 'var(--accent)',
            color: 'var(--accent-fg)',
          }}
        >
          Send
          <ArrowUpRight className="h-3.5 w-3.5 stroke-[2.25]" />
        </button>
      )}

      <button
        type="button"
        onClick={onSave}
        title="Save request (Ctrl/Cmd + S)"
        aria-label="Save request"
        className="reqo-transition reqo-hover inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[5px] border"
        style={{
          backgroundColor: 'transparent',
          borderColor: 'var(--border)',
          color: tab.isDirty ? 'var(--accent)' : 'var(--text-muted)',
        }}
      >
        <Save className="h-3.5 w-3.5" />
      </button>
      </div>

      {(showPreview || missingVariables.length > 0) && (
        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px]">
          {showPreview && (
            <span className="font-mono truncate" style={{ color: 'var(--text-muted)' }}>
              → {resolvedUrl}
            </span>
          )}
          {missingVariables.length > 0 && (
            <span
              className="inline-flex items-center gap-1.5 text-[12px]"
              style={{ color: 'var(--warning)' }}
            >
              <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
              Unresolved: <code className="font-mono">{missingVariables.join(', ')}</code>
            </span>
          )}
        </div>
      )}
    </div>
  );
}
