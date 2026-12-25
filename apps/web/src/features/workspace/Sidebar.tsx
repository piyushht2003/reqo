import { useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  Copy,
  Download,
  Folder as FolderIcon,
  FolderPlus,
  MoreHorizontal,
  Pencil,
  Plus,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  exportCollectionToJson,
  parseImportedCollection,
  type SavedRequest,
} from '@reqo/shared';
import { useWorkspaceStore } from '../../stores/useWorkspaceStore';
import { useCollectionsStore } from '../../stores/useCollectionsStore';
import { useTabsStore } from '../../stores/useTabsStore';
import { useAuthStore } from '../../stores/useAuthStore';
import { syncCreateCollection, syncDeleteCollection, syncDeleteRequest } from '../../services/sync';
import { getMethodColor, getMethodShort } from '../../lib/utils';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { HistoryPanel } from './HistoryPanel';
import { EnvironmentPanel } from './EnvironmentPanel';

type PendingDelete =
  | { kind: 'collection'; id: string; name: string }
  | { kind: 'request'; id: string; name: string }
  | { kind: 'clear-history' }
  | null;

export function Sidebar() {
  const { activeRail, sidebarCollapsed, sidebarWidth } = useWorkspaceStore();
  const {
    collections,
    folders,
    requests,
    createCollection,
    importCollection,
    renameCollection,
    deleteCollection,
    toggleCollectionExpanded,
    createFolder,
    toggleFolderExpanded,
    duplicateRequest,
    renameRequest,
    deleteRequest,
    clearHistory,
  } = useCollectionsStore();
  const { openFromConfig, tabs, activeTabId } = useTabsStore();
  const activeSavedRequestId = tabs.find((t) => t.id === activeTabId)?.savedRequestId;

  const [search, setSearch] = useState('');
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<PendingDelete>(null);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState('');
  const [importError, setImportError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExportCollection = (collectionId: string) => {
    const col = collections.find((c) => c.id === collectionId);
    if (!col) return;
    const colFolders = folders.filter((f) => f.collectionId === collectionId);
    const colRequests = requests.filter((r) => r.collectionId === collectionId);
    const json = exportCollectionToJson(col, colFolders, colRequests, { stripSecrets: true });
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${col.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'collection'}.reqo.json`;
    link.click();
    URL.revokeObjectURL(url);
    setOpenMenuId(null);
  };

  const handleImportFile = async (file: File | undefined) => {
    if (!file) return;
    setImportError(null);
    try {
      const text = await file.text();
      const parsed = parseImportedCollection(text);
      importCollection(parsed);
    } catch (err) {
      setImportError(err instanceof Error ? err.message : 'Invalid collection JSON file.');
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  if (sidebarCollapsed) return null;

  const query = search.trim().toLowerCase();

  const handleStartRename = (id: string, currentName: string) => {
    setRenamingId(id);
    setRenameValue(currentName);
    setOpenMenuId(null);
  };

  const handleCommitRename = (kind: 'collection' | 'request', id: string) => {
    if (renameValue.trim()) {
      if (kind === 'collection') renameCollection(id, renameValue);
      else renameRequest(id, renameValue);
    }
    setRenamingId(null);
  };

  const handleOpenSaved = (req: SavedRequest) => {
    openFromConfig(req.name, req.config, {
      savedRequestId: req.id,
      collectionId: req.collectionId,
      folderId: req.folderId,
    });
  };

  const handleConfirmDelete = () => {
    if (!pendingDelete) return;
    if (pendingDelete.kind === 'collection') {
      deleteCollection(pendingDelete.id);
      if (useAuthStore.getState().user) void syncDeleteCollection(pendingDelete.id);
    }
    if (pendingDelete.kind === 'request') {
      deleteRequest(pendingDelete.id);
      if (useAuthStore.getState().user) void syncDeleteRequest(pendingDelete.id);
    }
    if (pendingDelete.kind === 'clear-history') clearHistory();
    setPendingDelete(null);
  };

  return (
    <aside
      className="flex shrink-0 flex-col border-r"
      style={{
        width: `${sidebarWidth}px`,
        backgroundColor: 'var(--surface)',
        borderColor: 'var(--border)',
      }}
    >
      {activeRail === 'collections' && (
        <>
          <div className="flex items-center justify-between px-4 pt-5 pb-3">
            <span className="text-[14px] font-semibold" style={{ color: 'var(--text-primary)' }}>
              Collections
            </span>
            <div className="flex items-center gap-1">
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                className="hidden"
                aria-label="Import collection JSON file"
                onChange={(e) => void handleImportFile(e.target.files?.[0])}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                title="Import collection JSON"
                aria-label="Import collection"
                className="reqo-transition inline-flex h-7 w-7 items-center justify-center rounded opacity-75 hover:opacity-100"
                style={{ color: 'var(--text-secondary)' }}
              >
                <Upload className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  const nextName = `Collection ${collections.length + 1}`;
                  createCollection(nextName);
                  if (useAuthStore.getState().user) void syncCreateCollection(nextName);
                }}
                title="Create collection"
                aria-label="Create collection"
                className="reqo-transition inline-flex h-7 w-7 items-center justify-center rounded opacity-75 hover:opacity-100"
                style={{ color: 'var(--text-secondary)' }}
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>

          {importError && (
            <div
              className="mx-4 mb-2 rounded-[4px] border px-2.5 py-1.5 text-[11px]"
              style={{ borderColor: 'var(--error)', color: 'var(--error)' }}
            >
              {importError}
            </div>
          )}

          <div className="px-4 pb-4">
            <div
              className="flex h-9 items-center rounded-[5px] border px-3"
              style={{
                backgroundColor: 'var(--surface-elevated)',
                borderColor: 'var(--border)',
              }}
            >
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search requests..."
                aria-label="Search requests"
                className="w-full bg-transparent text-[13px] focus:outline-none"
                style={{ color: 'var(--text-primary)' }}
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-3 pb-4">
            {collections.length === 0 ? (
              <div className="px-2 py-6 text-center text-xs" style={{ color: 'var(--text-secondary)' }}>
                No collections yet.
              </div>
            ) : (
              collections.map((collection) => {
                const colFolders = folders.filter((f) => f.collectionId === collection.id);
                const rootRequests = requests.filter(
                  (r) =>
                    r.collectionId === collection.id &&
                    !r.folderId &&
                    (!query || r.name.toLowerCase().includes(query) || r.config.url.toLowerCase().includes(query)),
                );

                return (
                  <div key={collection.id} className="mb-2.5">
                    <div className="group relative flex items-center gap-1.5 rounded-[5px] px-2 py-2 hover:bg-black/5 dark:hover:bg-white/5">
                      <button
                        type="button"
                        onClick={() => toggleCollectionExpanded(collection.id)}
                        aria-label={collection.isExpanded ? 'Collapse collection' : 'Expand collection'}
                        className="flex h-4 w-4 items-center justify-center"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        {collection.isExpanded ? (
                          <ChevronDown className="h-3.5 w-3.5" />
                        ) : (
                          <ChevronRight className="h-3.5 w-3.5" />
                        )}
                      </button>

                      {renamingId === collection.id ? (
                        <input
                          type="text"
                          autoFocus
                          value={renameValue}
                          onChange={(e) => setRenameValue(e.target.value)}
                          onBlur={() => handleCommitRename('collection', collection.id)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') handleCommitRename('collection', collection.id);
                            if (e.key === 'Escape') setRenamingId(null);
                          }}
                          className="w-full rounded border px-1 text-xs"
                          style={{ borderColor: 'var(--accent)', backgroundColor: 'var(--bg)' }}
                        />
                      ) : (
                        <button
                          type="button"
                          onClick={() => toggleCollectionExpanded(collection.id)}
                          className="flex-1 truncate text-left text-[13px] font-medium"
                          style={{ color: 'var(--text-primary)' }}
                        >
                          {collection.name}
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() =>
                          setOpenMenuId(openMenuId === collection.id ? null : collection.id)
                        }
                        aria-label={`Actions for ${collection.name}`}
                        className="hidden h-5 w-5 items-center justify-center rounded group-hover:inline-flex"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        <MoreHorizontal className="h-3.5 w-3.5" />
                      </button>

                      {openMenuId === collection.id && (
                        <div
                          className="absolute top-7 right-1 z-20 w-36 rounded border py-1 text-xs shadow-sm"
                          style={{
                            backgroundColor: 'var(--surface-elevated)',
                            borderColor: 'var(--border)',
                          }}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              createFolder(collection.id, 'New Folder');
                              setOpenMenuId(null);
                            }}
                            className="flex w-full items-center gap-2 px-2.5 py-1.5 text-left hover:bg-black/5 dark:hover:bg-white/5"
                          >
                            <FolderPlus className="h-3 w-3" /> Add folder
                          </button>
                          <button
                            type="button"
                            onClick={() => handleExportCollection(collection.id)}
                            className="flex w-full items-center gap-2 px-2.5 py-1.5 text-left hover:bg-black/5 dark:hover:bg-white/5"
                          >
                            <Download className="h-3 w-3" /> Export JSON
                          </button>
                          <button
                            type="button"
                            onClick={() => handleStartRename(collection.id, collection.name)}
                            className="flex w-full items-center gap-2 px-2.5 py-1.5 text-left hover:bg-black/5 dark:hover:bg-white/5"
                          >
                            <Pencil className="h-3 w-3" /> Rename
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setOpenMenuId(null);
                              setPendingDelete({ kind: 'collection', id: collection.id, name: collection.name });
                            }}
                            className="flex w-full items-center gap-2 px-2.5 py-1.5 text-left hover:bg-black/5 dark:hover:bg-white/5"
                            style={{ color: 'var(--error)' }}
                          >
                            <Trash2 className="h-3 w-3" /> Delete
                          </button>
                        </div>
                      )}
                    </div>

                    {collection.isExpanded && (
                      <div className="mt-0.5 space-y-0.5 pl-1">
                        {colFolders.map((folder) => {
                          const folderRequests = requests.filter(
                            (r) =>
                              r.folderId === folder.id &&
                              (!query ||
                                r.name.toLowerCase().includes(query) ||
                                r.config.url.toLowerCase().includes(query)),
                          );
                          return (
                            <div key={folder.id} className="mb-0.5">
                              <button
                                type="button"
                                onClick={() => toggleFolderExpanded(folder.id)}
                                className="flex w-full items-center gap-1.5 rounded px-1.5 py-1 text-left text-xs hover:bg-black/5 dark:hover:bg-white/5"
                                style={{ color: 'var(--text-secondary)' }}
                              >
                                {folder.isExpanded ? (
                                  <ChevronDown className="h-3 w-3" />
                                ) : (
                                  <ChevronRight className="h-3 w-3" />
                                )}
                                <FolderIcon className="h-3 w-3" />
                                <span className="truncate">{folder.name}</span>
                              </button>
                              {folder.isExpanded && (
                                <div className="ml-3 pl-1">
                                  {folderRequests.map((req) => (
                                    <RequestRow
                                      key={req.id}
                                      req={req}
                                      isActive={activeSavedRequestId === req.id}
                                      isRenaming={renamingId === req.id}
                                      renameValue={renameValue}
                                      onRenameValueChange={setRenameValue}
                                      onCommitRename={() => handleCommitRename('request', req.id)}
                                      onCancelRename={() => setRenamingId(null)}
                                      isMenuOpen={openMenuId === req.id}
                                      onToggleMenu={() => setOpenMenuId(openMenuId === req.id ? null : req.id)}
                                      onOpen={() => handleOpenSaved(req)}
                                      onStartRename={() => handleStartRename(req.id, req.name)}
                                      onDuplicate={() => {
                                        duplicateRequest(req.id);
                                        setOpenMenuId(null);
                                      }}
                                      onDelete={() => {
                                        setOpenMenuId(null);
                                        setPendingDelete({ kind: 'request', id: req.id, name: req.name });
                                      }}
                                    />
                                  ))}
                                </div>
                              )}
                            </div>
                          );
                        })}

                        {rootRequests.map((req) => (
                          <RequestRow
                            key={req.id}
                            req={req}
                            isActive={activeSavedRequestId === req.id}
                            isRenaming={renamingId === req.id}
                            renameValue={renameValue}
                            onRenameValueChange={setRenameValue}
                            onCommitRename={() => handleCommitRename('request', req.id)}
                            onCancelRename={() => setRenamingId(null)}
                            isMenuOpen={openMenuId === req.id}
                            onToggleMenu={() => setOpenMenuId(openMenuId === req.id ? null : req.id)}
                            onOpen={() => handleOpenSaved(req)}
                            onStartRename={() => handleStartRename(req.id, req.name)}
                            onDuplicate={() => {
                              duplicateRequest(req.id);
                              setOpenMenuId(null);
                            }}
                            onDelete={() => {
                              setOpenMenuId(null);
                              setPendingDelete({ kind: 'request', id: req.id, name: req.name });
                            }}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </>
      )}

      {activeRail === 'history' && <HistoryPanel />}

      {activeRail === 'environments' && <EnvironmentPanel />}

      {activeRail === 'settings' && (
        <>
          <div
            className="flex h-9 items-center border-b px-3"
            style={{ borderColor: 'var(--border)' }}
          >
            <span className="text-[11px] font-medium uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>
              Settings
            </span>
          </div>
          <div className="flex-1 space-y-4 overflow-y-auto p-3 text-xs">
            <div>
              <h3 className="font-medium">Keyboard Shortcuts</h3>
              <dl className="mt-2 space-y-1.5 text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                <div className="flex items-center justify-between">
                  <dt>Send request</dt>
                  <dd className="font-mono rounded border px-1.5 py-0.5" style={{ borderColor: 'var(--border)' }}>
                    Ctrl / Cmd + Enter
                  </dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt>Save request</dt>
                  <dd className="font-mono rounded border px-1.5 py-0.5" style={{ borderColor: 'var(--border)' }}>
                    Ctrl / Cmd + S
                  </dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt>New request tab</dt>
                  <dd className="font-mono rounded border px-1.5 py-0.5" style={{ borderColor: 'var(--border)' }}>
                    Ctrl / Cmd + Alt + N
                  </dd>
                </div>
              </dl>
            </div>
            <div className="border-t pt-3" style={{ borderColor: 'var(--border)' }}>
              <h3 className="font-medium">Execution Mode</h3>
              <p className="mt-1 text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                Hosted backend mode blocks private/loopback targets by default for SSRF safety.
                Request execution engine is implemented in Phase 2.
              </p>
            </div>
          </div>
        </>
      )}

      <ConfirmDialog
        open={pendingDelete !== null}
        title={
          pendingDelete?.kind === 'clear-history'
            ? 'Clear request history?'
            : pendingDelete
              ? `Delete "${pendingDelete.name}"?`
              : ''
        }
        description={
          pendingDelete?.kind === 'collection'
            ? 'This will remove the collection along with its folders and saved requests.'
            : pendingDelete?.kind === 'clear-history'
              ? 'All recorded history entries will be removed.'
              : 'This action cannot be undone.'
        }
        confirmLabel="Delete"
        destructive
        onConfirm={handleConfirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </aside>
  );
}

interface RequestRowProps {
  req: SavedRequest;
  isRenaming: boolean;
  renameValue: string;
  onRenameValueChange: (val: string) => void;
  onCommitRename: () => void;
  onCancelRename: () => void;
  isMenuOpen: boolean;
  onToggleMenu: () => void;
  onOpen: () => void;
  onStartRename: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
}

function RequestRow({
  req,
  isActive,
  isRenaming,
  renameValue,
  onRenameValueChange,
  onCommitRename,
  onCancelRename,
  isMenuOpen,
  onToggleMenu,
  onOpen,
  onStartRename,
  onDuplicate,
  onDelete,
}: RequestRowProps & { isActive?: boolean }) {
  return (
    <div
      className="reqo-transition group relative flex items-center gap-2 rounded-[5px] px-2.5 py-2 reqo-hover"
      style={{
        backgroundColor: isActive ? 'var(--active-bg)' : undefined,
      }}
    >
      <span
        className="font-mono w-11 shrink-0 text-[11px] font-semibold tracking-tight"
        style={{ color: getMethodColor(req.config.method) }}
      >
        {getMethodShort(req.config.method)}
      </span>

      {isRenaming ? (
        <input
          type="text"
          autoFocus
          value={renameValue}
          onChange={(e) => onRenameValueChange(e.target.value)}
          onBlur={onCommitRename}
          onKeyDown={(e) => {
            if (e.key === 'Enter') onCommitRename();
            if (e.key === 'Escape') onCancelRename();
          }}
          className="w-full rounded border px-1 text-[13px]"
          style={{ borderColor: 'var(--accent)', backgroundColor: 'var(--bg)' }}
        />
      ) : (
        <button
          type="button"
          onClick={onOpen}
          className="flex-1 truncate text-left text-[13px]"
          style={{
            color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
            fontWeight: isActive ? 500 : 400,
          }}
        >
          {req.name}
        </button>
      )}

      <button
        type="button"
        onClick={onToggleMenu}
        aria-label={`Actions for ${req.name}`}
        className="hidden h-5 w-5 items-center justify-center rounded group-hover:inline-flex"
        style={{ color: 'var(--text-secondary)' }}
      >
        <MoreHorizontal className="h-3.5 w-3.5" />
      </button>

      {isMenuOpen && (
        <div
          className="absolute top-7 right-1 z-20 w-32 rounded border py-1 text-xs shadow-sm"
          style={{
            backgroundColor: 'var(--surface-elevated)',
            borderColor: 'var(--border)',
          }}
        >
          <button
            type="button"
            onClick={onStartRename}
            className="flex w-full items-center gap-2 px-2.5 py-1.5 text-left hover:bg-black/5 dark:hover:bg-white/5"
          >
            <Pencil className="h-3 w-3" /> Rename
          </button>
          <button
            type="button"
            onClick={onDuplicate}
            className="flex w-full items-center gap-2 px-2.5 py-1.5 text-left hover:bg-black/5 dark:hover:bg-white/5"
          >
            <Copy className="h-3 w-3" /> Duplicate
          </button>
          <button
            type="button"
            onClick={onDelete}
            className="flex w-full items-center gap-2 px-2.5 py-1.5 text-left hover:bg-black/5 dark:hover:bg-white/5"
            style={{ color: 'var(--error)' }}
          >
            <Trash2 className="h-3 w-3" /> Delete
          </button>
        </div>
      )}
    </div>
  );
}
