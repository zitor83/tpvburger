import { useContext } from 'react'
import { AuthContext, type AuthContextValue } from './AuthContext'

/** Acceso al contexto de autenticación; solo se puede usar dentro de AuthProvider. */
export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth debe usarse dentro de <AuthProvider>')
  }
  return context
}
