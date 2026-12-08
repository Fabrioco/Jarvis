import { getStoredConnection, type AuthConnection } from '@/lib/auth';

export type ApiErrorKind = 'unauthorized' | 'forbidden' | 'timeout' | 'network' | 'http';

export class GatewayApiError extends Error {
  kind: ApiErrorKind;
  status?: number;
  endpoint?: string;

  constructor(
    message: string,
    opts: { kind: ApiErrorKind; status?: number; endpoint?: string; cause?: unknown },
  ) {
    super(message);
    this.name = 'GatewayApiError';
    this.kind = opts.kind;
    this.status = opts.status;
    this.endpoint = opts.endpoint;
    if (opts.cause !== undefined) {
      (this as Error & { cause?: unknown }).cause = opts.cause;
    }
  }
}

export type GatewayRequestOptions = {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  headers?: Record<string, string>;
  body?: unknown;
  timeoutMs?: number;
  connection?: Partial<AuthConnection>;
  signal?: AbortSignal;
};

export type GatewayHealthResult = {
  ok: boolean;
  reachable: boolean;
  authOk: boolean;
  status?: number;
  endpoint?: string;
  message: string;
};

export type HealthResponse = {
  status?: string;
  timestamp?: string;
  [key: string]: unknown;
};

export type SessionItem = {
  id: string;
  title?: string;
  name?: string;
  status?: string;
  updatedAt?: string;
  createdAt?: string;
  [key: string]: unknown;
};

export type ChatMessageItem = {
  id?: string;
  role?: 'user' | 'assistant' | 'system' | 'tool';
  content?: string;
  createdAt?: string;
  [key: string]: unknown;
};

export type ChatRequest = {
  model?: string;
  messages: { role: string; content: string }[];
  stream?: boolean;
};

export type ChatResponse = {
  id?: string;
  object?: string;
  created?: number;
  model?: string;
  choices?: {
    index?: number;
    message?: { role?: string; content?: string };
    delta?: { role?: string; content?: string };
    finish_reason?: string | null;
  }[];
  [key: string]: unknown;
};

const DEFAULT_TIMEOUT_MS = 10000;

function normalizeGatewayUrl(input: string): string {
  return (input || '').trim().replace(/\/+$/, '');
}

function buildUrl(baseUrl: string, path: string): string {
  const base = normalizeGatewayUrl(baseUrl);
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return `${base}${normalizedPath}`;
}

const base64Chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

function base64Encode(input: string): string {
  let output = '';
  // Converte string para array de bytes (ASCII/UTF-8 simples)
  const bytes: number[] = [];
  for (let i = 0; i < input.length; i++) {
    bytes.push(input.charCodeAt(i));
  }

  for (let i = 0; i < bytes.length; i += 3) {
    const b1 = bytes[i];
    const b2 = bytes[i + 1];
    const b3 = bytes[i + 2];
    const triplet = (b1 << 16) | ((b2 ?? 0) << 8) | (b3 ?? 0);
    output += base64Chars[(triplet >>> 18) & 0x3f];
    output += base64Chars[(triplet >>> 12) & 0x3f];
    output += base64Chars[(triplet >>> 6) & 0x3f];
    output += base64Chars[triplet & 0x3f];
  }
  const pad = bytes.length % 3;
  if (pad === 1) {
    output = output.slice(0, -2) + '==';
  } else if (pad === 2) {
    output = output.slice(0, -1) + '=';
  }
  return output;
}

function basicAuthHeader(username: string, password: string): string {
  const credentials = `${username}:${password}`;
  return `Basic ${base64Encode(credentials)}`;
}

function buildHeaders(token?: string, password?: string, extra?: Record<string, string>, hasBody?: boolean): Record<string, string> {
  const headers: Record<string, string> = {
    Accept: 'application/json',
    'bypass-tunnel-reminder': '1',
    ...(extra || {}),
  };
  if (hasBody && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }
  const trimmedToken = (token || '').trim();
  const trimmedPassword = (password || '').trim();
  // OpenCode na porta 49374 usa Basic Auth com usuário "opencode" e senha.
  if (trimmedPassword) {
    headers.Authorization = basicAuthHeader('opencode', trimmedPassword);
  } else if (trimmedToken) {
    headers.Authorization = `Bearer ${trimmedToken}`;
  }
  return headers;
}

async function resolveConnection(connection?: Partial<AuthConnection>): Promise<AuthConnection> {
  const stored = await getStoredConnection();
  return {
    gatewayUrl: normalizeGatewayUrl(connection?.gatewayUrl ?? stored.gatewayUrl),
    token: ((connection?.token ?? stored.token) || '').trim(),
    password: ((connection?.password ?? stored.password) || '').trim(),
  };
}

function toApiError(err: unknown, endpoint: string, timeoutMs: number): GatewayApiError {
  if (err instanceof GatewayApiError) return err;

  if (err && typeof err === 'object' && 'name' in err && (err as { name?: string }).name === 'AbortError') {
    return new GatewayApiError(`Tempo limite ao conectar (${timeoutMs}ms).`, {
      kind: 'timeout',
      endpoint,
      cause: err,
    });
  }

  const message = err instanceof Error ? err.message : String(err);
  return new GatewayApiError(message || 'Falha de rede ao conectar ao gateway.', {
    kind: 'network',
    endpoint,
    cause: err,
  });
}

