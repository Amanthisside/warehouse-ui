import type { Role } from './types'

export interface NavigationItem {
  path: string
  label: string
  roles: Role[]
}

export const NAVIGATION: NavigationItem[] = [
  { path: '/', label: 'Floor map', roles: ['admin', 'auditor', 'technician'] },
  { path: '/dashboard', label: 'Dashboard', roles: ['admin', 'auditor'] },
  { path: '/shuttle', label: 'Shuttle', roles: ['admin', 'auditor', 'technician'] },
  { path: '/users', label: 'Users', roles: ['admin'] },
]

export function navigationFor(role: Role) {
  return NAVIGATION.filter((item) => item.roles.includes(role))
}
