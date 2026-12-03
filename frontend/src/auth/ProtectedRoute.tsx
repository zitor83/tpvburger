import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from './useAuth'

/** Protege las rutas hijas: sin sesión redirige a /login. */
export function ProtectedRoute() {
  const { isAuthenticated } = useAuth()
  return isAuthenticated ? <Outlet /> : <Navigate to="/login" replace />
}
