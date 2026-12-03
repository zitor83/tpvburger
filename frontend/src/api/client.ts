import { loadSession } from '../auth/session'

// URL base del backend; se configura con VITE_API_URL (ver .env.example).
const API_URL: string = import.meta.env.VITE_API_URL ?? 'http://localhost:8081'

/** Error devuelto por la API. El backend responde con el cuerpo { status, message }. */
export class ApiError extends Error {
  status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

// Función que cierra la sesión cuando el backend responde 401. La registra AuthProvider,
// porque este módulo no es un componente de React y no puede usar el contexto directamente.
let onUnauthorized: (() => void) | null = null

export function setUnauthorizedHandler(handler: (() => void) | null): void {
  onUnauthorized = handler
}

interface RequestOptions {
  method?: string
  body?: unknown
  /**
   * Si es false, la petición no envía el token ni cierra la sesión ante un 401.
   * Se usa en el login: allí un 401 significa "credenciales incorrectas", no "sesión caducada".
   */
  auth?: boolean
}

/** Extrae el mensaje de error del cuerpo { status, message } del backend. */
async function readErrorMessage(response: Response): Promise<string> {
  try {
    const data = await response.json()
    if (typeof data?.message === 'string' && data.message) return data.message
  } catch {
    // El cuerpo no era JSON; se usa el mensaje genérico.
  }
  return `Error inesperado (${response.status})`
}

/** Hace una petición a la API: añade el token si hay sesión y traduce los errores a ApiError. */
export async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, auth = true } = options
  const session = auth ? loadSession() : null

  const headers: Record<string, string> = {}
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (session) headers.Authorization = `Bearer ${session.token}`

  let response: Response
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    })
  } catch {
    // fetch solo lanza excepción por fallos de red (servidor caído, CORS, sin conexión).
    throw new ApiError(0, 'No se pudo conectar con el servidor')
  }

  // 401 con sesión iniciada = token caducado o inválido: se cierra la sesión.
  if (response.status === 401 && session) {
    onUnauthorized?.()
  }

  if (!response.ok) {
    throw new ApiError(response.status, await readErrorMessage(response))
  }
  if (response.status === 204) {
    return undefined as T
  }
  return (await response.json()) as T
}
