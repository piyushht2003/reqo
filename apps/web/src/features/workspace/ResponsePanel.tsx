import { useMemo, useState } from 'react';
import Editor from '@monaco-editor/react';
import { AlertCircle, Check, Copy, Download, Search, Terminal } from 'lucide-react';
import { formatBytes, formatDuration, getStatusCategory, type RequestTab } from '@reqo/shared';
import { useThemeStore } from '../../stores/useThemeStore';
import {
  registerReqoMonacoThemes,
  REQO_DARK_THEME,
  REQO_LIGHT_THEME,
} from '../../lib/monacoTheme';

type ResponseTab = 'body' | 'headers';
type DisplayMode = 'pretty' | 'raw' | 'preview';

interface ResponsePanelProps {
  tab: RequestTab;
}

export function ResponsePanel({ tab }: ResponsePanelProps) {
  const theme = useThemeStore((s) => s.theme);
  const [activeTab, setActiveTab] = useState<ResponseTab>('body');
  const [displayMode, setDisplayMode] = useState<DisplayMode>('pretty');
  const [copied, setCopied] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const { response, error, isExecuting } = tab;

  const formattedBody = useMemo(() => {
    if (!response) return '';
    if (displayMode === 'raw') return response.rawBody;
    if (typeof response.body === 'object' && response.body !== null) {
      return JSON.stringify(response.body, null, 2);
    }
    return response.rawBody;
  }, [response, displayMode]);

  const statusStyles = useMemo(() => {
    if (!response) return { color: 'var(--text-secondary)', bg: 'transparent' };
    const cat = getStatusCategory(response.status);
    if (cat === 'success') return { color: 'var(--success)', bg: 'var(--success-muted)' };
    if (cat === 'redirect' || cat === 'info') return { color: 'var(--warning)', bg: 'var(--warning-muted)' };
    if (cat === 'client-error' || cat === 'server-error') return { color: 'var(--error)', bg: 'var(--error-muted)' };
    return { color: 'var(--text-secondary)', bg: 'var(--surface-elevated)' };
  }, [response]);

  const headerEntries = useMemo(() => {
    if (!response) return [];
    return Object.entries(response.headers);
  }, [response]);

  const handleCopy = async () => {
    if (!response) return;
    await navigator.clipboard.writeText(formattedBody);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const handleDownload = () => {
    if (!response) return;
    const blob = new Blob([formattedBody], { type: response.contentType || 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `reqo-response-${response.status}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const isHtml = response?.contentType?.toLowerCase().includes('text/html') ?? false;
  const isJson = response?.contentType?.toLowerCase().includes('json') ?? false;

  return (
    <div className="flex h-full min-h-0 flex-col" style={{ backgroundColor: 'var(--bg)' }}>
      <div
        className="flex h-12 shrink-0 items-center justify-between px-6"
        style={{ backgroundColor: 'var(--bg)' }}
      >
        <span className="text-[15px] font-semibold" style={{ color: 'var(--text-primary)' }}>
          Response
        </span>

        {response && (
          <div className="flex items-center gap-3">
            <div className="font-mono flex items-center gap-3 text-[13px]">
              <span
                className="rounded-[3px] px-2.5 py-0.5 text-[12px] font-semibold"
                style={{ color: statusStyles.color, backgroundColor: statusStyles.bg }}
              >
                {response.status} {response.statusText}
              </span>
              <span style={{ color: 'var(--text-secondary)' }}>
                {formatDuration(response.durationMs)}
              </span>
              <span style={{ color: 'var(--text-secondary)' }}>
                {formatBytes(response.sizeBytes)}
              </span>
            </div>

            <div className="flex items-center gap-1">
              <div
                className="hidden h-6 items-center gap-1 rounded-[3px] border px-1.5 sm:flex"
                style={{ borderColor: 'var(--border)', backgroundColor: 'var(--surface)' }}
              >
                <Search className="h-3 w-3" style={{ color: 'var(--text-muted)' }} />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Find..."
                  aria-label="Search within response"
                  className="font-mono w-20 bg-transparent text-[11px] focus:outline-none"
                />
              </div>
              <button
                type="button"
                onClick={handleCopy}
                aria-label="Copy response"
                title="Copy response"
                className="reqo-transition reqo-hover inline-flex h-6 w-6 items-center justify-center rounded opacity-70 hover:opacity-100"
                style={{ color: 'var(--text-secondary)' }}
              >
                {copied ? <Check className="h-3.5 w-3.5" style={{ color: 'var(--success)' }} /> : <Copy className="h-3.5 w-3.5" />}
              </button>
              <button
                type="button"
                onClick={handleDownload}
                aria-label="Download response"
                title="Download response"
                className="reqo-transition reqo-hover inline-flex h-6 w-6 items-center justify-center rounded opacity-70 hover:opacity-100"
                style={{ color: 'var(--text-secondary)' }}
              >
                <Download className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {isExecuting && (
        <div className="flex flex-1 flex-col items-center justify-center gap-2 p-6 text-xs" style={{ color: 'var(--text-secondary)' }}>
          <div
            className="h-5 w-5 animate-spin rounded-full border-2 border-t-transparent"
            style={{ borderColor: 'var(--accent)', borderTopColor: 'transparent' }}
          />
          <span>Sending request...</span>
        </div>
      )}

      {!isExecuting && error && (
        <div className="flex flex-1 items-center justify-center p-6">
          <div
            className="w-full max-w-md rounded-md border p-4 text-xs"
            style={{
              backgroundColor: 'var(--surface)',
              borderColor: 'var(--border)',
            }}
          >
            <div className="flex items-start gap-2.5">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" style={{ color: 'var(--error)' }} />
              <div className="min-w-0 flex-1">
                <div className="font-mono text-[11px] font-semibold" style={{ color: 'var(--error)' }}>
                  {error.code}
                </div>
                <p className="mt-1" style={{ color: 'var(--text-primary)' }}>
                  {error.message}
                </p>
                {error.details && (
                  <p className="font-mono mt-1.5 break-all text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                    {error.details}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {!isExecuting && !error && !response && (
        <div className="flex flex-1 flex-col items-center justify-center gap-2 p-6 text-center">
          <Terminal className="h-6 w-6 opacity-40" style={{ color: 'var(--text-secondary)' }} />
          <p className="text-xs font-medium" style={{ color: 'var(--text-primary)' }}>
            Ready to inspect
          </p>
          <p className="max-w-xs text-[11px]" style={{ color: 'var(--text-secondary)' }}>
            Enter a request URL and press{' '}
            <kbd className="font-mono rounded border px-1 py-0.5" style={{ borderColor: 'var(--border)' }}>
              Ctrl / Cmd + Enter
            </kbd>{' '}
            or click Send.
          </p>
        </div>
      )}

      {!isExecuting && !error && response && (
        <>
          <div
            className="flex h-10 shrink-0 items-center justify-between border-b px-6"
            style={{ borderColor: 'var(--border)' }}
          >
            <div className="flex h-full items-center gap-5" role="tablist" aria-label="Response sections">
              {(
                [
                  { id: 'body', label: 'Body' },
                  { id: 'headers', label: `Headers (${headerEntries.length})` },
                ] as Array<{ id: ResponseTab; label: string }>
              ).map((item) => {
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveTab(item.id)}
                    className="relative flex h-full items-center px-3 text-[13px] font-medium"
                    style={{
                      color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
                    }}
                  >
                    {item.label}
                    {isActive && (
                      <span
                        className="absolute inset-x-0 bottom-0 h-[1.5px]"
                        style={{ backgroundColor: 'var(--accent)' }}
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {activeTab === 'body' && (
              <div className="flex items-center gap-1 text-[11px]">
                {(['pretty', 'raw', 'preview'] as DisplayMode[]).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setDisplayMode(mode)}
                    className="rounded px-2 py-0.5 capitalize"
                    style={{
                      backgroundColor: displayMode === mode ? 'var(--accent-muted)' : 'transparent',
                      color: displayMode === mode ? 'var(--accent)' : 'var(--text-secondary)',
                    }}
                  >
                    {mode}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="min-h-0 flex-1 overflow-auto">
            {activeTab === 'body' && displayMode !== 'preview' && (
              <Editor
                height="100%"
                language={displayMode === 'pretty' && isJson ? 'json' : isHtml ? 'html' : 'plaintext'}
                beforeMount={registerReqoMonacoThemes}
                theme={theme === 'dark' ? REQO_DARK_THEME : REQO_LIGHT_THEME}
                value={formattedBody}
                options={{
                  readOnly: true,
                  minimap: { enabled: false },
                  fontSize: 14,
                  lineHeight: 24,
                  fontFamily: "'Geist Mono', ui-monospace, SFMono-Regular, monospace",
                  lineNumbersMinChars: 3,
                  scrollBeyondLastLine: false,
                  automaticLayout: true,
                  wordWrap: 'on',
                  padding: { top: 14, bottom: 14 },
                }}
              />
            )}

            {activeTab === 'body' && displayMode === 'preview' && (
              <div className="h-full w-full p-2">
                {isHtml ? (
                  <iframe
                    title="Sandboxed response preview"
                    sandbox=""
                    srcDoc={response.rawBody}
                    className="h-full w-full rounded border bg-white"
                    style={{ borderColor: 'var(--border)' }}
                  />
                ) : (
                  <div className="p-3 text-xs" style={{ color: 'var(--text-secondary)' }}>
                    Safe preview is available for HTML responses inside a restricted sandbox. Use
                    Pretty or Raw mode for this content type.
                  </div>
                )}
              </div>
            )}

            {activeTab === 'headers' && (
              <table className="w-full border-collapse text-xs">
                <thead>
                  <tr
                    className="border-b text-left text-[11px]"
                    style={{ color: 'var(--text-secondary)', borderColor: 'var(--border)' }}
                  >
                    <th className="w-1/3 px-3 py-1.5 font-medium">Header</th>
                    <th className="border-l px-3 py-1.5 font-medium" style={{ borderColor: 'var(--border)' }}>
                      Value
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {headerEntries.map(([key, value]) => (
                    <tr key={key} className="border-b" style={{ borderColor: 'var(--border)' }}>
                      <td className="font-mono px-3 py-1.5" style={{ color: 'var(--text-primary)' }}>
                        {key}
                      </td>
                      <td
                        className="font-mono break-all border-l px-3 py-1.5"
                        style={{ color: 'var(--text-secondary)', borderColor: 'var(--border)' }}
                      >
                        {Array.isArray(value) ? value.join(', ') : value}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </>
      )}
    </div>
  );
}
