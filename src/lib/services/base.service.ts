export interface ApiErrorResponse {
  message: string;
  statusCode: number;
  error?: string | { message?: string; code?: string; status?: number };
}

export class ApiError extends Error {
  statusCode: number;
  error?: string;
  // Stable backend code, when the service sends one
  code?: string;

  constructor(response: ApiErrorResponse) {
    const errorMsg = typeof response.error === 'object' ? response.error?.message : response.error;
    super(response.message || errorMsg || 'An unknown error occurred');
    this.statusCode = response.statusCode;
    this.error = errorMsg;
    this.code = typeof response.error === 'object' ? response.error?.code : undefined;
    this.name = 'ApiError';
  }
}

const CONFLICT = 409;

// The backend refused because the record already changed state
export const isConflict = (err: unknown): err is ApiError =>
  err instanceof ApiError && err.statusCode === CONFLICT;

// Backend pagination block, passed through by the gateway proxy
export interface PaginationDto {
  page: number;
  page_size: number;
  total_items: number;
  total_pages: number;
}

export interface Page<T> {
  items: T[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface RequestOptions extends RequestInit {
  params?: Record<string, unknown>;
  signal?: AbortSignal;
}

export interface ServiceInterceptors {
  onUnauthorized?: () => void;
  onForbidden?: () => void;
  onError?: (error: ApiError) => void;
}

/**
 * Utility helper to build a full URL with serialized query parameters
 */
function buildUrl(baseUrl: string, endpoint: string, params?: Record<string, unknown>): string {
  const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  let fullUrl = `${baseUrl}${cleanEndpoint}`;

  if (typeof window === 'undefined' && fullUrl.startsWith('/')) {
    const host = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3001';
    fullUrl = `${host}${fullUrl}`;
  }
  if (!params || Object.keys(params).length === 0) {
    return fullUrl;
  }

  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, val]) => {
    if (val !== undefined && val !== null) {
      searchParams.append(key, String(val));
    }
  });

  const queryString = searchParams.toString();
  if (!queryString) return fullUrl;

  return fullUrl.includes('?') ? `${fullUrl}&${queryString}` : `${fullUrl}?${queryString}`;
}

// These answer 401 for bad credentials, so a refresh-and-retry would submit them twice
const SESSION_ROUTE_RE = /\/api\/auth\/(?!admin\/(?!me\/password))/;

// Shared promise across all BaseService instances to prevent Token Rotation collisions
let activeRefreshPromise: Promise<boolean> | null = null;

export async function executeSingleFlightRefresh(): Promise<boolean> {
  if (activeRefreshPromise) {
    return activeRefreshPromise;
  }

  activeRefreshPromise = (async () => {
    try {
      const res = await fetch('/api/auth/refresh', { method: 'POST' });
      return res.ok;
    } catch {
      return false;
    } finally {
      activeRefreshPromise = null;
    }
  })();

  return activeRefreshPromise;
}

// Plain fetch for bodies BaseService cannot send (multipart); retries once after a 401
export async function fetchWithRefresh(url: string, init?: RequestInit): Promise<Response> {
  const res = await fetch(url, init);
  if (res.status !== 401 || !(await executeSingleFlightRefresh())) return res;
  return fetch(url, init);
}

/**
 * BaseService class for routing Client requests to Next.js API Gateway endpoints (/api/*)
 * Microservice features inherit from this class and pass their respective domain prefix.
 */
export class BaseService {
  protected readonly baseURL: string;
  protected interceptors?: ServiceInterceptors;

  constructor(baseURL: string = '/api', interceptors?: ServiceInterceptors) {
    // Ensure standard prefix format e.g. /api/broker, /api/auth
    const cleanUrl = baseURL.startsWith('/') ? baseURL : `/${baseURL}`;
    this.baseURL = cleanUrl.endsWith('/') ? cleanUrl.slice(0, -1) : cleanUrl;
    this.interceptors = interceptors;
  }

