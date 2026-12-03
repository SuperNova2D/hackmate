import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { authApi } from '../api/auth'
import { tokenStore } from '../api/http'
import type { AuthResponse, LoginPayload, SignupPayload, User } from '../types'

interface AuthState {
  user: User | null
  /** true while a saved token is being checked on first load */
  initializing: boolean
  login: (p: LoginPayload) => Promise<void>
  signup: (p: SignupPayload) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthState | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [initializing, setInitializing] = useState(() => !!tokenStore.get())

  useEffect(() => {
    const token = tokenStore.get()
    if (!token) return
    authApi.me(token)
      .then(setUser)
      .catch(() => tokenStore.clear())
      .finally(() => setInitializing(false))
  }, [])

  const accept = useCallback((res: AuthResponse) => {
    tokenStore.set(res.token)
    setUser(res.user)
  }, [])

  const value = useMemo<AuthState>(() => ({
    user,
    initializing,
    login: async (p) => accept(await authApi.login(p)),
    signup: async (p) => accept(await authApi.signup(p)),
    logout: () => { tokenStore.clear(); setUser(null) },
  }), [user, initializing, accept])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>')
  return ctx
}
