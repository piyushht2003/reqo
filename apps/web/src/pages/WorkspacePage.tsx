import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { resolveRequestConfig } from '@reqo/shared';
import { TopBar } from '../features/workspace/TopBar';
import { ActivityRail } from '../features/workspace/ActivityRail';
import { Sidebar } from '../features/workspace/Sidebar';
import { RequestTabs } from '../features/workspace/RequestTabs';
import { RequestBar } from '../features/workspace/RequestBar';
import { RequestConfigPanel } from '../features/workspace/RequestConfigPanel';
import { ResponsePanel } from '../features/workspace/ResponsePanel';
import { StatusBar } from '../features/workspace/StatusBar';
import { CommandPalette } from '../features/workspace/CommandPalette';
import { CurlModal } from '../features/workspace/CurlModal';
import { AuthModal } from '../features/workspace/AuthModal';
import { CollectionRunnerModal } from '../features/workspace/CollectionRunnerModal';
import { useTabsStore } from '../stores/useTabsStore';
import { useWorkspaceStore } from '../stores/useWorkspaceStore';
import { useCollectionsStore } from '../stores/useCollectionsStore';
import { useAuthStore } from '../stores/useAuthStore';
import { executeRequest } from '../services/api';
import { syncAddHistory, syncSaveRequest } from '../services/sync';

