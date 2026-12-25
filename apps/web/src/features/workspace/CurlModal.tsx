import { useEffect, useState } from 'react';
import { Check, Copy, Terminal, X } from 'lucide-react';
import { generateCurlCommand, parseCurlCommand, type RequestConfig } from '@reqo/shared';

interface CurlModalProps {
  open: boolean;
  mode: 'export' | 'import';
  activeConfig: RequestConfig;
  onImport: (config: RequestConfig) => void;
  onClose: () => void;
}

export function CurlModal({ open, mode, activeConfig, onImport, onClose }: CurlModalProps) {
  const [input, setInput] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const generated = mode === 'export' ? generateCurlCommand(activeConfig) : '';

  useEffect(() => {
    if (open) {
      setInput('');
      setError(null);
      setCopied(false);
    }
  }, [open, mode]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleCopy = async () => {
    await navigator.clipboard.writeText(generated);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const handleImport = () => {
    try {
      const parsed = parseCurlCommand(input);
      onImport(parsed);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not parse cURL command.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={mode === 'export' ? 'Copy as cURL' : 'Import cURL'}
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl overflow-hidden rounded-md border"
        style={{
          backgroundColor: 'var(--surface)',
          borderColor: 'var(--border)',
          color: 'var(--text-primary)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="flex items-center justify-between border-b px-4 py-3"
          style={{ borderColor: 'var(--border)' }}
        >
          <div className="flex items-center gap-2 text-[14px] font-semibold">
            <Terminal className="h-4 w-4" style={{ color: 'var(--accent)' }} />
            <span>{mode === 'export' ? 'cURL command' : 'Import cURL command'}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="reqo-hover inline-flex h-7 w-7 items-center justify-center rounded"
            style={{ color: 'var(--text-secondary)' }}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-4">
          {mode === 'export' ? (
            <>
              <pre
                className="font-mono max-h-72 overflow-auto rounded-[5px] border p-3 text-[13px] leading-relaxed"
                style={{
                  backgroundColor: 'var(--bg)',
                  borderColor: 'var(--border)',
                  color: 'var(--text-primary)',
                }}
              >
                {generated}
              </pre>
              <div className="mt-4 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-[5px] border px-3.5 py-2 text-[13px]"
                  style={{ borderColor: 'var(--border)', color: 'var(--text-secondary)' }}
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => void handleCopy()}
                  className="inline-flex items-center gap-1.5 rounded-[5px] px-4 py-2 text-[13px] font-semibold"
                  style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-fg)' }}
                >
                  {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  {copied ? 'Copied' : 'Copy command'}
                </button>
              </div>
            </>
          ) : (
            <>
              <textarea
                autoFocus
                rows={7}
                value={input}
                onChange={(e) => {
                  setInput(e.target.value);
                  setError(null);
                }}
                placeholder={`curl -X POST https://api.example.com/users \\\n  -H "Authorization: Bearer token" \\\n  -d '{"name":"Alex"}'`}
                className="font-mono w-full rounded-[5px] border p-3 text-[13px] focus:border-[var(--accent)] focus:outline-none"
                style={{
                  backgroundColor: 'var(--bg)',
                  borderColor: 'var(--border)',
                  color: 'var(--text-primary)',
                }}
              />
              {error && (
                <p className="mt-2 text-[12px]" style={{ color: 'var(--error)' }}>
                  {error}
                </p>
              )}
              <p className="mt-2 text-[12px]" style={{ color: 'var(--text-muted)' }}>
                Commands are parsed locally into request fields and are never executed in a shell.
              </p>
              <div className="mt-4 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-[5px] border px-3.5 py-2 text-[13px]"
                  style={{ borderColor: 'var(--border)', color: 'var(--text-secondary)' }}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleImport}
                  className="rounded-[5px] px-4 py-2 text-[13px] font-semibold"
                  style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-fg)' }}
                >
                  Import to new tab
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
