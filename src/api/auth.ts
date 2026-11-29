import type { User } from '../types'
import { request } from './client'
import { ENDPOINTS } from './endpoints'

interface LoginResponse {
  token: string
  user: User
}

export function login(username: string, password: string) {
  return request<LoginResponse>(ENDPOINTS.auth.login, {
    method: 'POST',
    body: { username, password },
    skipUnauthorizedHandler: true,
  })
}

export function fetchCurrentUser(signal?: AbortSignal) {
  return request<User>(ENDPOINTS.auth.me, { signal })
}

export function logout() {
  return request<void>(ENDPOINTS.auth.logout, { method: 'POST', skipUnauthorizedHandler: true })
}
