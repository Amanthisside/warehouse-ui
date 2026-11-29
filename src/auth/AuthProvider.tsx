import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { fetchCurrentUser, login, logout } from '../api/auth'
import { onUnauthorized } from '../api/client'
import type { User } from '../types'
import { AuthContext, type AuthContextValue, type AuthStatus } from './AuthContext'
import { tokenStore } from './tokenStore'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [status, setStatus] = useState<AuthStatus>(() => (tokenStore.get() ? 'checking' : 'anonymous'))

  const clearSession = useCallback(() => {
    tokenStore.clear()
    setUser(null)
    setStatus('anonymous')
  }, [])

  useEffect(() => {
    onUnauthorized(clearSession)
    return () => onUnauthorized(null)
  }, [clearSession])

  useEffect(() => {
    if (status !== 'checking') return
    const controller = new AbortController()
    fetchCurrentUser(controller.signal)
      .then((current) => {
        setUser(current)
        setStatus('authenticated')
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === 'AbortError') return
        clearSession()
      })
    return () => controller.abort()
  }, [status, clearSession])

  const signIn = useCallback(async (username: string, password: string) => {
    const result = await login(username, password)
    tokenStore.set(result.token)
    setUser(result.user)
    setStatus('authenticated')
  }, [])

  const signOut = useCallback(async () => {
    try {
      await logout()
    } catch {
      return
    } finally {
      clearSession()
    }
  }, [clearSession])

  const value = useMemo<AuthContextValue>(
    () => ({ user, status, signIn, signOut }),
    [user, status, signIn, signOut],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
