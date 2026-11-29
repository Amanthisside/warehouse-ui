import { Outlet } from 'react-router-dom'
import { AccessDenied } from '../components/StatePanels'
import { ROLE_LABELS, type Role } from '../types'
import { useAuth } from './useAuth'

export function RequireRole({ roles }: { roles: Role[] }) {
  const { user } = useAuth()

  if (!user || !roles.includes(user.role)) {
    const allowed = roles.map((role) => ROLE_LABELS[role].toLowerCase() + 's').join(' and ')
    return <AccessDenied>This page is available to {allowed}.</AccessDenied>
  }

  return <Outlet />
}
