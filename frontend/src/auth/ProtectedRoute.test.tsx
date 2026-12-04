import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { AuthContext, type AuthContextValue } from './AuthContext'
import { ProtectedRoute } from './ProtectedRoute'

const sinSesion: AuthContextValue = {
  token: null,
  username: null,
  role: null,
  isAuthenticated: false,
  login: async () => undefined,
  logout: () => undefined,
}

const conSesion: AuthContextValue = {
  ...sinSesion,
  token: 'token-de-prueba',
  username: 'admin',
  role: 'ADMIN',
  isAuthenticated: true,
}

/** Pinta las rutas de la aplicación con un contexto de autenticación fijo, empezando en /carta. */
function renderCarta(auth: AuthContextValue) {
  render(
    <AuthContext.Provider value={auth}>
      <MemoryRouter initialEntries={['/carta']}>
        <Routes>
          <Route path="/login" element={<p>Pantalla de login</p>} />
          <Route element={<ProtectedRoute />}>
            <Route path="/carta" element={<p>Contenido protegido</p>} />
          </Route>
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>,
  )
}

describe('ProtectedRoute', () => {
  it('sin sesión redirige a /login y no muestra el contenido protegido', () => {
    renderCarta(sinSesion)

    expect(screen.getByText('Pantalla de login')).toBeInTheDocument()
    expect(screen.queryByText('Contenido protegido')).not.toBeInTheDocument()
  })

  it('con sesión muestra el contenido protegido', () => {
    renderCarta(conSesion)

    expect(screen.getByText('Contenido protegido')).toBeInTheDocument()
    expect(screen.queryByText('Pantalla de login')).not.toBeInTheDocument()
  })
})
