export type Role = 'admin' | 'auditor' | 'technician'

export interface User {
  id: number
  username: string
  role: Role
}

export const ROLE_LABELS: Record<Role, string> = {
  admin: 'Administrator',
  auditor: 'Auditor',
  technician: 'Technician',
}
