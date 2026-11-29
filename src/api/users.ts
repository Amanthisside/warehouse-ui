import type { ManagedUser, Role } from '../types'
import { request } from './client'
import { ENDPOINTS } from './endpoints'

export interface CreateUserInput {
  username: string
  role: Role
  password: string
}

export function fetchUsers(signal?: AbortSignal) {
  return request<ManagedUser[]>(ENDPOINTS.users.list, { signal })
}

export function createUser(input: CreateUserInput) {
  return request<ManagedUser>(ENDPOINTS.users.list, { method: 'POST', body: input })
}

export function updateUser(id: number, changes: Partial<Pick<ManagedUser, 'role' | 'is_active'>>) {
  return request<ManagedUser>(ENDPOINTS.users.detail(id), { method: 'PATCH', body: changes })
}

export function removeUserAccess(id: number) {
  return request<void>(ENDPOINTS.users.detail(id), { method: 'DELETE' })
}

export function resetUserPassword(id: number, password: string) {
  return request<void>(ENDPOINTS.users.resetPassword(id), { method: 'POST', body: { password } })
}
