import { http, USE_MOCK, API_URL } from './http'
import { mockApi } from './mock'
import type { AuthResponse, ForgotResponse, LoginPayload, ResetPayload, SignupPayload, User } from '../types'

/**
 * Everything the frontend needs from the backend's auth module.
 * Endpoints (see docs/BACKEND_CONTRACT.md):
 *   POST /auth/login   POST /auth/signup   GET /auth/me
 *   POST /auth/forgot-password   POST /auth/reset-password
 */
export const authApi = {
  login: (p: LoginPayload): Promise<AuthResponse> =>
    USE_MOCK ? mockApi.login(p) : http<AuthResponse>('/auth/login', { method: 'POST', body: p }),

  signup: (p: SignupPayload): Promise<AuthResponse> =>
    USE_MOCK ? mockApi.signup(p) : http<AuthResponse>('/auth/signup', { method: 'POST', body: p }),

  me: (token: string): Promise<User> =>
    USE_MOCK ? mockApi.me(token) : http<User>('/auth/me'),

  forgotPassword: (email: string): Promise<ForgotResponse> =>
    USE_MOCK ? mockApi.forgotPassword(email) : http<ForgotResponse>('/auth/forgot-password', { method: 'POST', body: { email } }),

  resetPassword: (p: ResetPayload): Promise<void> =>
    USE_MOCK ? mockApi.resetPassword(p) : http<void>('/auth/reset-password', { method: 'POST', body: p }),

  /** Social login: the backend runs the OAuth redirect flow. */
  oauthUrl: (provider: 'github' | 'google') => `${API_URL}/auth/${provider}`,
}
