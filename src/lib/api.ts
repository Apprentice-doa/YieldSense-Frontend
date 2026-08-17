import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios';
import { useAuthStore } from '@/store/authStore';
import type { TokenResponse } from '@/types/api';

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 45_000,
});

// Attach the access token to every request.
api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

/**
 * Single-flight refresh: concurrent 401s wait on one refresh call instead of
 * each firing their own (which would invalidate the others' refresh tokens).
 */
let refreshPromise: Promise<TokenResponse> | null = null;

type RetriableConfig = InternalAxiosRequestConfig & { _retried?: boolean };

async function refreshTokens(refreshToken: string): Promise<TokenResponse> {
  if (!refreshPromise) {
    refreshPromise = axios
      .post<TokenResponse>(`${API_BASE_URL}/auth/refresh`, {
        refresh_token: refreshToken,
      })
      .then((res) => res.data)
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

api.interceptors.response.use(
  (res) => res,
  async (error: AxiosError) => {
    const original = error.config as RetriableConfig | undefined;
    const { refreshToken, setTokens, logout } = useAuthStore.getState();

    if (error.response?.status === 401 && original && !original._retried && refreshToken) {
      original._retried = true;
      try {
        const data = await refreshTokens(refreshToken);
        setTokens(data);
        original.headers.Authorization = `Bearer ${data.access_token}`;
        return api(original);
      } catch {
        // Refresh token is dead too — clear the session and let the UI redirect.
        logout();
      }
    }
    return Promise.reject(error);
  },
);

/** Pulls a readable message out of FastAPI's varied error shapes. */
export function apiErrorMessage(error: unknown, fallback = 'Something went wrong'): string {
  if (axios.isAxiosError(error)) {
    if (error.code === 'ECONNABORTED') return 'The request timed out. Check your connection.';
    if (!error.response) return 'Cannot reach YieldSense. Check your connection.';
    const detail = (error.response.data as { detail?: unknown; message?: unknown })?.detail;
    if (typeof detail === 'string') return detail;
    if (Array.isArray(detail)) {
      const first = detail[0] as { msg?: string } | undefined;
      if (first?.msg) return first.msg;
    }
    const message = (error.response.data as { message?: unknown })?.message;
    if (typeof message === 'string') return message;
    if (error.response.status === 500) return 'The server encountered an error. Please try again shortly.';
    if (error.response.status === 401) return 'Invalid credentials. Please try again.';
    if (error.response.status === 403) return 'Your account is not verified yet.';
  }
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}

export default api;
