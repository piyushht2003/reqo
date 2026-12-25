import { useState } from 'react';
import Editor from '@monaco-editor/react';
import { Eye, EyeOff, Wand2 } from 'lucide-react';
import {
  AUTO_HEADERS,
  COMMON_HEADER_SUGGESTIONS,
  formatJson,
  validateJson,
  type AuthType,
  type BodyMode,
  type RequestTab,
} from '@reqo/shared';
import { KeyValueEditor } from '../../components/KeyValueEditor';
import { useThemeStore } from '../../stores/useThemeStore';
import {
  registerReqoMonacoThemes,
  REQO_DARK_THEME,
  REQO_LIGHT_THEME,
} from '../../lib/monacoTheme';

type ConfigTab = 'params' | 'headers' | 'auth' | 'body';

interface RequestConfigPanelProps {
  tab: RequestTab;
  onParamsChange: (params: RequestTab['config']['params']) => void;
  onHeadersChange: (headers: RequestTab['config']['headers']) => void;
  onAuthChange: (auth: RequestTab['config']['auth']) => void;
  onBodyChange: (body: RequestTab['config']['body']) => void;
}

export function RequestConfigPanel({
  tab,
  onParamsChange,
  onHeadersChange,
  onAuthChange,
  onBodyChange,
}: RequestConfigPanelProps) {
  const theme = useThemeStore((s) => s.theme);
  const [activeTab, setActiveTab] = useState<ConfigTab>('params');
  const [showSecret, setShowSecret] = useState(false);

  const activeParamCount = tab.config.params.filter((p) => p.enabled && p.key.trim()).length;
  const activeHeaderCount = tab.config.headers.filter((h) => h.enabled && h.key.trim()).length;

  const jsonValidation =
    tab.config.body.mode === 'json' ? validateJson(tab.config.body.raw) : { valid: true, error: null };

  const handleFormatJson = () => {
    if (!tab.config.body.raw.trim()) return;
    try {
      onBodyChange({
        ...tab.config.body,
        raw: formatJson(tab.config.body.raw),
      });
    } catch {
      // Keep invalid text unchanged; validation banner displays the error
    }
  };

  return (
    <div className="flex h-full min-h-0 flex-col" style={{ backgroundColor: 'var(--bg)' }}>
      <div
        className="flex h-11 shrink-0 items-center gap-7 border-b px-6"
        style={{ borderColor: 'var(--border)' }}
        role="tablist"
        aria-label="Request configuration"
      >
        {(
          [
            { id: 'params', label: 'Params', count: activeParamCount },
            { id: 'headers', label: 'Headers', count: activeHeaderCount },
            { id: 'auth', label: 'Authorization', count: tab.config.auth.type !== 'none' ? 1 : 0 },
            { id: 'body', label: 'Body', count: tab.config.body.mode !== 'none' ? 1 : 0 },
          ] as Array<{ id: ConfigTab; label: string; count: number }>
        ).map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(item.id)}
              className="reqo-transition relative flex h-full items-center gap-1.5 text-[13px] font-medium"
              style={{
                color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
              }}
            >
              <span>{item.label}</span>
              {item.count > 0 && (
                <span
                  className="font-mono text-[10px]"
                  style={{
                    color: isActive ? 'var(--accent)' : 'var(--text-muted)',
                  }}
                >
                  {item.count}
                </span>
              )}
              {isActive && (
                <span
                  className="absolute inset-x-0 bottom-[-1px] h-[2px]"
                  style={{ backgroundColor: 'var(--accent)' }}
                />
              )}
            </button>
          );
        })}
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto">
        {activeTab === 'params' && (
          <KeyValueEditor
            rows={tab.config.params}
            onChange={onParamsChange}
            label="Query parameters"
            keyPlaceholder="Key"
            valuePlaceholder="Value"
            showDescription={false}
          />
        )}

        {activeTab === 'headers' && (
          <KeyValueEditor
            rows={tab.config.headers}
            onChange={onHeadersChange}
            label="Request headers"
            keyPlaceholder="Header"
            valuePlaceholder="Value"
            suggestions={COMMON_HEADER_SUGGESTIONS}
            readOnlyHint={`Auto-managed: ${AUTO_HEADERS.join(', ')}`}
          />
        )}

        {activeTab === 'auth' && (
          <div className="max-w-lg space-y-4 p-4 text-xs">
            <div className="flex items-center gap-3">
              <label htmlFor="auth-type" className="w-24 shrink-0" style={{ color: 'var(--text-secondary)' }}>
                Auth Type
              </label>
              <select
                id="auth-type"
                value={tab.config.auth.type}
                onChange={(e) =>
                  onAuthChange({ ...tab.config.auth, type: e.target.value as AuthType })
                }
                className="h-8 flex-1 rounded border px-2.5 text-xs focus:outline-none"
                style={{
                  backgroundColor: 'var(--surface)',
                  borderColor: 'var(--border)',
                  color: 'var(--text-primary)',
                }}
              >
                <option value="none">No Auth</option>
                <option value="bearer">Bearer Token</option>
                <option value="basic">Basic Auth</option>
                <option value="api-key">API Key</option>
              </select>
            </div>

            {tab.config.auth.type === 'none' && (
              <p style={{ color: 'var(--text-secondary)' }}>
                This request does not attach authentication credentials.
              </p>
            )}

            {tab.config.auth.type === 'bearer' && (
              <div className="flex items-center gap-3">
                <label htmlFor="bearer-token" className="w-24 shrink-0" style={{ color: 'var(--text-secondary)' }}>
                  Token
                </label>
                <div className="flex flex-1 items-center rounded border" style={{ borderColor: 'var(--border)', backgroundColor: 'var(--surface)' }}>
                  <input
                    id="bearer-token"
                    type={showSecret ? 'text' : 'password'}
                    value={tab.config.auth.bearer.token}
                    onChange={(e) =>
                      onAuthChange({
                        ...tab.config.auth,
                        bearer: { token: e.target.value },
                      })
                    }
                    placeholder="{{API_TOKEN}} or token value"
                    className="font-mono h-8 flex-1 bg-transparent px-2.5 text-xs focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowSecret((v) => !v)}
                    aria-label={showSecret ? 'Hide token' : 'Show token'}
                    className="px-2"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    {showSecret ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  </button>
                </div>
              </div>
            )}

            {tab.config.auth.type === 'basic' && (
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <label htmlFor="basic-username" className="w-24 shrink-0" style={{ color: 'var(--text-secondary)' }}>
                    Username
                  </label>
                  <input
                    id="basic-username"
                    type="text"
                    value={tab.config.auth.basic.username}
                    onChange={(e) =>
                      onAuthChange({
                        ...tab.config.auth,
                        basic: { ...tab.config.auth.basic, username: e.target.value },
                      })
                    }
                    className="font-mono h-8 flex-1 rounded border px-2.5 text-xs focus:outline-none"
                    style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
                  />
                </div>
                <div className="flex items-center gap-3">
                  <label htmlFor="basic-password" className="w-24 shrink-0" style={{ color: 'var(--text-secondary)' }}>
                    Password
                  </label>
                  <div className="flex flex-1 items-center rounded border" style={{ borderColor: 'var(--border)', backgroundColor: 'var(--surface)' }}>
                    <input
                      id="basic-password"
                      type={showSecret ? 'text' : 'password'}
                      value={tab.config.auth.basic.password}
                      onChange={(e) =>
                        onAuthChange({
                          ...tab.config.auth,
                          basic: { ...tab.config.auth.basic, password: e.target.value },
                        })
                      }
                      className="font-mono h-8 flex-1 bg-transparent px-2.5 text-xs focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowSecret((v) => !v)}
                      aria-label={showSecret ? 'Hide password' : 'Show password'}
                      className="px-2"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {showSecret ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {tab.config.auth.type === 'api-key' && (
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <label htmlFor="apikey-name" className="w-24 shrink-0" style={{ color: 'var(--text-secondary)' }}>
                    Key
                  </label>
                  <input
                    id="apikey-name"
                    type="text"
                    value={tab.config.auth.apiKey.key}
                    onChange={(e) =>
                      onAuthChange({
                        ...tab.config.auth,
                        apiKey: { ...tab.config.auth.apiKey, key: e.target.value },
                      })
                    }
                    placeholder="X-API-Key"
                    className="font-mono h-8 flex-1 rounded border px-2.5 text-xs focus:outline-none"
                    style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
                  />
                </div>
                <div className="flex items-center gap-3">
                  <label htmlFor="apikey-value" className="w-24 shrink-0" style={{ color: 'var(--text-secondary)' }}>
                    Value
                  </label>
                  <div className="flex flex-1 items-center rounded border" style={{ borderColor: 'var(--border)', backgroundColor: 'var(--surface)' }}>
                    <input
                      id="apikey-value"
                      type={showSecret ? 'text' : 'password'}
                      value={tab.config.auth.apiKey.value}
                      onChange={(e) =>
                        onAuthChange({
                          ...tab.config.auth,
                          apiKey: { ...tab.config.auth.apiKey, value: e.target.value },
                        })
                      }
                      className="font-mono h-8 flex-1 bg-transparent px-2.5 text-xs focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowSecret((v) => !v)}
                      aria-label={showSecret ? 'Hide API key' : 'Show API key'}
                      className="px-2"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {showSecret ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                    </button>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <label htmlFor="apikey-location" className="w-24 shrink-0" style={{ color: 'var(--text-secondary)' }}>
                    Add to
                  </label>
                  <select
                    id="apikey-location"
                    value={tab.config.auth.apiKey.addTo}
                    onChange={(e) =>
                      onAuthChange({
                        ...tab.config.auth,
                        apiKey: {
                          ...tab.config.auth.apiKey,
                          addTo: e.target.value as 'header' | 'query',
                        },
                      })
                    }
                    className="h-8 flex-1 rounded border px-2.5 text-xs focus:outline-none"
                    style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
                  >
                    <option value="header">Header</option>
                    <option value="query">Query Params</option>
                  </select>
                </div>
              </div>
            )}

            <p className="border-t pt-3 text-[11px]" style={{ color: 'var(--text-secondary)', borderColor: 'var(--border)' }}>
              Values are masked by default and redacted from server logs. Prefer environment variable
              references such as <code className="font-mono">{'{{API_TOKEN}}'}</code>.
            </p>
          </div>
        )}

        {activeTab === 'body' && (
          <div className="flex h-full min-h-[160px] flex-col">
            <div
              className="flex items-center justify-between border-b px-3 py-1.5"
              style={{ borderColor: 'var(--border)' }}
            >
              <div className="flex flex-wrap items-center gap-2 text-xs">
                {(
                  [
                    { id: 'none', label: 'None' },
                    { id: 'json', label: 'JSON' },
                    { id: 'raw', label: 'Raw' },
                    { id: 'xml', label: 'XML' },
                    { id: 'form-urlencoded', label: 'URL-encoded' },
                  ] as Array<{ id: BodyMode; label: string }>
                ).map((mode) => (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => onBodyChange({ ...tab.config.body, mode: mode.id })}
                    className="rounded px-2 py-0.5 text-[11px] font-medium transition-colors"
                    style={{
                      backgroundColor:
                        tab.config.body.mode === mode.id ? 'var(--accent-muted)' : 'transparent',
                      color:
                        tab.config.body.mode === mode.id ? 'var(--accent)' : 'var(--text-secondary)',
                    }}
                  >
                    {mode.label}
                  </button>
                ))}
              </div>

              {tab.config.body.mode === 'json' && (
                <button
                  type="button"
                  onClick={handleFormatJson}
                  disabled={!jsonValidation.valid}
                  className="inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-medium transition-opacity disabled:opacity-40"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  <Wand2 className="h-3 w-3" />
                  Format
                </button>
              )}
            </div>

            {tab.config.body.mode === 'none' && (
              <div className="p-4 text-xs" style={{ color: 'var(--text-secondary)' }}>
                This request does not have a body.
              </div>
            )}

            {tab.config.body.mode === 'form-urlencoded' && (
              <KeyValueEditor
                rows={
                  tab.config.body.formRows.length > 0
                    ? tab.config.body.formRows
                    : [{ id: 'form-init', key: '', value: '', description: '', enabled: true }]
                }
                onChange={(formRows) => onBodyChange({ ...tab.config.body, formRows })}
                keyPlaceholder="Field"
                valuePlaceholder="Value"
              />
            )}

            {(tab.config.body.mode === 'json' ||
              tab.config.body.mode === 'raw' ||
              tab.config.body.mode === 'xml') && (
              <div className="relative flex min-h-0 flex-1 flex-col">
                {!jsonValidation.valid && (
                  <div
                    className="border-b px-3 py-1 text-[11px]"
                    style={{
                      backgroundColor: 'rgba(248, 113, 113, 0.1)',
                      borderColor: 'var(--border)',
                      color: 'var(--error)',
                    }}
                  >
                    JSON syntax error: {jsonValidation.error}
                  </div>
                )}
                <div className="min-h-[140px] flex-1">
                  <Editor
                    height="100%"
                    language={
                      tab.config.body.mode === 'json'
                        ? 'json'
                        : tab.config.body.mode === 'xml'
                          ? 'xml'
                          : 'plaintext'
                    }
                    beforeMount={registerReqoMonacoThemes}
                    theme={theme === 'dark' ? REQO_DARK_THEME : REQO_LIGHT_THEME}
                    value={tab.config.body.raw}
                    onChange={(value) =>
                      onBodyChange({ ...tab.config.body, raw: value ?? '' })
                    }
                    options={{
                      minimap: { enabled: false },
                      fontSize: 14,
                      lineHeight: 24,
                      fontFamily: "'Geist Mono', ui-monospace, SFMono-Regular, monospace",
                      lineNumbersMinChars: 3,
                      scrollBeyondLastLine: false,
                      automaticLayout: true,
                      tabSize: 2,
                      wordWrap: 'on',
                      padding: { top: 8, bottom: 8 },
                    }}
                  />
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
