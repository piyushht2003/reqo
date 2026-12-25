import { Plus, X } from 'lucide-react';
import { useTabsStore } from '../../stores/useTabsStore';
import { getMethodColor, getMethodShort } from '../../lib/utils';

export function RequestTabs() {
  const { tabs, activeTabId, setActiveTab, closeTab, createTab } = useTabsStore();

  return (
    <div
      className="flex h-[44px] shrink-0 items-center overflow-x-auto border-b"
      style={{
        backgroundColor: 'var(--bg)',
        borderColor: 'var(--border-subtle)',
      }}
      role="tablist"
      aria-label="Open requests"
    >
      {tabs.map((tab) => {
        const isActive = tab.id === activeTabId;
        return (
          <div
            key={tab.id}
            role="tab"
            aria-selected={isActive}
            onClick={() => setActiveTab(tab.id)}
            className="reqo-transition group relative flex h-full max-w-[260px] min-w-[180px] shrink-0 cursor-pointer items-center gap-2.5 border-r px-4 text-[13px]"
            style={{
              borderColor: 'var(--border-subtle)',
              backgroundColor: isActive ? 'var(--surface-elevated)' : 'transparent',
              color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
            }}
          >
            <span
              className="font-mono shrink-0 text-[11px] font-semibold"
              style={{ color: getMethodColor(tab.config.method) }}
            >
              {getMethodShort(tab.config.method)}
            </span>
            <span className="flex-1 truncate">{tab.name}</span>
            {tab.isDirty && (
              <span
                className="h-1.5 w-1.5 shrink-0 rounded-full"
                style={{ backgroundColor: 'var(--accent)' }}
                title="Unsaved changes"
              />
            )}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                closeTab(tab.id);
              }}
              aria-label={`Close ${tab.name}`}
              className="reqo-transition inline-flex h-4 w-4 shrink-0 items-center justify-center rounded opacity-60 hover:opacity-100"
              style={{ color: 'var(--text-secondary)' }}
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        );
      })}

      <button
        type="button"
        onClick={() => createTab()}
        aria-label="New request tab"
        title="New request tab (Ctrl/Cmd + Alt + N)"
        className="reqo-transition reqo-hover flex h-full w-9 shrink-0 items-center justify-center"
        style={{ color: 'var(--text-muted)' }}
      >
        <Plus className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
