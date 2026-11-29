import { useEffect } from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import { App } from 'antd'
import type { Role } from '../types'
import { useAuth } from './useAuth'

export function RequireRole({ roles }: { roles: Role[] }) {
  const { user } = useAuth()
  const { message } = App.useApp()
  const allowed = Boolean(user && roles.includes(user.role))

  useEffect(() => {
    if (allowed) return
    message.info({
      key: 'role-redirect',
      content: 'That page is not part of your role, so you were taken to the floor map.',
    })
  }, [allowed, message])

  if (!allowed) return <Navigate to="/" replace />

  return <Outlet />
}
