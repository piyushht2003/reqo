import { Clock, FolderGit2, Layers, Settings } from 'lucide-react';
import { useWorkspaceStore, type RailSection } from '../../stores/useWorkspaceStore';

const RAIL_ITEMS: Array<{
  id: RailSection;
  label: string;
  icon: typeof FolderGit2;
}> = [
  { id: 'collections', label: 'Collections', icon: FolderGit2 },
  { id: 'history', label: 'History', icon: Clock },
  { id: 'environments', label: 'Environments', icon: Layers },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function ActivityRail() {
  const { activeRail, sidebarCollapsed, setActiveRail } = useWorkspaceStore();

  return (
    <nav
      aria-label="Workspace sections"
      className="flex w-[52px] shrink-0 flex-col items-center gap-4 pt-5"
      style={{
        backgroundColor: 'var(--surface)',
        borderRight: '1px solid var(--bg)',
      }}
    >
      {RAIL_ITEMS.map((item) => {
        const Icon = item.icon;
        const isActive = activeRail === item.id && !sidebarCollapsed;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => setActiveRail(item.id)}
            title={item.label}
            aria-label={item.label}
            aria-pressed={isActive}
            className="reqo-transition flex h-8 w-8 items-center justify-center rounded-[6px] border"
            style={{
              borderColor: isActive ? 'var(--accent)' : 'var(--text-muted)',
              color: isActive ? 'var(--accent)' : 'var(--text-muted)',
              backgroundColor: 'transparent',
            }}
          >
            <Icon className="h-4 w-4 stroke-[1.75]" />
          </button>
        );
      })}
    </nav>
  );
}
