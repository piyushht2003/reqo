import {
  createDefaultRequestConfig,
  type Collection,
  type Environment,
  type Folder,
  type HistoryEntry,
  type HttpMethod,
  type RequestConfig,
  type SavedRequest,
} from '@reqo/shared';

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? '';

interface RemoteFolder {
  id: string;
  collectionId: string;
  parentId: string | null;
  name: string;
}

interface RemoteRequest {
  id: string;
  collectionId: string;
  folderId: string | null;
  name: string;
  method: string;
  url: string;
  paramsJson: unknown;
  headersJson: unknown;
  authJson: unknown;
  bodyJson: unknown;
  updatedAt: string;
}

interface RemoteCollection {
  id: string;
  name: string;
  description: string | null;
  createdAt: string;
  updatedAt: string;
  folders: RemoteFolder[];
  requests: RemoteRequest[];
}

interface RemoteEnvironment {
  id: string;
  name: string;
  variables: Array<{
    id: string;
    key: string;
    value: string;
    isSecret: boolean;
    enabled: boolean;
  }>;
}

interface RemoteHistory {
  id: string;
  method: string;
  url: string;
  status: number | null;
  durationMs: number | null;
  executedAt: string;
}

export interface HydratedWorkspace {
  collections: Collection[];
  folders: Folder[];
  requests: SavedRequest[];
  environments: Environment[];
  history: HistoryEntry[];
}

export async function fetchRemoteWorkspace(): Promise<HydratedWorkspace | null> {
  try {
    const res = await fetch(`${API_BASE}/api/workspace`, { credentials: 'include' });
    if (!res.ok) return null;
    const data = await res.json();

    const remoteCols: RemoteCollection[] = Array.isArray(data.collections) ? data.collections : [];
    const collections: Collection[] = remoteCols.map((c) => ({
      id: c.id,
      name: c.name,
      description: c.description ?? undefined,
      isExpanded: true,
      createdAt: c.createdAt,
      updatedAt: c.updatedAt,
    }));

    const folders: Folder[] = remoteCols.flatMap((c) =>
      c.folders.map((f) => ({
        id: f.id,
        collectionId: f.collectionId,
        parentId: f.parentId ?? undefined,
        name: f.name,
        isExpanded: true,
      })),
    );

    const requests: SavedRequest[] = remoteCols.flatMap((c) =>
      c.requests.map((r) => {
        const defaults = createDefaultRequestConfig({
          method: r.method as HttpMethod,
          url: r.url,
        });
        return {
          id: r.id,
          name: r.name,
          collectionId: r.collectionId,
          folderId: r.folderId ?? undefined,
          updatedAt: r.updatedAt,
          config: {
            method: r.method as HttpMethod,
            url: r.url,
            params: Array.isArray(r.paramsJson) ? r.paramsJson : defaults.params,
            headers: Array.isArray(r.headersJson) ? r.headersJson : defaults.headers,
            auth:
              r.authJson && typeof r.authJson === 'object'
                ? { ...defaults.auth, ...(r.authJson as Partial<RequestConfig['auth']>) }
                : defaults.auth,
            body:
              r.bodyJson && typeof r.bodyJson === 'object'
                ? { ...defaults.body, ...(r.bodyJson as Partial<RequestConfig['body']>) }
                : defaults.body,
          },
        };
      }),
    );

    const remoteEnvs: RemoteEnvironment[] = Array.isArray(data.environments) ? data.environments : [];
    const environments: Environment[] = remoteEnvs.map((e) => ({
      id: e.id,
      name: e.name,
      variables: e.variables,
    }));

    const remoteHistory: RemoteHistory[] = Array.isArray(data.history) ? data.history : [];
    const history: HistoryEntry[] = remoteHistory.map((h) => ({
      id: h.id,
      method: h.method as HttpMethod,
      url: h.url,
      status: h.status,
      durationMs: h.durationMs,
      executedAt: h.executedAt,
    }));

    return { collections, folders, requests, environments, history };
  } catch {
    return null;
  }
}

export async function syncCreateCollection(name: string): Promise<string | null> {
  try {
    const res = await fetch(`${API_BASE}/api/workspace/collections`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ name }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data.collection?.id ?? null;
  } catch {
    return null;
  }
}

export async function syncDeleteCollection(id: string): Promise<void> {
  await fetch(`${API_BASE}/api/workspace/collections/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    credentials: 'include',
  }).catch(() => {});
}

export async function syncSaveRequest(input: {
  name: string;
  collectionId: string;
  folderId?: string;
  config: RequestConfig;
}): Promise<string | null> {
  try {
    const res = await fetch(`${API_BASE}/api/workspace/requests`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(input),
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data.request?.id ?? null;
  } catch {
    return null;
  }
}

export async function syncDeleteRequest(id: string): Promise<void> {
  await fetch(`${API_BASE}/api/workspace/requests/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    credentials: 'include',
  }).catch(() => {});
}

export async function syncAddHistory(entry: {
  method: HttpMethod;
  url: string;
  status: number | null;
  durationMs: number | null;
}): Promise<void> {
  await fetch(`${API_BASE}/api/workspace/history`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(entry),
  }).catch(() => {});
}
