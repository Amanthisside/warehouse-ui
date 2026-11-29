import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import { Button } from 'antd'
import { LogoutOutlined } from '@ant-design/icons'
import { useAuth } from '../auth/useAuth'
import { ROLE_LABELS } from '../types'
import { BrandMark } from './BrandMark'
import './AppShell.css'

export function AppShell() {
  const { user, signOut } = useAuth()
  const [signingOut, setSigningOut] = useState(false)

  const handleSignOut = async () => {
    setSigningOut(true)
    await signOut()
  }

  return (
    <div className="shell">
      <header className="shell-header">
        <div className="shell-brand">
          <BrandMark size={26} />
          <span>Warehouse Management</span>
        </div>
        <div className="shell-user">
          <div className="shell-identity">
            <strong>{user?.username}</strong>
            <span>{user ? ROLE_LABELS[user.role] : ''}</span>
          </div>
          <Button
            icon={<LogoutOutlined />}
            onClick={handleSignOut}
            loading={signingOut}
            aria-label="Sign out"
          >
            <span className="shell-signout-label">Sign out</span>
          </Button>
        </div>
      </header>
      <main className="shell-main">
        <Outlet />
      </main>
    </div>
  )
}
