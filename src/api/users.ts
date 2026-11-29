import type { ManagedUser, Role } from '../types'
import { request } from './client'

export interface CreateUserInput {
  username: string
  role: Role
  password: string
}

export function fetchUsers(signal?: AbortSignal) {
  return request<ManagedUser[]>('/api/users/', { signal })
}

export function createUser(input: CreateUserInput) {
  return request<ManagedUser>('/api/users/', { method: 'POST', body: input })
}

export function updateUser(id: number, changes: Partial<Pick<ManagedUser, 'role' | 'is_active'>>) {
  return request<ManagedUser>(`/api/users/${id}/`, { method: 'PATCH', body: changes })
}

export function removeUserAccess(id: number) {
  return request<void>(`/api/users/${id}/`, { method: 'DELETE' })
}

export function resetUserPassword(id: number, password: string) {
  return request<void>(`/api/users/${id}/reset-password/`, { method: 'POST', body: { password } })
}
