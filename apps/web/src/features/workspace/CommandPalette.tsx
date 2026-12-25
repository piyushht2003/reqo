import { useEffect, useMemo, useState } from 'react';
import {
  Columns2,
  FolderPlus,
  Moon,
  Play,
  Plus,
  Rows2,
  Search,
  Send,
  Settings,
  Sun,
  Terminal,
  User,
} from 'lucide-react';
import { useTabsStore } from '../../stores/useTabsStore';
import { useCollectionsStore } from '../../stores/useCollectionsStore';
import { useWorkspaceStore } from '../../stores/useWorkspaceStore';
import { useThemeStore } from '../../stores/useThemeStore';
import { getMethodColor, getMethodShort } from '../../lib/utils';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  onSend: () => void;
  onOpenCurl?: (mode: 'export' | 'import') => void;
  onOpenRunner?: () => void;
  onOpenAuth?: () => void;
}

interface PaletteItem {
  id: string;
  group: 'Actions' | 'Requests' | 'Environments';
  label: string;
  meta?: string;
  badge?: string;
  badgeColor?: string;
  icon?: typeof Search;
  shortcut?: string;
  run: () => void;
}

export function CommandPalette({
  open,
  onClose,
  onSend,
  onOpenCurl,
  onOpenRunner,
  onOpenAuth,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);

  const { createTab, openFromConfig } = useTabsStore();
  const { requests, environments, createCollection, collections } = useCollectionsStore();
  const {
    splitOrientation,
    toggleSplitOrientation,
    setActiveRail,
    setActiveEnvironmentId,
    activeEnvironmentId,
  } = useWorkspaceStore();
  const { theme, toggleTheme } = useThemeStore();

  useEffect(() => {
    if (open) {
      setQuery('');
      setSelectedIndex(0);
    }
  }, [open]);

  const items = useMemo<PaletteItem[]>(() => {
    const actions: PaletteItem[] = [
      {
        id: 'act-send',
        group: 'Actions',
        label: 'Send active request',
        icon: Send,
        shortcut: 'Ctrl+Enter',
        run: () => onSend(),
      },
      {
        id: 'act-new-tab',
        group: 'Actions',
        label: 'New request tab',
        icon: Plus,
        shortcut: 'Ctrl+Alt+N',
        run: () => createTab(),
      },
      {
        id: 'act-new-col',
        group: 'Actions',
        label: 'Create collection',
        icon: FolderPlus,
        run: () => createCollection(`Collection ${collections.length + 1}`),
      },
      ...(onOpenRunner
        ? [
            {
              id: 'act-runner',
              group: 'Actions' as const,
              label: 'Run collection & assertions',
              icon: Play,
              run: () => onOpenRunner(),
            },
          ]
        : []),
      ...(onOpenAuth
        ? [
            {
              id: 'act-auth',
              group: 'Actions' as const,
              label: 'Account / Sign in / Import guest workspace',
              icon: User,
              run: () => onOpenAuth(),
            },
          ]
        : []),
      ...(onOpenCurl
        ? [
            {
              id: 'act-copy-curl',
              group: 'Actions' as const,
              label: 'Copy active request as cURL',
              icon: Terminal,
              run: () => onOpenCurl('export'),
            },
            {
              id: 'act-import-curl',
              group: 'Actions' as const,
              label: 'Import cURL command',
              icon: Terminal,
              run: () => onOpenCurl('import'),
            },
          ]
        : []),
      {
        id: 'act-split',
        group: 'Actions',
        label:
          splitOrientation === 'vertical'
            ? 'Switch to horizontal split'
            : 'Switch to vertical split',
        icon: splitOrientation === 'vertical' ? Columns2 : Rows2,
        run: () => toggleSplitOrientation(),
      },
      {
        id: 'act-theme',
        group: 'Actions',
        label: theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme',
        icon: theme === 'dark' ? Sun : Moon,
        run: () => toggleTheme(),
      },
      {
        id: 'act-settings',
        group: 'Actions',
        label: 'Open settings',
        icon: Settings,
        run: () => setActiveRail('settings'),
      },
    ];

    const requestItems: PaletteItem[] = requests.map((req) => ({
      id: `req-${req.id}`,
      group: 'Requests',
      label: req.name,
      meta: req.config.url,
      badge: getMethodShort(req.config.method),
      badgeColor: getMethodColor(req.config.method),
      run: () =>
        openFromConfig(req.name, req.config, {
          savedRequestId: req.id,
          collectionId: req.collectionId,
          folderId: req.folderId,
        }),
    }));

    const envItems: PaletteItem[] = environments.map((env) => ({
      id: `env-${env.id}`,
      group: 'Environments',
      label: `Use ${env.name}`,
      meta: activeEnvironmentId === env.id ? 'Active' : undefined,
      run: () => setActiveEnvironmentId(env.id),
    }));

    const all = [...actions, ...requestItems, ...envItems];
    const q = query.trim().toLowerCase();
    if (!q) return all;
    return all.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.meta?.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q),
    );
  }, [
    query,
    requests,
    environments,
    collections.length,
    splitOrientation,
    theme,
    activeEnvironmentId,
    onSend,
    onOpenCurl,
    onOpenRunner,
    onOpenAuth,
    createTab,
    createCollection,
    toggleSplitOrientation,
    toggleTheme,
    setActiveRail,
    setActiveEnvironmentId,
    openFromConfig,
  ]);

  useEffect(() => {
    if (selectedIndex >= items.length) {
      setSelectedIndex(Math.max(0, items.length - 1));
    }
  }, [items.length, selectedIndex]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((i) => (items.length ? (i + 1) % items.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((i) => (items.length ? (i - 1 + items.length) % items.length : 0));
      } else if (e.key === 'Enter' && items[selectedIndex]) {
        e.preventDefault();
        items[selectedIndex].run();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, items, selectedIndex, onClose]);

  if (!open) return null;

  const groups: Array<PaletteItem['group']> = ['Actions', 'Requests', 'Environments'];

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/55 pt-[14vh] px-4"
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-md border"
        style={{
          backgroundColor: 'var(--surface)',
          borderColor: 'var(--border)',
          boxShadow: '0 20px 50px rgba(0, 0, 0, 0.45)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="flex h-11 items-center gap-2.5 border-b px-3"
          style={{ borderColor: 'var(--border)' }}
        >
          <Search className="h-4 w-4 shrink-0" style={{ color: 'var(--text-muted)' }} />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            placeholder="Search commands, requests, or environments..."
            className="w-full bg-transparent text-[13px] focus:outline-none"
            style={{ color: 'var(--text-primary)' }}
          />
          <kbd
            className="font-mono shrink-0 rounded border px-1.5 py-0.5 text-[10px]"
            style={{ borderColor: 'var(--border)', color: 'var(--text-muted)' }}
          >
            Esc
          </kbd>
        </div>

        <div className="max-h-[320px] overflow-y-auto py-1.5">
          {items.length === 0 ? (
            <div className="px-4 py-8 text-center text-xs" style={{ color: 'var(--text-secondary)' }}>
              No matching commands or requests.
            </div>
          ) : (
            groups.map((group) => {
              const groupItems = items.filter((item) => item.group === group);
              if (groupItems.length === 0) return null;
              return (
                <div key={group} className="mb-1">
                  <div
                    className="px-3 py-1 text-[10px] font-medium uppercase tracking-wider"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    {group}
                  </div>
                  {groupItems.map((item) => {
                    const globalIdx = items.indexOf(item);
                    const isSelected = globalIdx === selectedIndex;
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onMouseEnter={() => setSelectedIndex(globalIdx)}
                        onClick={() => {
                          item.run();
                          onClose();
                        }}
                        className="reqo-transition flex w-full items-center gap-2.5 px-3 py-1.5 text-left text-xs"
                        style={{
                          backgroundColor: isSelected ? 'var(--active-bg)' : 'transparent',
                          color: isSelected ? 'var(--text-primary)' : 'var(--text-secondary)',
                        }}
                      >
                        {item.badge ? (
                          <span
                            className="font-mono w-8 shrink-0 text-[10px] font-semibold"
                            style={{ color: item.badgeColor }}
                          >
                            {item.badge}
                          </span>
                        ) : Icon ? (
                          <Icon
                            className="h-3.5 w-3.5 shrink-0"
                            style={{ color: isSelected ? 'var(--accent)' : 'var(--text-muted)' }}
                          />
                        ) : (
                          <span className="h-3.5 w-3.5 shrink-0" />
                        )}

                        <span className="truncate font-medium" style={{ color: 'var(--text-primary)' }}>
                          {item.label}
                        </span>
                        {item.meta && (
                          <span className="font-mono min-w-0 flex-1 truncate text-[11px]" style={{ color: 'var(--text-muted)' }}>
                            {item.meta}
                          </span>
                        )}
                        {item.shortcut && (
                          <kbd
                            className="font-mono ml-auto shrink-0 rounded border px-1.5 py-0.5 text-[10px]"
                            style={{ borderColor: 'var(--border)', color: 'var(--text-muted)' }}
                          >
                            {item.shortcut}
                          </kbd>
                        )}
                      </button>
                    );
                  })}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
