import { createContext } from 'react'

export interface AuthContextValue {
  token: string | null
  username: string | null
  role: string | null
  isAuthenticated: boolean
  /** Inicia sesión; lanza ApiError si las credenciales son incorrectas o hay un fallo de red. */
  login: (username: string, password: string) => Promise<void>
  logout: () => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)
