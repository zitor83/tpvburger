// Sesión de usuario guardada en localStorage para que sobreviva a recargar la página.
// Nota de seguridad: localStorage es accesible desde JavaScript, así que un fallo XSS
// podría robar el token. Es aceptable en este proyecto; en producción se valoraría una cookie HttpOnly.

export interface Session {
  token: string
  username: string
  role: string
}

const STORAGE_KEY = 'tpvburger.session'

/** Lee la sesión guardada; devuelve null si no hay o está dañada. */
export function loadSession(): Session | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const data = JSON.parse(raw)
    if (typeof data?.token === 'string' && typeof data?.username === 'string' && typeof data?.role === 'string') {
      return { token: data.token, username: data.username, role: data.role }
    }
  } catch {
    // JSON inválido o localStorage no disponible: se trata como "sin sesión".
  }
  return null
}

export function saveSession(session: Session): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(session))
}

export function clearSession(): void {
  localStorage.removeItem(STORAGE_KEY)
}
