import { request } from './client'

export interface LoginResponse {
  token: string
  username: string
  role: string
}

/** POST /api/auth/login. Va sin token (auth: false) para que un 401 no se confunda con sesión caducada. */
export function loginRequest(username: string, password: string): Promise<LoginResponse> {
  return request<LoginResponse>('/api/auth/login', {
    method: 'POST',
    body: { username, password },
    auth: false,
  })
}