export function WorkspacePage() {
  const {
    tabs,
    activeTabId,
    createTab,
    updateMethod,
    updateUrl,
    updateParams,
    updateHeaders,
    updateAuth,
    updateBody,
    setExecuting,
    setResponse,
    markSaved,
  } = useTabsStore();

  const {
    sidebarCollapsed,
    setSidebarWidth,
    splitOrientation,
    splitRatio,
    setSplitRatio,
    activeEnvironmentId,
  } = useWorkspaceStore();

  const { collections, environments, saveRequest, addHistoryEntry } = useCollectionsStore();

  const activeTab = tabs.find((t) => t.id === activeTabId) ?? tabs[0];
  const activeEnvironment = environments.find((e) => e.id === activeEnvironmentId) ?? null;

  const resolution = useMemo(
    () => (activeTab ? resolveRequestConfig(activeTab.config, activeEnvironment) : null),
    [activeTab, activeEnvironment],
  );

  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [curlModalMode, setCurlModalMode] = useState<'export' | 'import' | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [runnerModalOpen, setRunnerModalOpen] = useState(false);
  const abortControllersRef = useRef<Map<string, AbortController>>(new Map());
  const splitContainerRef = useRef<HTMLDivElement>(null);

  const handleSend = useCallback(async () => {
    if (!activeTab) return;
    const { resolvedConfig } = resolveRequestConfig(activeTab.config, activeEnvironment);
    if (!resolvedConfig.url.trim()) {
      setResponse(activeTab.id, null, {
        code: 'INVALID_URL',
        message: 'Please enter a request URL before sending.',
      });
      return;
    }

    abortControllersRef.current.get(activeTab.id)?.abort();
    const controller = new AbortController();
    abortControllersRef.current.set(activeTab.id, controller);

    setExecuting(activeTab.id, true);
    const outcome = await executeRequest(resolvedConfig, controller.signal);
    abortControllersRef.current.delete(activeTab.id);

    if (outcome.ok) {
      setResponse(activeTab.id, outcome.data, null);
      const historyEntry = {
        method: resolvedConfig.method,
        url: resolvedConfig.url,
        status: outcome.data.status,
        durationMs: outcome.data.durationMs,
      };
      addHistoryEntry(historyEntry);
      if (useAuthStore.getState().user) {
        void syncAddHistory(historyEntry);
      }
    } else {
      setResponse(activeTab.id, null, outcome.error);
      if (outcome.error.code !== 'REQUEST_CANCELLED') {
        const historyEntry = {
          method: resolvedConfig.method,
          url: resolvedConfig.url,
          status: null,
          durationMs: null,
        };
        addHistoryEntry(historyEntry);
        if (useAuthStore.getState().user) {
          void syncAddHistory(historyEntry);
        }
      }
    }
  }, [activeTab, activeEnvironment, setExecuting, setResponse, addHistoryEntry]);

  const handleCancel = useCallback(() => {
    if (!activeTab) return;
    abortControllersRef.current.get(activeTab.id)?.abort();
    abortControllersRef.current.delete(activeTab.id);
    setResponse(activeTab.id, null, {
      code: 'REQUEST_CANCELLED',
      message: 'Request was cancelled.',
    });
  }, [activeTab, setResponse]);

  const handleSave = useCallback(() => {
    if (!activeTab) return;
    const targetCollectionId = activeTab.collectionId ?? collections[0]?.id;
    if (!targetCollectionId) return;
    const saved = saveRequest({
      id: activeTab.savedRequestId,
      name: activeTab.name,
      collectionId: targetCollectionId,
      folderId: activeTab.folderId,
      config: activeTab.config,
    });
    markSaved(activeTab.id, {
      savedRequestId: saved.id,
      collectionId: saved.collectionId,
      folderId: saved.folderId,
      name: saved.name,
    });
    if (useAuthStore.getState().user) {
      void syncSaveRequest({
        name: saved.name,
        collectionId: saved.collectionId,
        folderId: saved.folderId,
        config: saved.config,
      });
    }
  }, [activeTab, collections, saveRequest, markSaved]);

  // Global keyboard shortcuts (capture phase so shortcuts work even inside Monaco Editor;
  // use e.code for letter keys so macOS Option/Alt dead keys don't break Ctrl/Cmd+Alt+N).
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const mod = e.ctrlKey || e.metaKey;
      if (!mod) return;

      if (e.key === 'Enter') {
        e.preventDefault();
        void handleSend();
      } else if ((e.code === 'KeyS' || e.key.toLowerCase() === 's') && !e.altKey) {
        e.preventDefault();
        handleSave();
      } else if ((e.code === 'KeyK' || e.key.toLowerCase() === 'k') && !e.altKey) {
        e.preventDefault();
        setCommandPaletteOpen((open) => !open);
      } else if ((e.code === 'KeyN' || e.key.toLowerCase() === 'n') && e.altKey) {
        e.preventDefault();
        createTab();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [handleSend, handleSave, createTab]);

  const startSidebarResize = (e: React.MouseEvent) => {
    e.preventDefault();
    const startX = e.clientX;
    const startWidth = useWorkspaceStore.getState().sidebarWidth;
    const onMove = (ev: MouseEvent) => setSidebarWidth(startWidth + (ev.clientX - startX));
    const onUp = () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  };

  const startSplitResize = (e: React.MouseEvent) => {
    e.preventDefault();
    const container = splitContainerRef.current;
    if (!container) return;
    const rect = container.getBoundingClientRect();

    const onMove = (ev: MouseEvent) => {
      const ratio =
        splitOrientation === 'vertical'
          ? (ev.clientY - rect.top) / rect.height
          : (ev.clientX - rect.left) / rect.width;
      setSplitRatio(ratio);
    };
    const onUp = () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  };

  const requestSize = `${Math.round(splitRatio * 100)}%`;

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden" style={{ backgroundColor: 'var(--bg)' }}>
      <TopBar
        onOpenCommandPalette={() => setCommandPaletteOpen(true)}
        onOpenAuth={() => setAuthModalOpen(true)}
      />

      <div className="flex min-h-0 flex-1 overflow-hidden">
        <ActivityRail />
        <Sidebar />

        {!sidebarCollapsed && (
          <div
            onMouseDown={startSidebarResize}
            role="separator"
            aria-orientation="vertical"
            aria-label="Resize sidebar"
            className="hidden w-1 shrink-0 cursor-col-resize transition-colors hover:bg-[var(--accent)] md:block"
          />
        )}

        <main className="flex min-w-0 flex-1 flex-col overflow-hidden">
          <RequestTabs />

          {activeTab && (
            <>
              <RequestBar
                tab={activeTab}
                resolvedUrl={resolution?.resolvedConfig.url}
                missingVariables={resolution?.missingVariables}
                onMethodChange={(method) => updateMethod(activeTab.id, method)}
                onUrlChange={(url) => updateUrl(activeTab.id, url)}
                onSend={() => void handleSend()}
                onCancel={handleCancel}
                onSave={handleSave}
              />

              <div
                ref={splitContainerRef}
                className={`flex min-h-0 flex-1 overflow-hidden ${
                  splitOrientation === 'vertical' ? 'flex-col' : 'flex-col md:flex-row'
                }`}
              >
                <div
                  className="min-h-[160px] min-w-0 overflow-hidden"
                  style={
                    splitOrientation === 'vertical'
                      ? { height: requestSize, flexShrink: 0 }
                      : { width: requestSize, flexShrink: 0 }
                  }
                >
                  <RequestConfigPanel
                    tab={activeTab}
                    onParamsChange={(params) => updateParams(activeTab.id, params)}
                    onHeadersChange={(headers) => updateHeaders(activeTab.id, headers)}
                    onAuthChange={(auth) => updateAuth(activeTab.id, auth)}
                    onBodyChange={(body) => updateBody(activeTab.id, body)}
                  />
                </div>

                <div
                  onMouseDown={startSplitResize}
                  role="separator"
                  aria-orientation={splitOrientation === 'vertical' ? 'horizontal' : 'vertical'}
                  aria-label="Resize request and response panels"
                  className={`shrink-0 transition-colors hover:bg-[var(--accent)] ${
                    splitOrientation === 'vertical'
                      ? 'h-[3px] w-full cursor-row-resize border-y'
                      : 'h-[3px] w-full border-y md:h-full md:w-[3px] md:cursor-col-resize md:border-x md:border-y-0'
                  }`}
                  style={{ borderColor: 'var(--border)' }}
                />

                <div className="min-h-[160px] min-w-0 flex-1 overflow-hidden">
                  <ResponsePanel tab={activeTab} />
                </div>
              </div>
            </>
          )}
        </main>
      </div>

      <StatusBar
        activeTab={activeTab}
        onOpenCommandPalette={() => setCommandPaletteOpen(true)}
      />

      <CommandPalette
        open={commandPaletteOpen}
        onClose={() => setCommandPaletteOpen(false)}
        onSend={() => void handleSend()}
        onOpenCurl={(mode) => setCurlModalMode(mode)}
        onOpenRunner={() => setRunnerModalOpen(true)}
        onOpenAuth={() => setAuthModalOpen(true)}
      />

      <AuthModal open={authModalOpen} onClose={() => setAuthModalOpen(false)} />
      <CollectionRunnerModal open={runnerModalOpen} onClose={() => setRunnerModalOpen(false)} />

      {activeTab && (
        <CurlModal
          open={curlModalMode !== null}
          mode={curlModalMode ?? 'export'}
          activeConfig={resolution?.resolvedConfig ?? activeTab.config}
          onImport={(config) => createTab({ name: 'Imported cURL', config, isDirty: true })}
          onClose={() => setCurlModalMode(null)}
        />
      )}
    </div>
  );
}
