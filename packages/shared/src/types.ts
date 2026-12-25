export const HTTP_METHODS = [
  'GET',
  'POST',
  'PUT',
  'PATCH',
  'DELETE',
  'HEAD',
  'OPTIONS',
] as const;

export type HttpMethod = (typeof HTTP_METHODS)[number];

export type BodyMode = 'none' | 'json' | 'raw' | 'xml' | 'form-urlencoded';

export type AuthType = 'none' | 'bearer' | 'basic' | 'api-key';

export type ApiKeyLocation = 'header' | 'query';

export interface KeyValueRow {
  id: string;
  key: string;
  value: string;
  description: string;
  enabled: boolean;
}

export interface BearerAuthConfig {
  token: string;
}

export interface BasicAuthConfig {
  username: string;
  password: string;
}

export interface ApiKeyAuthConfig {
  key: string;
  value: string;
  addTo: ApiKeyLocation;
}

export interface AuthConfig {
  type: AuthType;
  bearer: BearerAuthConfig;
  basic: BasicAuthConfig;
  apiKey: ApiKeyAuthConfig;
}

export interface BodyConfig {
  mode: BodyMode;
  raw: string;
  formRows: KeyValueRow[];
}

export interface RequestConfig {
  method: HttpMethod;
  url: string;
  params: KeyValueRow[];
  headers: KeyValueRow[];
  auth: AuthConfig;
  body: BodyConfig;
  timeoutMs?: number;
}

export interface ApiExecutionResult {
  status: number;
  statusText: string;
  headers: Record<string, string | string[]>;
  body: unknown;
  rawBody: string;
  contentType: string;
  durationMs: number;
  sizeBytes: number;
  isBinary?: boolean;
}

export interface ApiExecutionError {
  code: string;
  message: string;
  details?: string;
}

export interface RequestTab {
  id: string;
  name: string;
  savedRequestId?: string;
  collectionId?: string;
  folderId?: string;
  config: RequestConfig;
  isDirty: boolean;
  isExecuting: boolean;
  response: ApiExecutionResult | null;
  error: ApiExecutionError | null;
}

export interface SavedRequest {
  id: string;
  name: string;
  collectionId: string;
  folderId?: string;
  config: RequestConfig;
  updatedAt: string;
}

export interface Folder {
  id: string;
  name: string;
  collectionId: string;
  parentId?: string;
  isExpanded: boolean;
}

export interface Collection {
  id: string;
  name: string;
  description?: string;
  isExpanded: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface EnvironmentVariable {
  id: string;
  key: string;
  value: string;
  isSecret: boolean;
  enabled: boolean;
}

export interface Environment {
  id: string;
  name: string;
  variables: EnvironmentVariable[];
}

export interface HistoryEntry {
  id: string;
  method: HttpMethod;
  url: string;
  status: number | null;
  durationMs: number | null;
  executedAt: string;
}

export const COMMON_HEADER_SUGGESTIONS = [
  'Accept',
  'Accept-Encoding',
  'Accept-Language',
  'Cache-Control',
  'Content-Type',
  'If-None-Match',
  'Origin',
  'User-Agent',
  'X-Correlation-ID',
  'X-Request-ID',
] as const;

export const AUTO_HEADERS = ['Host', 'Content-Length', 'Accept-Encoding', 'Connection'] as const;
