import { create } from 'zustand';
import {
  buildUrlWithQueryParams,
  createDefaultRequestConfig,
  createEmptyKeyValueRow,
  parseQueryParamsFromUrl,
  type ApiExecutionError,
  type ApiExecutionResult,
  type AuthConfig,
  type BodyConfig,
  type HttpMethod,
  type KeyValueRow,
  type RequestConfig,
  type RequestTab,
} from '@reqo/shared';

interface TabsState {
  tabs: RequestTab[];
  activeTabId: string;
  createTab: (overrides?: Partial<Omit<RequestTab, 'id'>>) => string;
  closeTab: (id: string) => void;
  setActiveTab: (id: string) => void;
  renameTab: (id: string, name: string) => void;
  updateMethod: (id: string, method: HttpMethod) => void;
  updateUrl: (id: string, url: string) => void;
  updateParams: (id: string, params: KeyValueRow[]) => void;
  updateHeaders: (id: string, headers: KeyValueRow[]) => void;
  updateAuth: (id: string, auth: AuthConfig) => void;
  updateBody: (id: string, body: BodyConfig) => void;
  setExecuting: (id: string, isExecuting: boolean) => void;
  setResponse: (id: string, response: ApiExecutionResult | null, error?: ApiExecutionError | null) => void;
  markSaved: (id: string, meta?: { savedRequestId?: string; collectionId?: string; folderId?: string; name?: string }) => void;
  openFromConfig: (name: string, config: RequestConfig, meta?: { savedRequestId?: string; collectionId?: string; folderId?: string }) => void;
}

const initialTabId = 'tab-initial';

const initialTabs: RequestTab[] = [
  {
    id: initialTabId,
    name: 'Get all users',
    savedRequestId: 'req-get-users',
    collectionId: 'col-users-api',
    config: createDefaultRequestConfig({
      method: 'GET',
      url: 'https://jsonplaceholder.typicode.com/users?limit=10',
      params: [
        { id: 'p-limit', key: 'limit', value: '10', description: '', enabled: true },
      ],
    }),
    isDirty: false,
    isExecuting: false,
    response: null,
    error: null,
  },
];

function mutateTab(
  tabs: RequestTab[],
  id: string,
  updater: (tab: RequestTab) => RequestTab,
): RequestTab[] {
  return tabs.map((tab) => (tab.id === id ? updater(tab) : tab));
}

export const useTabsStore = create<TabsState>((set) => ({
  tabs: initialTabs,
  activeTabId: initialTabId,

  createTab: (overrides = {}) => {
    const id = `tab-${crypto.randomUUID()}`;
    const newTab: RequestTab = {
      id,
      name: overrides.name ?? 'Untitled Request',
      savedRequestId: overrides.savedRequestId,
      collectionId: overrides.collectionId,
      folderId: overrides.folderId,
      config: overrides.config ?? createDefaultRequestConfig(),
      isDirty: overrides.isDirty ?? false,
      isExecuting: false,
      response: null,
      error: null,
    };
    set((state) => ({
      tabs: [...state.tabs, newTab],
      activeTabId: id,
    }));
    return id;
  },

  closeTab: (id) =>
    set((state) => {
      if (state.tabs.length === 1) {
        const replacementId = `tab-${crypto.randomUUID()}`;
        return {
          tabs: [
            {
              id: replacementId,
              name: 'Untitled Request',
              config: createDefaultRequestConfig(),
              isDirty: false,
              isExecuting: false,
              response: null,
              error: null,
            },
          ],
          activeTabId: replacementId,
        };
      }
      const index = state.tabs.findIndex((t) => t.id === id);
      const nextTabs = state.tabs.filter((t) => t.id !== id);
      let nextActive = state.activeTabId;
      if (state.activeTabId === id) {
        nextActive = nextTabs[Math.max(0, index - 1)].id;
      }
      return { tabs: nextTabs, activeTabId: nextActive };
    }),

  setActiveTab: (id) => set({ activeTabId: id }),

  renameTab: (id, name) =>
    set((state) => ({
      tabs: mutateTab(state.tabs, id, (tab) => ({ ...tab, name, isDirty: true })),
    })),

  updateMethod: (id, method) =>
    set((state) => ({
      tabs: mutateTab(state.tabs, id, (tab) => ({
        ...tab,
        config: { ...tab.config, method },
        isDirty: true,
      })),
    })),

  updateUrl: (id, url) =>
    set((state) => ({
      tabs: mutateTab(state.tabs, id, (tab) => {
        const parsed = parseQueryParamsFromUrl(url);
        const disabledParams = tab.config.params.filter((p) => !p.enabled);
        const nextParams =
          parsed.length > 0 || disabledParams.length > 0
            ? [...parsed, ...disabledParams, createEmptyKeyValueRow()]
            : [createEmptyKeyValueRow()];
        return {
          ...tab,
          config: { ...tab.config, url, params: nextParams },
          isDirty: true,
        };
      }),
    })),

  updateParams: (id, params) =>
    set((state) => ({
      tabs: mutateTab(state.tabs, id, (tab) => {
        const nextUrl = buildUrlWithQueryParams(tab.config.url, params);
        return {
          ...tab,
          config: { ...tab.config, url: nextUrl, params },
          isDirty: true,
        };
      }),
    })),

  updateHeaders: (id, headers) =>
    set((state) => ({
      tabs: mutateTab(state.tabs, id, (tab) => ({
        ...tab,
        config: { ...tab.config, headers },
        isDirty: true,
      })),
    })),

  updateAuth: (id, auth) =>
    set((state) => ({
      tabs: mutateTab(state.tabs, id, (tab) => ({
        ...tab,
        config: { ...tab.config, auth },
        isDirty: true,
      })),
    })),

  updateBody: (id, body) =>
    set((state) => ({
      tabs: mutateTab(state.tabs, id, (tab) => ({
        ...tab,
        config: { ...tab.config, body },
        isDirty: true,
      })),
    })),

  setExecuting: (id, isExecuting) =>
    set((state) => ({
      tabs: mutateTab(state.tabs, id, (tab) => ({ ...tab, isExecuting })),
    })),

  setResponse: (id, response, error = null) =>
    set((state) => ({
      tabs: mutateTab(state.tabs, id, (tab) => ({
        ...tab,
        isExecuting: false,
        response,
        error,
      })),
    })),

  markSaved: (id, meta = {}) =>
    set((state) => ({
      tabs: mutateTab(state.tabs, id, (tab) => ({
        ...tab,
        name: meta.name ?? tab.name,
        savedRequestId: meta.savedRequestId ?? tab.savedRequestId,
        collectionId: meta.collectionId ?? tab.collectionId,
        folderId: meta.folderId ?? tab.folderId,
        isDirty: false,
      })),
    })),

  openFromConfig: (name, config, meta = {}) =>
    set((state) => {
      if (meta.savedRequestId) {
        const existing = state.tabs.find((t) => t.savedRequestId === meta.savedRequestId);
        if (existing) {
          return { activeTabId: existing.id };
        }
      }
      const id = `tab-${crypto.randomUUID()}`;
      return {
        tabs: [
          ...state.tabs,
          {
            id,
            name,
            savedRequestId: meta.savedRequestId,
            collectionId: meta.collectionId,
            folderId: meta.folderId,
            config: structuredClone(config),
            isDirty: false,
            isExecuting: false,
            response: null,
            error: null,
          },
        ],
        activeTabId: id,
      };
    }),
}));