export async function gatewayFetch(path: string, options: GatewayRequestOptions = {}): Promise<Response> {
  const { timeoutMs = DEFAULT_TIMEOUT_MS, method = 'GET', headers, body, connection, signal } = options;
  const resolved = await resolveConnection(connection);
  const endpoint = path;
  const url = buildUrl(resolved.gatewayUrl, path);

  if (!resolved.gatewayUrl) {
    throw new GatewayApiError('URL do gateway não informada.', { kind: 'network', endpoint });
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  const onAbort = () => controller.abort();
  if (signal) {
    if (signal.aborted) controller.abort();
    else signal.addEventListener('abort', onAbort, { once: true });
  }

  try {
    const response = await fetch(url, {
      method,
      headers: buildHeaders(resolved.token, resolved.password, headers, body !== undefined),
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal,
    });
    return response;
  } catch (err) {
    throw toApiError(err, endpoint, timeoutMs);
  } finally {
    clearTimeout(timeoutId);
    if (signal) signal.removeEventListener('abort', onAbort);
  }
}

export async function gatewayJson<T>(path: string, options: GatewayRequestOptions = {}): Promise<T> {
  const res = await gatewayFetch(path, options);

  if (!res.ok) {
    const kind: ApiErrorKind = res.status === 401 ? 'unauthorized' : res.status === 403 ? 'forbidden' : 'http';
    let detail = '';
    try {
      const text = await res.text();
      detail = text ? ` ${text.slice(0, 180)}` : '';
    } catch {
      // ignore body read errors
    }
    throw new GatewayApiError(`Erro HTTP ${res.status} em ${path}.${detail}`.trim(), {
      kind,
      status: res.status,
      endpoint: path,
    });
  }

  if (res.status === 204) {
    return undefined as T;
  }

  const text = await res.text();
  if (!text) return undefined as T;
  try {
    return JSON.parse(text) as T;
  } catch (err) {
    throw new GatewayApiError(`Resposta inválida (não-JSON) em ${path}.`, {
      kind: 'http',
      status: res.status,
      endpoint: path,
      cause: err,
    });
  }
}

export async function testGatewayConnection(
  connection?: Partial<AuthConnection>,
): Promise<GatewayHealthResult> {
  const resolved = await resolveConnection(connection);
  const baseUrl = normalizeGatewayUrl(resolved.gatewayUrl);

  if (!baseUrl) {
    return {
      ok: false,
      reachable: false,
      authOk: false,
      message: 'URL do gateway não informada.',
    };
  }

  // Endpoints conhecidos do OpenCode para health check
  const endpoints = ['/v1/models', '/api/sessions', '/api/health', '/health'];
  let lastStatus: number | undefined;
  let lastEndpoint: string | undefined;

  for (const endpoint of endpoints) {
    try {
      const res = await gatewayFetch(endpoint, {
        method: 'GET',
        connection: resolved,
        timeoutMs: 5000,
      });

      lastStatus = res.status;
      lastEndpoint = endpoint;

      if (res.ok) {
        return {
          ok: true,
          reachable: true,
          authOk: true,
          status: res.status,
          endpoint,
          message: 'O OpenCode respondeu com sucesso.',
        };
      }

      if (res.status === 401 || res.status === 403) {
        return {
          ok: false,
          reachable: true,
          authOk: false,
          status: res.status,
          endpoint,
          message: `O servidor respondeu (${res.status}), mas a senha foi recusada. Confira a senha de acesso.`,
        };
      }
      // status diferente (404/5xx): tenta próximo endpoint conhecido
    } catch (err) {
      if (err instanceof GatewayApiError && (err.kind === 'timeout' || err.kind === 'network')) {
        return {
          ok: false,
          reachable: false,
          authOk: false,
          endpoint,
          message:
            err.kind === 'timeout'
              ? 'Tempo limite ao conectar ao OpenCode. Verifique a URL e a rede.'
              : 'Não foi possível conectar ao OpenCode. Verifique a URL e a rede.',
        };
      }
      lastEndpoint = endpoint;
    }
  }

  return {
    ok: false,
    reachable: lastStatus !== undefined,
    authOk: false,
    status: lastStatus,
    endpoint: lastEndpoint,
    message: `O OpenCode respondeu com status ${lastStatus ?? 'desconhecido'}. Verifique a URL e o serviço.`,
  };
}

export async function getGatewayHealth(connection?: Partial<AuthConnection>): Promise<HealthResponse> {
  return gatewayJson<HealthResponse>('/v1/models', { method: 'GET', connection, timeoutMs: 5000 });
}

export type SessionsResponse = {
  count: number;
  sessions: SessionItem[];
  [key: string]: unknown;
};

// Endpoints do OpenCode para sessões reais.
export async function listSessions(connection?: Partial<AuthConnection>): Promise<SessionsResponse> {
  return gatewayJson<SessionsResponse>('/api/sessions', { method: 'GET', connection });
}

export async function listSessionMessages(
  sessionId: string,
  connection?: Partial<AuthConnection>,
): Promise<ChatMessageItem[]> {
  const id = encodeURIComponent(sessionId);
  return gatewayJson<ChatMessageItem[]>(`/api/sessions/${id}/messages`, { method: 'GET', connection });
}

// Envia uma mensagem para o OpenCode e recebe a resposta do agente.
export async function sendChatMessage(
  request: ChatRequest,
  connection?: Partial<AuthConnection>,
): Promise<ChatResponse> {
  return gatewayJson<ChatResponse>('/v1/chat/completions', {
    method: 'POST',
    connection,
    body: request,
    timeoutMs: 60000,
  });
}
