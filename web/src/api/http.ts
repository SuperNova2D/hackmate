import { ApiError, codeFromStatus } from './errors'
import type { ApiErrorCode } from '../types'

export const API_URL: string = import.meta.env.VITE_API_URL ?? '/api'
export const USE_MOCK: boolean = import.meta.env.VITE_USE_MOCK === 'true'
const TIMEOUT_MS = 10_000

const TOKEN_KEY = 'hackmate_token'
export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (t: string) => localStorage.setItem(TOKEN_KEY, t),
  clear: () => localStorage.removeItem(TOKEN_KEY),
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  body?: unknown
}

/** One place for every HTTP call: adds the token, handles timeouts, turns failures into ApiError. */
export async function http<T>(path: string, { method = 'GET', body }: RequestOptions = {}): Promise<T> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS)
  const token = tokenStore.get()

  let res: Response
  try {
    res = await fetch(`${API_URL}${path}`, {
      method,
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch {
    // fetch only throws when no answer came back: offline, DNS, CORS or timeout
    throw new ApiError('NETWORK_ERROR', 'Network error')
  } finally {
    clearTimeout(timer)
  }

  let data: { code?: ApiErrorCode; message?: string } & Record<string, unknown> = {}
  try {
    data = await res.json()
  } catch {
    /* empty body */
  }

  if (!res.ok) {
    throw new ApiError(data.code ?? codeFromStatus(res.status), data.message ?? res.statusText, res.status)
  }
  return data as T
}
