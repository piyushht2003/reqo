import {
  ChevronDown,
  Columns2,
  Moon,
  Rows2,
  Settings,
  Sun,
} from 'lucide-react';
import { useThemeStore } from '../../stores/useThemeStore';
import { useWorkspaceStore } from '../../stores/useWorkspaceStore';
import { useCollectionsStore } from '../../stores/useCollectionsStore';

interface TopBarProps {
  onOpenCommandPalette?: () => void;
}

export function TopBar({ onOpenCommandPalette: _onOpenCommandPalette }: TopBarProps) {
  const { theme, toggleTheme } = useThemeStore();
  const {
    activeWorkspaceName,
    activeEnvironmentId,
    setActiveEnvironmentId,
    splitOrientation,
    toggleSplitOrientation,
    setActiveRail,
  } = useWorkspaceStore();
  const environments = useCollectionsStore((s) => s.environments);

  return (
    <header
      className="flex h-[52px] shrink-0 items-center justify-between border-b px-5"
      style={{
        backgroundColor: 'var(--surface)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div className="flex items-center gap-4">
        <span
          className="select-none text-[21px] font-bold tracking-tight"
          style={{ color: 'var(--text-primary)' }}
        >
          reqo<span style={{ color: 'var(--accent)' }}>.</span>
        </span>

        <button
          type="button"
          className="reqo-transition reqo-hover inline-flex h-7 items-center gap-1 rounded px-2 text-[13px]"
          style={{ color: 'var(--text-secondary)' }}
          aria-label="Active workspace"
          title="Workspace switching will be enabled in Phase 4"
        >
          <span className="max-w-[160px] truncate">{activeWorkspaceName}</span>
          <ChevronDown className="h-3 w-3 opacity-60" />
        </button>
      </div>

      <div className="flex items-center gap-2">
        <div className="relative flex items-center">
          <label htmlFor="env-selector" className="sr-only">
            Active environment
          </label>
          <select
            id="env-selector"
            value={activeEnvironmentId ?? ''}
            onChange={(e) => setActiveEnvironmentId(e.target.value || null)}
            className="reqo-transition reqo-hover h-7 cursor-pointer appearance-none rounded bg-transparent pr-5 pl-2 text-[13px] focus:outline-none"
            style={{ color: 'var(--text-secondary)' }}
          >
            <option value="" style={{ backgroundColor: 'var(--surface)', color: 'var(--text-primary)' }}>
              No environment
            </option>
            {environments.map((env) => (
              <option
                key={env.id}
                value={env.id}
                style={{ backgroundColor: 'var(--surface)', color: 'var(--text-primary)' }}
              >
                {env.name}
              </option>
            ))}
          </select>
          <ChevronDown
            className="pointer-events-none absolute right-1 h-3 w-3 opacity-60"
            style={{ color: 'var(--text-secondary)' }}
          />
        </div>

        <button
          type="button"
          onClick={toggleSplitOrientation}
          className="reqo-transition reqo-hover inline-flex h-6 w-6 items-center justify-center rounded opacity-60 hover:opacity-100"
          style={{ color: 'var(--text-secondary)' }}
          title={
            splitOrientation === 'vertical'
              ? 'Switch to horizontal split'
              : 'Switch to vertical split'
          }
          aria-label="Toggle split layout orientation"
        >
          {splitOrientation === 'vertical' ? (
            <Columns2 className="h-3.5 w-3.5" />
          ) : (
            <Rows2 className="h-3.5 w-3.5" />
          )}
        </button>

        <button
          type="button"
          onClick={toggleTheme}
          className="reqo-transition reqo-hover inline-flex h-6 w-6 items-center justify-center rounded opacity-60 hover:opacity-100"
          style={{ color: 'var(--text-secondary)' }}
          title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          aria-label="Toggle theme"
        >
          {theme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
        </button>

        <button
          type="button"
          onClick={() => setActiveRail('settings')}
          className="reqo-transition reqo-hover inline-flex h-6 w-6 items-center justify-center rounded opacity-60 hover:opacity-100"
          style={{ color: 'var(--text-secondary)' }}
          title="Settings"
          aria-label="Open settings"
        >
          <Settings className="h-3.5 w-3.5" />
        </button>

        <button
          type="button"
          className="ml-1 flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-semibold"
          style={{
            backgroundColor: 'var(--border-strong)',
            color: 'var(--text-primary)',
          }}
          title="Guest mode active — authentication arrives in Phase 4"
          aria-label="Guest profile"
        >
          G
        </button>
      </div>
    </header>
  );
}
