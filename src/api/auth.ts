import type { User } from '../types'
import { request } from './client'

interface LoginResponse {
  token: string
  user: User
}

export function login(username: string, password: string) {
  return request<LoginResponse>('/api/auth/login/', {
    method: 'POST',
    body: { username, password },
    skipUnauthorizedHandler: true,
  })
}

export function fetchCurrentUser(signal?: AbortSignal) {
  return request<User>('/api/auth/me/', { signal })
}

export function logout() {
  return request<void>('/api/auth/logout/', { method: 'POST', skipUnauthorizedHandler: true })
}
