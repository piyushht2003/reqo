import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  createDefaultRequestConfig,
  type Collection,
  type Environment,
  type EnvironmentVariable,
  type Folder,
  type HistoryEntry,
  type ReqoCollectionExport,
  type RequestConfig,
  type SavedRequest,
} from '@reqo/shared';

interface CollectionsState {
  collections: Collection[];
  folders: Folder[];
  requests: SavedRequest[];
  environments: Environment[];
  history: HistoryEntry[];
  createCollection: (name: string) => void;
  importCollection: (data: ReqoCollectionExport) => void;
  renameCollection: (id: string, name: string) => void;
  deleteCollection: (id: string) => void;
  toggleCollectionExpanded: (id: string) => void;
  createFolder: (collectionId: string, name: string) => void;
  toggleFolderExpanded: (id: string) => void;
  saveRequest: (input: {
    id?: string;
    name: string;
    collectionId: string;
    folderId?: string;
    config: RequestConfig;
  }) => SavedRequest;
  duplicateRequest: (id: string) => void;
  renameRequest: (id: string, name: string) => void;
  deleteRequest: (id: string) => void;
  createEnvironment: (name: string) => string;
  renameEnvironment: (id: string, name: string) => void;
  deleteEnvironment: (id: string) => void;
  addEnvVariable: (envId: string) => void;
  updateEnvVariable: (envId: string, varId: string, patch: Partial<EnvironmentVariable>) => void;
  deleteEnvVariable: (envId: string, varId: string) => void;
  addHistoryEntry: (entry: Omit<HistoryEntry, 'id' | 'executedAt'>) => void;
  deleteHistoryEntry: (id: string) => void;
  clearHistory: () => void;
  hydrateFromServer: (data: {
    collections: Collection[];
    folders: Folder[];
    requests: SavedRequest[];
    environments: Environment[];
    history: HistoryEntry[];
  }) => void;
}

const usersColId = 'col-users-api';
const authColId = 'col-auth';
const productsColId = 'col-products-api';

