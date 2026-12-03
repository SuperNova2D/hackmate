// Fake backend that lives in the browser, so the frontend runs with no server (demos, judging, design review).
// NEVER use this in production: passwords are stored in plain text in localStorage.
import { ApiError } from './errors'
import type { AuthResponse, ForgotResponse, LoginPayload, ResetPayload, SignupPayload, User } from '../types'

interface StoredUser extends User { password: string }
const USERS_KEY = 'hackmate_mock_users'
const delay = (ms = 700) => new Promise((r) => setTimeout(r, ms))
const failures: Record<string, number> = {}
const RESET_KEY = 'hackmate_mock_resets'
const resets = (): Record<string, string> => JSON.parse(localStorage.getItem(RESET_KEY) ?? '{}')
const forgotCount: Record<string, number> = {}

function users(): StoredUser[] {
  const raw = localStorage.getItem(USERS_KEY)
  if (raw) return JSON.parse(raw)
  const seed: StoredUser[] = [{ id: '1', name: 'Demo User', email: 'demo@hackmate.dev', password: 'demo1234' }]
  localStorage.setItem(USERS_KEY, JSON.stringify(seed))
  return seed
}
const strip = (u: StoredUser): User => ({ id: u.id, name: u.name, email: u.email })

export const mockApi = {
  async login({ email, password }: LoginPayload): Promise<AuthResponse> {
    await delay()
    const key = email.trim().toLowerCase()
    if (key.includes('offline')) throw new ApiError('NETWORK_ERROR', 'Network error') // demo trigger
    if ((failures[key] ?? 0) >= 5) throw new ApiError('TOO_MANY_ATTEMPTS', 'Too many attempts', 429)
    const user = users().find((u) => u.email === key)
    if (!user) throw new ApiError('ACCOUNT_NOT_FOUND', 'No account found', 404)
    if (user.password !== password) {
      failures[key] = (failures[key] ?? 0) + 1
      throw new ApiError('INVALID_PASSWORD', 'Incorrect password', 401)
    }
    failures[key] = 0
    return { token: `mock-${user.id}`, user: strip(user) }
  },

  async signup({ name, email, password }: SignupPayload): Promise<AuthResponse> {
    await delay()
    const key = email.trim().toLowerCase()
    if (key.includes('offline')) throw new ApiError('NETWORK_ERROR', 'Network error')
    const all = users()
    if (all.some((u) => u.email === key)) throw new ApiError('EMAIL_TAKEN', 'Email already registered', 409)
    const user: StoredUser = { id: String(Date.now()), name: name.trim(), email: key, password }
    localStorage.setItem(USERS_KEY, JSON.stringify([...all, user]))
    return { token: `mock-${user.id}`, user: strip(user) }
  },

  async me(token: string): Promise<User> {
    await delay(200)
    const user = users().find((u) => `mock-${u.id}` === token)
    if (!user) throw new ApiError('UNAUTHORIZED', 'Session expired', 401)
    return strip(user)
  },

  async forgotPassword(email: string): Promise<ForgotResponse> {
    await delay()
    const key = email.trim().toLowerCase()
    if (key.includes('offline')) throw new ApiError('NETWORK_ERROR', 'Network error')
    forgotCount[key] = (forgotCount[key] ?? 0) + 1
    if (forgotCount[key] > 5) throw new ApiError('TOO_MANY_ATTEMPTS', 'Too many requests', 429)
    const user = users().find((u) => u.email === key)
    // Like a real backend: same answer whether or not the account exists (no account enumeration).
    if (!user) return {}
    const token = Math.random().toString(36).slice(2) + Date.now().toString(36)
    localStorage.setItem(RESET_KEY, JSON.stringify({ ...resets(), [token]: user.id }))
    return { demoLink: `${location.href.split('#')[0]}#/reset-password?token=${token}` }
  },

  async resetPassword({ token, password }: ResetPayload): Promise<void> {
    await delay()
    const all = resets()
    const userId = all[token]
    if (!userId) throw new ApiError('INVALID_TOKEN', 'Link expired or invalid', 410)
    if (password.length < 8 || !/\d/.test(password)) throw new ApiError('WEAK_PASSWORD', 'Weak password', 422)
    const list = users().map((u) => (u.id === userId ? { ...u, password } : u))
    localStorage.setItem(USERS_KEY, JSON.stringify(list))
    delete all[token]
    localStorage.setItem(RESET_KEY, JSON.stringify(all))
  },
}
