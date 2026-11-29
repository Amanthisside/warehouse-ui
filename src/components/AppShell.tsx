import { useState, type ReactNode } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  AppstoreOutlined,
  BarChartOutlined,
  LogoutOutlined,
  TeamOutlined,
  ThunderboltOutlined,
} from '@ant-design/icons'
import { useAuth } from '../auth/useAuth'
import { navigationFor } from '../navigation'
import { ROLE_LABELS } from '../types'
import { initials } from '../utils/format'
import { BrandMark } from './BrandMark'
import { ThemeToggle } from './ThemeToggle'
import './AppShell.css'

const ICONS: Record<string, ReactNode> = {
  '/': <AppstoreOutlined />,
  '/dashboard': <BarChartOutlined />,
  '/shuttle': <ThunderboltOutlined />,
  '/users': <TeamOutlined />,
}

export function AppShell() {
  const { user, signOut } = useAuth()
  const location = useLocation()
  const [signingOut, setSigningOut] = useState(false)

  if (!user) return null
  const items = navigationFor(user.role)

  const handleSignOut = async () => {
    setSigningOut(true)
    await signOut()
  }

  const links = items.map((item) => (
    <NavLink
      key={item.path}
      to={item.path}
      end={item.path === '/'}
      className={({ isActive }) => `nav-link ${isActive ? 'is-active' : ''}`}
    >
      <span className="nav-icon" aria-hidden="true">
        {ICONS[item.path]}
      </span>
      <span className="nav-label">{item.label}</span>
    </NavLink>
  ))

  return (
    <div className="shell">
      <aside className="shell-sidebar">
        <div className="sidebar-brand">
          <BrandMark size={28} tone="light" />
          <div>
            <strong>Warehouse</strong>
            <span>Management</span>
          </div>
        </div>

        <nav className="sidebar-nav" aria-label="Main">
          {links}
        </nav>

        <div className="sidebar-user">
          <span className="avatar" aria-hidden="true">
            {initials(user.username)}
          </span>
          <div className="sidebar-identity">
            <strong>{user.username}</strong>
            <span>{ROLE_LABELS[user.role]}</span>
          </div>
          <ThemeToggle tone="panel" />
          <button
            type="button"
            className="icon-button"
            onClick={handleSignOut}
            disabled={signingOut}
            aria-label="Sign out"
            title="Sign out"
          >
            <LogoutOutlined />
          </button>
        </div>
      </aside>

      <header className="shell-topbar">
        <div className="topbar-brand">
          <BrandMark size={24} tone="light" />
          <strong>Warehouse</strong>
        </div>
        <div className="topbar-user">
          <span className="topbar-role">{ROLE_LABELS[user.role]}</span>
          <span className="avatar small" aria-hidden="true">
            {initials(user.username)}
          </span>
          <ThemeToggle tone="panel" />
          <button
            type="button"
            className="icon-button"
            onClick={handleSignOut}
            disabled={signingOut}
            aria-label="Sign out"
          >
            <LogoutOutlined />
          </button>
        </div>
      </header>

      <main className="shell-main">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={location.pathname}
            className="shell-page"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
          >
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </main>

      <nav className="shell-tabbar" aria-label="Main">
        {links}
      </nav>
    </div>
  )
}