  protected async handleResponse<T>(res: Response, envelope = false): Promise<T> {
    const json = await res.json().catch(() => ({}));
    if (!res.ok || json.success === false) {
      const errorObj = json.error;
      const message =
        typeof errorObj === 'object'
          ? errorObj.message
          : (json.message ?? `Request failed with status ${res.status}`);
      const statusCode =
        typeof errorObj === 'object' ? errorObj.status : (json.statusCode ?? res.status);

      const apiError = new ApiError({
        message,
        statusCode,
        error: errorObj
      });

      // Interceptor status code triggers
      if (statusCode === 401) {
        this.interceptors?.onUnauthorized?.();
      } else if (statusCode === 403) {
        this.interceptors?.onForbidden?.();
      }
      this.interceptors?.onError?.(apiError);

      throw apiError;
    }

    if (envelope) return json as T;

    // Unwrapping Next.js Gateway Response shape: { success: true, data: T }
    if (json && typeof json === 'object' && json.success === true && 'data' in json) {
      return json.data as T;
    }

    return json as T;
  }

  protected async request<T>(
    endpoint: string,
    options?: RequestOptions,
    isRetry: boolean = false,
    envelope: boolean = false
  ): Promise<T> {
    const url = buildUrl(this.baseURL, endpoint, options?.params);

    const res = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers
      },
      signal: options?.signal,
      ...options
    });

    if (
      res.status === 401 &&
      !isRetry &&
      typeof window !== 'undefined' &&
      !SESSION_ROUTE_RE.test(url)
    ) {
      const refreshed = await executeSingleFlightRefresh();
      if (refreshed) {
        return this.request<T>(endpoint, options, true, envelope);
      }
    }

    return this.handleResponse<T>(res, envelope);
  }

  // GET a paginated list, keeping the backend pagination block. A page past the end answers with the last one:
  // handling the only row of the last page must not leave an empty list on screen
  public async getPage<T>(
    endpoint: string,
    params?: Record<string, unknown> & { page?: number }
  ): Promise<Page<T>> {
    const json = await this.request<{ data?: T[]; pagination?: PaginationDto }>(
      endpoint,
      { method: 'GET', params },
      false,
      true
    );
    const items = json.data ?? [];
    const p = json.pagination;
    const lastPage = Math.max(p?.total_pages ?? 1, 1);
    if (p && params?.page && params.page > lastPage) {
      return this.getPage(endpoint, { ...params, page: lastPage });
    }
    return {
      items,
      page: p?.page ?? 1,
      pageSize: p?.page_size ?? items.length,
      total: p?.total_items ?? items.length,
      totalPages: p?.total_pages ?? 1
    };
  }

  public async get<T>(
    endpoint: string,
    paramsOrOptions?: Record<string, unknown> | RequestOptions,
    options?: RequestOptions
  ): Promise<T> {
    const isOptionsObject =
      paramsOrOptions &&
      typeof paramsOrOptions === 'object' &&
      ('headers' in paramsOrOptions ||
        'signal' in paramsOrOptions ||
        'method' in paramsOrOptions ||
        'next' in paramsOrOptions ||
        'cache' in paramsOrOptions);

    const actualParams = isOptionsObject ? undefined : (paramsOrOptions as Record<string, unknown>);
    const actualOptions = isOptionsObject ? (paramsOrOptions as RequestOptions) : options;

    return this.request<T>(endpoint, {
      method: 'GET',
      params: actualParams,
      ...actualOptions
    });
  }

  public async post<T>(endpoint: string, body?: unknown, options?: RequestOptions): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'POST',
      ...(body !== undefined && {
        body: typeof body === 'string' ? body : JSON.stringify(body)
      }),
      ...options
    });
  }

  public async put<T>(endpoint: string, body?: unknown, options?: RequestOptions): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'PUT',
      ...(body !== undefined && {
        body: typeof body === 'string' ? body : JSON.stringify(body)
      }),
      ...options
    });
  }

  public async patch<T>(endpoint: string, body?: unknown, options?: RequestOptions): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'PATCH',
      ...(body !== undefined && {
        body: typeof body === 'string' ? body : JSON.stringify(body)
      }),
      ...options
    });
  }

  public async delete<T>(endpoint: string, options?: RequestOptions): Promise<T> {
    return this.request<T>(endpoint, { method: 'DELETE', ...options });
  }
}
