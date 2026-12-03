import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { loginRequest } from '../api/auth'
import { setUnauthorizedHandler } from '../api/client'
import { AuthContext, type AuthContextValue } from './AuthContext'
import { clearSession, loadSession, saveSession, type Session } from './session'

/** Guarda token, usuario y rol, y los persiste en localStorage para sobrevivir a recargas. */
export function AuthProvider({ children }: { children: ReactNode }) {
  // Se recupera la sesión guardada al arrancar.
  const [session, setSession] = useState<Session | null>(() => loadSession())

  const logout = useCallback(() => {
    clearSession()
    setSession(null)
  }, [])

  const login = useCallback(async (username: string, password: string) => {
    const response = await loginRequest(username, password)
    const newSession: Session = {
      token: response.token,
      username: response.username,
      role: response.role,
    }
    saveSession(newSession)
    setSession(newSession)
  }, [])

  // Si la API responde 401 con sesión iniciada, el cliente llama a logout y
  // ProtectedRoute redirige al login.
  useEffect(() => {
    setUnauthorizedHandler(logout)
    return () => setUnauthorizedHandler(null)
  }, [logout])

  const value = useMemo<AuthContextValue>(
    () => ({
      token: session?.token ?? null,
      username: session?.username ?? null,
      role: session?.role ?? null,
      isAuthenticated: session !== null,
      login,
      logout,
    }),
    [session, login, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
