import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { saveSession } from '../auth/session'
import { ApiError, request, setUnauthorizedHandler } from './client'

/** Sustituye fetch por un simulacro que responde con el estado y el cuerpo indicados. */
function mockFetch(status: number, body?: unknown) {
  const response =
    body === undefined
      ? new Response(null, { status })
      : new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })
  const fetchMock = vi.fn().mockResolvedValue(response)
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

/** Cabecera Authorization con la que se llamó a fetch (undefined si no se envió). */
function authorizationSent(fetchMock: ReturnType<typeof vi.fn>): string | undefined {
  return fetchMock.mock.calls[0][1].headers.Authorization
}

const sesionGuardada = { token: 'abc123', username: 'admin', role: 'ADMIN' }

describe('request (cliente de la API)', () => {
  const alCaducar = vi.fn()

  beforeEach(() => {
    localStorage.clear()
    alCaducar.mockClear()
    setUnauthorizedHandler(alCaducar)
  })

  afterEach(() => {
    setUnauthorizedHandler(null)
    vi.unstubAllGlobals()
  })

  it('envía la cabecera Authorization con el token cuando hay sesión', async () => {
    saveSession(sesionGuardada)
    const fetchMock = mockFetch(200, [])

    await request('/api/products')

    expect(fetchMock).toHaveBeenCalledWith(expect.stringContaining('/api/products'), expect.anything())
    expect(authorizationSent(fetchMock)).toBe('Bearer abc123')
  })

  it('un 401 en una petición con token cierra la sesión y devuelve el error', async () => {
    saveSession(sesionGuardada)
    mockFetch(401, { status: 401, message: 'Autenticación requerida' })

    await expect(request('/api/products')).rejects.toMatchObject({
      name: 'ApiError',
      status: 401,
      message: 'Autenticación requerida',
    })
    expect(alCaducar).toHaveBeenCalledTimes(1)
  })

  it('un 401 en una petición sin token (el login) no cierra la sesión y devuelve el mensaje', async () => {
    saveSession(sesionGuardada) // aunque haya una sesión guardada, el login va con auth: false
    const fetchMock = mockFetch(401, { status: 401, message: 'Credenciales incorrectas' })

    await expect(request('/api/auth/login', { method: 'POST', body: {}, auth: false })).rejects.toMatchObject({
      status: 401,
      message: 'Credenciales incorrectas',
    })
    expect(alCaducar).not.toHaveBeenCalled()
    expect(authorizationSent(fetchMock)).toBeUndefined()
  })

  it('un 401 sin ninguna sesión guardada tampoco cierra la sesión', async () => {
    mockFetch(401, { status: 401, message: 'Autenticación requerida' })

    await expect(request('/api/products')).rejects.toBeInstanceOf(ApiError)
    expect(alCaducar).not.toHaveBeenCalled()
  })

  it('traduce un fallo de red a un error con mensaje legible', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')))

    await expect(request('/api/products')).rejects.toMatchObject({
      status: 0,
      message: 'No se pudo conectar con el servidor',
    })
  })

  it('usa un mensaje genérico si el cuerpo del error no es JSON', async () => {
    mockFetch(500)

    await expect(request('/api/products')).rejects.toMatchObject({
      status: 500,
      message: 'Error inesperado (500)',
    })
  })
})
