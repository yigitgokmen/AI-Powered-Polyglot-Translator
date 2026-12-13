import type {
  AuthResponse,
  CreateSessionRequest,
  CreateSessionResponse,
  HealthResponse,
  LoginRequest,
  RegisterRequest,
  SendMessageRequest,
  SendMessageResponse,
  SessionDetailResponse,
  TopicsResponse,
  TranslateRequest,
  TranslateResponse,
} from '../types/api';
import { getStoredToken } from '../utils/storage';

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:4499/api/v1';

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

async function request<T>(
  path: string,
  options: RequestInit = {},
  requiresAuth = false
): Promise<T> {
  const headers = new Headers(options.headers);

  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const token = getStoredToken();
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  } else if (requiresAuth) {
    throw new ApiError('Bu işlem için giriş yapmanız gerekiyor.', 401);
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers,
    });
  } catch {
    throw new ApiError(
      `API sunucusuna bağlanılamadı (${API_BASE_URL}). Backend'in çalıştığından emin olun.`,
      0
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }

  let data: unknown = null;
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    data = await response.json().catch(() => null);
  }

  if (!response.ok) {
    throw new ApiError(extractErrorMessage(data, response.status), response.status);
  }

  return data as T;
}

function extractErrorMessage(data: unknown, status: number): string {
  if (data && typeof data === 'object') {
    const record = data as Record<string, unknown>;
    if (typeof record.error === 'string' && record.error.trim().length > 0) {
      return record.error;
    }
    if (typeof record.message === 'string' && record.message.trim().length > 0) {
      return record.message;
    }
  }
  return `İstek başarısız oldu (HTTP ${status}).`;
}

export const api = {
  getHealth: (): Promise<HealthResponse> => request<HealthResponse>('/health'),

  register: (payload: RegisterRequest): Promise<AuthResponse> =>
    request<AuthResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  login: (payload: LoginRequest): Promise<AuthResponse> =>
    request<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getTopics: (): Promise<TopicsResponse> => request<TopicsResponse>('/topics'),

  translate: (payload: TranslateRequest): Promise<TranslateResponse> =>
    request<TranslateResponse>('/translate', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  createSession: (payload: CreateSessionRequest): Promise<CreateSessionResponse> =>
    request<CreateSessionResponse>(
      '/sessions',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      true
    ),

  getSession: (sessionId: number): Promise<SessionDetailResponse> =>
    request<SessionDetailResponse>(`/sessions/${sessionId}`, {}, true),

  sendSessionMessage: (
    sessionId: number,
    payload: SendMessageRequest
  ): Promise<SendMessageResponse> =>
    request<SendMessageResponse>(
      `/sessions/${sessionId}/messages`,
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      true
    ),
};
