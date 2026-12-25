import { Command } from 'lucide-react';
import type { RequestTab } from '@reqo/shared';
import { useWorkspaceStore } from '../../stores/useWorkspaceStore';
import { useCollectionsStore } from '../../stores/useCollectionsStore';

interface StatusBarProps {
  activeTab: RequestTab | undefined;
  onOpenCommandPalette: () => void;
}

export function StatusBar({ activeTab, onOpenCommandPalette }: StatusBarProps) {
  const activeEnvironmentId = useWorkspaceStore((s) => s.activeEnvironmentId);
  const environments = useCollectionsStore((s) => s.environments);
  const activeEnv = environments.find((e) => e.id === activeEnvironmentId);

  const isHttps = activeTab?.config.url.trim().toLowerCase().startsWith('https://') ?? false;
  const statusColor = activeTab?.isExecuting
    ? 'var(--warning)'
    : activeTab?.error
      ? 'var(--error)'
      : 'var(--success)';
  const statusText = activeTab?.isExecuting
    ? 'Sending request'
    : activeTab?.error
      ? activeTab.error.code
      : 'Ready';

  return (
    <footer
      className="flex h-8 shrink-0 items-center justify-between border-t px-4 text-[12px] select-none"
      style={{
        backgroundColor: 'var(--surface)',
        borderColor: 'var(--border)',
        color: 'var(--text-muted)',
      }}
    >
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-1.5">
          <span
            className={`h-2 w-2 rounded-full ${activeTab?.isExecuting ? 'animate-pulse' : ''}`}
            style={{ backgroundColor: statusColor }}
          />
          <span className="font-mono text-[12px]" style={{ color: 'var(--text-secondary)' }}>
            {statusText}
          </span>
        </div>

        <span className="h-3 w-px" style={{ backgroundColor: 'var(--border)' }} />

        <span className="text-[12px]" style={{ color: 'var(--text-muted)' }}>
          {activeEnv ? activeEnv.name : 'No env'}
        </span>
      </div>

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenCommandPalette}
          className="reqo-transition inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] reqo-hover"
          style={{ color: 'var(--text-secondary)' }}
          title="Open command palette (Ctrl/Cmd + K)"
        >
          <Command className="h-3 w-3" />
          <span className="font-mono">K</span>
        </button>

        <span className="h-3 w-px" style={{ backgroundColor: 'var(--border)' }} />

        <span className="font-mono text-[12px]">
          UTF-8{activeTab?.config.url ? ` · ${isHttps ? 'HTTPS' : 'HTTP'}` : ''}
        </span>
      </div>
    </footer>
  );
}
