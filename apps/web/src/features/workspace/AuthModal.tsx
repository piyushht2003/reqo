import { useEffect, useState } from 'react';
import { Cloud, LogOut, Upload, X } from 'lucide-react';
import { useCollectionsStore } from '../../stores/useCollectionsStore';
import { useAuthStore } from '../../stores/useAuthStore';

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? '';

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
}

export function AuthModal({ open, onClose }: AuthModalProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [configured, setConfigured] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const { user, setUser, checkSession } = useAuthStore();
  const { collections, folders, requests, environments } = useCollectionsStore();

  useEffect(() => {
    if (!open) return;
    setError(null);
    setNotice(null);

    void (async () => {
      try {
        const res = await fetch(`${API_BASE}/api/auth/status`);
        const data = await res.json().catch(() => null);
        setConfigured(Boolean(data?.configured));
      } catch {
        setConfigured(false);
      }
      await checkSession();
    })();
  }, [open, checkSession]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const endpoint = mode === 'login' ? '/api/auth/login' : '/api/auth/register';
      const body = mode === 'login' ? { email, password } : { email, name, password };
      const res = await fetch(`${API_BASE}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(body),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setError(data?.error?.message ?? 'Could not authenticate.');
        return;
      }
      setUser(data.user);
      setNotice('Signed in. You can optionally import your local guest workspace below.');
    } catch {
      setError('Could not reach the backend server.');
    } finally {
      setBusy(false);
    }
  };

  const handleLogout = async () => {
    setBusy(true);
    try {
      await fetch(`${API_BASE}/api/auth/logout`, { method: 'POST', credentials: 'include' });
      setUser(null);
      setNotice('Signed out. Guest mode stays active.');
    } finally {
      setBusy(false);
    }
  };

  const handleImportGuest = async () => {
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const res = await fetch(`${API_BASE}/api/workspace/import`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ collections, folders, requests, environments }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setError(data?.error?.message ?? 'Import failed.');
        return;
      }
      const counts = data?.imported;
      setNotice(
        `Imported ${counts?.collections ?? 0} collections, ${counts?.requests ?? 0} requests, and ${counts?.environments ?? 0} environments without overwriting existing account data.`,
      );
    } catch {
      setError('Could not reach the backend server.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Account and sync"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md overflow-hidden rounded-md border"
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
            <Cloud className="h-4 w-4" style={{ color: 'var(--accent)' }} />
            <span>{user ? 'Account' : 'Optional account'}</span>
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

        <div className="space-y-4 p-4 text-[13px]">
          {configured === false && (
            <div
              className="rounded-[5px] border px-3 py-2.5 text-[12px]"
              style={{
                borderColor: 'var(--border)',
                backgroundColor: 'var(--bg)',
                color: 'var(--text-secondary)',
              }}
            >
              Guest mode is active. To enable accounts and PostgreSQL sync on this server, set{' '}
              <code className="font-mono">DATABASE_URL</code> and{' '}
              <code className="font-mono">SESSION_SECRET</code> in your server <code className="font-mono">.env</code> and run Prisma migrations.
            </div>
          )}

          {user ? (
            <div className="space-y-4">
              <div className="rounded-[5px] border p-3" style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg)' }}>
                <div className="font-medium">{user.name}</div>
                <div className="font-mono text-[12px]" style={{ color: 'var(--text-secondary)' }}>
                  {user.email}
                </div>
              </div>

              <button
                type="button"
                disabled={busy}
                onClick={() => void handleImportGuest()}
                className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-[5px] border px-4 text-[13px] font-medium hover:opacity-90 disabled:opacity-50"
                style={{
                  borderColor: 'var(--accent)',
                  backgroundColor: 'var(--accent-muted)',
                  color: 'var(--accent)',
                }}
              >
                <Upload className="h-3.5 w-3.5" />
                Import local guest workspace ({requests.length} requests)
              </button>

              <button
                type="button"
                disabled={busy}
                onClick={() => void handleLogout()}
                className="inline-flex h-9 w-full items-center justify-center gap-2 rounded-[5px] border text-[13px]"
                style={{ borderColor: 'var(--border)', color: 'var(--text-secondary)' }}
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign out (return to guest mode)
              </button>
            </div>
          ) : (
            <form onSubmit={(e) => void handleSubmit(e)} className="space-y-3">
              <div className="flex gap-2 border-b pb-2" style={{ borderColor: 'var(--border)' }}>
                <button
                  type="button"
                  onClick={() => setMode('login')}
                  className="text-[13px] font-medium"
                  style={{ color: mode === 'login' ? 'var(--accent)' : 'var(--text-secondary)' }}
                >
                  Sign in
                </button>
                <button
                  type="button"
                  onClick={() => setMode('register')}
                  className="text-[13px] font-medium"
                  style={{ color: mode === 'register' ? 'var(--accent)' : 'var(--text-secondary)' }}
                >
                  Create account
                </button>
              </div>

              {mode === 'register' && (
                <div>
                  <label htmlFor="auth-name" className="mb-1 block text-[12px]" style={{ color: 'var(--text-secondary)' }}>
                    Name
                  </label>
                  <input
                    id="auth-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="h-9 w-full rounded-[5px] border px-3 text-[13px] focus:border-[var(--accent)] focus:outline-none"
                    style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}
                  />
                </div>
              )}

              <div>
                <label htmlFor="auth-email" className="mb-1 block text-[12px]" style={{ color: 'var(--text-secondary)' }}>
                  Email
                </label>
                <input
                  id="auth-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-9 w-full rounded-[5px] border px-3 text-[13px] focus:border-[var(--accent)] focus:outline-none"
                  style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}
                />
              </div>

              <div>
                <label htmlFor="auth-password" className="mb-1 block text-[12px]" style={{ color: 'var(--text-secondary)' }}>
                  Password
                </label>
                <input
                  id="auth-password"
                  type="password"
                  required
                  minLength={mode === 'register' ? 8 : 1}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="h-9 w-full rounded-[5px] border px-3 text-[13px] focus:border-[var(--accent)] focus:outline-none"
                  style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}
                />
              </div>

              <button
                type="submit"
                disabled={busy}
                className="h-10 w-full rounded-[5px] text-[13px] font-semibold disabled:opacity-50"
                style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-fg)' }}
              >
                {busy ? 'Please wait...' : mode === 'login' ? 'Sign in' : 'Create account'}
              </button>
            </form>
          )}

          {error && (
            <p className="text-[12px]" style={{ color: 'var(--error)' }}>
              {error}
            </p>
          )}
          {notice && (
            <p className="text-[12px]" style={{ color: 'var(--success)' }}>
              {notice}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