export const useCollectionsStore = create<CollectionsState>()(
  persist(
    (set) => ({
      collections: [
        {
          id: usersColId,
          name: 'Users API',
          isExpanded: true,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        {
          id: authColId,
          name: 'Authentication',
          isExpanded: false,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        {
          id: productsColId,
          name: 'Products API',
          isExpanded: false,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      ],
      folders: [],
      requests: [
        {
          id: 'req-get-users',
          name: 'Get all users',
          collectionId: usersColId,
          config: createDefaultRequestConfig({
            method: 'GET',
            url: '{{BASE_URL}}/users?limit=10',
            params: [
              { id: 'p-limit', key: 'limit', value: '10', description: '', enabled: true },
            ],
          }),
          updatedAt: new Date().toISOString(),
        },
        {
          id: 'req-create-user',
          name: 'Create user',
          collectionId: usersColId,
          config: createDefaultRequestConfig({
            method: 'POST',
            url: '{{BASE_URL}}/users',
            body: {
              mode: 'json',
              raw: JSON.stringify({ name: 'Alex', email: 'alex@example.com' }, null, 2),
              formRows: [],
            },
          }),
          updatedAt: new Date().toISOString(),
        },
        {
          id: 'req-update-user',
          name: 'Update user',
          collectionId: usersColId,
          config: createDefaultRequestConfig({
            method: 'PUT',
            url: '{{BASE_URL}}/users/1',
            body: {
              mode: 'json',
              raw: JSON.stringify({ name: 'Alex Updated' }, null, 2),
              formRows: [],
            },
          }),
          updatedAt: new Date().toISOString(),
        },
        {
          id: 'req-delete-user',
          name: 'Delete user',
          collectionId: usersColId,
          config: createDefaultRequestConfig({
            method: 'DELETE',
            url: '{{BASE_URL}}/users/1',
          }),
          updatedAt: new Date().toISOString(),
        },
      ],
      environments: [
        {
          id: 'env-dev',
          name: 'Development',
          variables: [
            { id: 'v-1', key: 'BASE_URL', value: 'https://jsonplaceholder.typicode.com', isSecret: false, enabled: true },
            { id: 'v-2', key: 'API_TOKEN', value: '', isSecret: true, enabled: true },
          ],
        },
        {
          id: 'env-staging',
          name: 'Staging',
          variables: [
            { id: 'v-3', key: 'BASE_URL', value: 'https://staging.example.com', isSecret: false, enabled: true },
          ],
        },
        {
          id: 'env-prod',
          name: 'Production',
          variables: [
            { id: 'v-4', key: 'BASE_URL', value: 'https://api.example.com', isSecret: false, enabled: true },
          ],
        },
      ],
      history: [],

      createCollection: (name) =>
        set((state) => ({
          collections: [
            ...state.collections,
            {
              id: `col-${crypto.randomUUID()}`,
              name: name.trim() || 'New Collection',
              isExpanded: true,
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            },
          ],
        })),

      importCollection: (data) =>
        set((state) => {
          const now = new Date().toISOString();
          const collectionId = `col-${crypto.randomUUID()}`;
          const folderIdMap = new Map<string, string>();
          const newFolders: Folder[] = data.folders.map((f) => {
            const newId = `fld-${crypto.randomUUID()}`;
            folderIdMap.set(f.id, newId);
            return {
              id: newId,
              name: f.name,
              collectionId,
              parentId: f.parentId ? folderIdMap.get(f.parentId) : undefined,
              isExpanded: true,
            };
          });
          const newRequests: SavedRequest[] = data.requests.map((r) => ({
            id: `req-${crypto.randomUUID()}`,
            name: r.name,
            collectionId,
            folderId: r.folderId ? folderIdMap.get(r.folderId) : undefined,
            config: structuredClone(r.config),
            updatedAt: now,
          }));
          return {
            collections: [
              ...state.collections,
              {
                id: collectionId,
                name: data.collection.name,
                description: data.collection.description,
                isExpanded: true,
                createdAt: now,
                updatedAt: now,
              },
            ],
            folders: [...state.folders, ...newFolders],
            requests: [...state.requests, ...newRequests],
          };
        }),

      renameCollection: (id, name) =>
        set((state) => ({
          collections: state.collections.map((c) =>
            c.id === id ? { ...c, name: name.trim() || c.name, updatedAt: new Date().toISOString() } : c,
          ),
        })),

      deleteCollection: (id) =>
        set((state) => ({
          collections: state.collections.filter((c) => c.id !== id),
          folders: state.folders.filter((f) => f.collectionId !== id),
          requests: state.requests.filter((r) => r.collectionId !== id),
        })),

      toggleCollectionExpanded: (id) =>
        set((state) => ({
          collections: state.collections.map((c) =>
            c.id === id ? { ...c, isExpanded: !c.isExpanded } : c,
          ),
        })),

      createFolder: (collectionId, name) =>
        set((state) => ({
          folders: [
            ...state.folders,
            {
              id: `fld-${crypto.randomUUID()}`,
              name: name.trim() || 'New Folder',
              collectionId,
              isExpanded: true,
            },
          ],
        })),

      toggleFolderExpanded: (id) =>
        set((state) => ({
          folders: state.folders.map((f) =>
            f.id === id ? { ...f, isExpanded: !f.isExpanded } : f,
          ),
        })),

      saveRequest: (input) => {
        const now = new Date().toISOString();
        const saved: SavedRequest = {
          id: input.id ?? `req-${crypto.randomUUID()}`,
          name: input.name.trim() || 'Untitled Request',
          collectionId: input.collectionId,
          folderId: input.folderId,
          config: structuredClone(input.config),
          updatedAt: now,
        };
        set((state) => {
          const exists = state.requests.some((r) => r.id === saved.id);
          return {
            requests: exists
              ? state.requests.map((r) => (r.id === saved.id ? saved : r))
              : [...state.requests, saved],
          };
        });
        return saved;
      },

      duplicateRequest: (id) =>
        set((state) => {
          const source = state.requests.find((r) => r.id === id);
          if (!source) return state;
          return {
            requests: [
              ...state.requests,
              {
                ...source,
                id: `req-${crypto.randomUUID()}`,
                name: `${source.name} Copy`,
                config: structuredClone(source.config),
                updatedAt: new Date().toISOString(),
              },
            ],
          };
        }),

      renameRequest: (id, name) =>
        set((state) => ({
          requests: state.requests.map((r) =>
            r.id === id ? { ...r, name: name.trim() || r.name, updatedAt: new Date().toISOString() } : r,
          ),
        })),

      deleteRequest: (id) =>
        set((state) => ({
          requests: state.requests.filter((r) => r.id !== id),
        })),

      createEnvironment: (name) => {
        const id = `env-${crypto.randomUUID()}`;
        set((state) => ({
          environments: [
            ...state.environments,
            { id, name: name.trim() || 'New Environment', variables: [] },
          ],
        }));
        return id;
      },

      renameEnvironment: (id, name) =>
        set((state) => ({
          environments: state.environments.map((e) =>
            e.id === id ? { ...e, name: name.trim() || e.name } : e,
          ),
        })),

      deleteEnvironment: (id) =>
        set((state) => ({
          environments: state.environments.filter((e) => e.id !== id),
        })),

      addEnvVariable: (envId) =>
        set((state) => ({
          environments: state.environments.map((e) =>
            e.id === envId
              ? {
                  ...e,
                  variables: [
                    ...e.variables,
                    {
                      id: `var-${crypto.randomUUID()}`,
                      key: '',
                      value: '',
                      isSecret: false,
                      enabled: true,
                    },
                  ],
                }
              : e,
          ),
        })),

      updateEnvVariable: (envId, varId, patch) =>
        set((state) => ({
          environments: state.environments.map((e) =>
            e.id === envId
              ? {
                  ...e,
                  variables: e.variables.map((v) =>
                    v.id === varId ? { ...v, ...patch } : v,
                  ),
                }
              : e,
          ),
        })),

      deleteEnvVariable: (envId, varId) =>
        set((state) => ({
          environments: state.environments.map((e) =>
            e.id === envId
              ? { ...e, variables: e.variables.filter((v) => v.id !== varId) }
              : e,
          ),
        })),

      addHistoryEntry: (entry) =>
        set((state) => ({
          history: [
            {
              ...entry,
              id: `hist-${crypto.randomUUID()}`,
              executedAt: new Date().toISOString(),
            },
            ...state.history,
          ].slice(0, 100),
        })),

      deleteHistoryEntry: (id) =>
        set((state) => ({
          history: state.history.filter((h) => h.id !== id),
        })),

      clearHistory: () => set({ history: [] }),

      hydrateFromServer: (data) =>
        set((state) => ({
          collections: data.collections.length > 0 ? data.collections : state.collections,
          folders: data.collections.length > 0 ? data.folders : state.folders,
          requests: data.collections.length > 0 ? data.requests : state.requests,
          environments: data.environments.length > 0 ? data.environments : state.environments,
          history: data.history.length > 0 ? data.history : state.history,
        })),
    }),
    {
      name: 'reqo.workspace.v1',
    },
  ),
);
